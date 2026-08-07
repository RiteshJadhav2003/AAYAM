using System.Text;
using AayamApi.Data;
using AayamApi.Models;
using AayamApi.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// ---------- Database (MySQL via Pomelo) ----------
var connectionString = builder.Configuration.GetConnectionString("Default");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(
        connectionString,
        // Pin an explicit server version instead of ServerVersion.AutoDetect(...)
        // so `dotnet ef migrations add` works even when no MySQL server is
        // reachable yet. Bump this to match your actual MySQL/MariaDB version.
        new MySqlServerVersion(new Version(8, 0, 36))));

// ---------- ASP.NET Core Identity ----------
builder.Services
    .AddIdentity<ApplicationUser, ApplicationRole>(options =>
    {
        // Kept close to the old bcrypt-based validation (min length 6,
        // no complexity rules) so registration behavior doesn't change
        // for the frontend. Tighten these if you want stronger passwords.
        options.Password.RequiredLength = 6;
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequiredUniqueChars = 1;

        options.User.RequireUniqueEmail = true;

        options.Lockout.AllowedForNewUsers = false; // preserve old "no lockout" behavior
    })
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

// ---------- Services ----------
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IRoleService, RoleService>();
builder.Services.AddScoped<IOtpService, OtpService>();
builder.Services.AddScoped<IEmailSenderService, SmtpEmailSenderService>();
// These two make outbound HTTP calls (Google reCAPTCHA / AbstractAPI), so
// they're registered via AddHttpClient rather than AddScoped so they get a
// properly pooled/reused HttpClient instead of a `new HttpClient()` per call.
builder.Services.AddHttpClient<ICaptchaService, GoogleRecaptchaService>();
builder.Services.AddHttpClient<IEmailVerificationService, AbstractApiEmailVerificationService>();

// ---------- JWT Authentication ----------
var jwtKeyBase64 = builder.Configuration["Jwt:Key"]!;
var jwtKeyBytes = Convert.FromBase64String(jwtKeyBase64); // Base64 decode -> raw signing key bytes

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(jwtKeyBytes),
            ClockSkew = TimeSpan.FromMinutes(2),
        };
    });

// ---------- Authorization (role policies come from the "Role" claims set in TokenService) ----------
builder.Services.AddAuthorization();

// ---------- CORS so the React dev server (localhost:5173) can call this API ----------
var allowedOrigin = builder.Configuration["Cors:AllowedOrigin"] ?? "http://localhost:5173";
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins(allowedOrigin)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
<<<<<<< HEAD
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
=======
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter()));

>>>>>>> master
// ---------- Swagger with a JWT "Authorize" button for manual testing ----------
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "AAYAM API", Version = "v1" });

    var securityScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Paste only the JWT token (no 'Bearer ' prefix needed here).",
    };
    options.AddSecurityDefinition("Bearer", securityScheme);
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        { securityScheme, new[] { "Bearer" } }
    });
});

var app = builder.Build();

// ---------- Apply pending EF Core migrations automatically on startup ----------
// ---------- and seed the two baseline Identity roles (Student, Admin)   ----------
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();

    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<ApplicationRole>>();
    foreach (var roleName in new[] { "Admin", "Student" })
    {
        if (!await roleManager.RoleExistsAsync(roleName))
        {
            await roleManager.CreateAsync(new ApplicationRole(roleName)
            {
                Description = $"Baseline '{roleName}' role seeded on startup.",
            });
        }
    }

    // ---------- Bootstrap the first Admin account ----------
    // Self-registration can only ever create "Student" accounts (see
    // AuthService), so without this there would be no way to ever get an
    // Admin into the system. Only runs while there is no Admin yet, so it's
    // safe to leave in place - it won't reset an existing Admin's password.
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
    var anyAdmins = await userManager.GetUsersInRoleAsync("Admin");
    if (anyAdmins.Count == 0)
    {
        var seedEmail = app.Configuration["SeedAdmin:Email"];
        var seedPassword = app.Configuration["SeedAdmin:Password"];
        var seedName = app.Configuration["SeedAdmin:Name"] ?? "Admin";

        if (!string.IsNullOrWhiteSpace(seedEmail) && !string.IsNullOrWhiteSpace(seedPassword))
        {
            var seedUser = await userManager.FindByEmailAsync(seedEmail);
            if (seedUser is null)
            {
                seedUser = new ApplicationUser
                {
                    UserName = seedEmail,
                    Email = seedEmail,
                    Name = seedName,
                    CreatedAt = DateTime.UtcNow,
                };
                await userManager.CreateAsync(seedUser, seedPassword);
            }

            if (!await userManager.IsInRoleAsync(seedUser, "Admin"))
                await userManager.AddToRoleAsync(seedUser, "Admin");
        }
    }
}

<<<<<<< HEAD
app.Use(async (context, next) =>
{
    try
    {
        await next();
    }
    catch (Exception ex)
    {
        var logger = context.RequestServices.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Unhandled exception while processing {Method} {Path}", context.Request.Method, context.Request.Path);

        context.Response.StatusCode = 500;
        context.Response.ContentType = "application/json";
        await context.Response.WriteAsJsonAsync(new { message = "Something went wrong. Please try again." });
    }
});

=======
>>>>>>> master
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(); // browse to /swagger
}

app.UseCors("FrontendPolicy");

app.UseAuthentication(); // who are you?  (validates the JWT)
app.UseAuthorization();  // what are you allowed to do? (checks Role claims)

app.MapControllers();

app.Run();
