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
        new MySqlServerVersion(new Version(8, 0, 36))
    )
);

// ---------- ASP.NET Core Identity ----------
builder.Services
    .AddIdentity<ApplicationUser, ApplicationRole>(options =>
    {
        options.Password.RequiredLength = 6;
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequiredUniqueChars = 1;

        options.User.RequireUniqueEmail = true;

        options.Lockout.AllowedForNewUsers = false;
    })
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

// ---------- Services ----------
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IRoleService, RoleService>();
builder.Services.AddScoped<IOtpService, OtpService>();
builder.Services.AddScoped<IEmailSenderService, SmtpEmailSenderService>();

builder.Services.AddHttpClient<ICaptchaService, GoogleRecaptchaService>();
builder.Services.AddHttpClient<IEmailVerificationService, AbstractApiEmailVerificationService>();

// ---------- JWT Authentication ----------
var jwtKeyBase64 = builder.Configuration["Jwt:Key"]!;
var jwtKeyBytes = Convert.FromBase64String(jwtKeyBase64);

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme =
            JwtBearerDefaults.AuthenticationScheme;

        options.DefaultChallengeScheme =
            JwtBearerDefaults.AuthenticationScheme;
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

            ClockSkew = TimeSpan.FromMinutes(2)
        };
    });

// ---------- Authorization ----------
builder.Services.AddAuthorization();

// ---------- Controllers + JSON ----------
builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter()
        );
    });

// ---------- CORS ----------
var allowedOrigin =
    builder.Configuration["Cors:AllowedOrigin"]
    ?? "http://localhost:5173";

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins(allowedOrigin)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// ---------- Swagger ----------
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc(
        "v1",
        new OpenApiInfo
        {
            Title = "AAYAM API",
            Version = "v1"
        }
    );

    var securityScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Paste only the JWT token."
    };

    options.AddSecurityDefinition("Bearer", securityScheme);

    options.AddSecurityRequirement(
        new OpenApiSecurityRequirement
        {
            {
                securityScheme,
                new[] { "Bearer" }
            }
        }
    );
});

var app = builder.Build();

// ---------- Global Exception Handling ----------
app.Use(async (context, next) =>
{
    try
    {
        await next();
    }
    catch (Exception ex)
    {
        var logger =
            context.RequestServices.GetRequiredService<ILogger<Program>>();

        logger.LogError(
            ex,
            "Unhandled exception while processing {Method} {Path}",
            context.Request.Method,
            context.Request.Path
        );

        context.Response.StatusCode = 500;
        context.Response.ContentType = "application/json";

        await context.Response.WriteAsJsonAsync(
            new
            {
                message = "Something went wrong. Please try again."
            }
        );
    }
});

// ---------- Swagger ----------
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// ---------- CORS ----------
app.UseCors("FrontendPolicy");

// ---------- Authentication & Authorization ----------
app.UseAuthentication();
app.UseAuthorization();

// ---------- Controllers ----------
app.MapControllers();

// ---------- Database Migration + Role Seeding ----------
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    db.Database.Migrate();

    // Seed baseline roles
    var roleManager =
        scope.ServiceProvider.GetRequiredService<RoleManager<ApplicationRole>>();

    foreach (var roleName in new[] { "Admin", "Student" })
    {
        if (!await roleManager.RoleExistsAsync(roleName))
        {
            await roleManager.CreateAsync(
                new ApplicationRole(roleName)
                {
                    Description =
                        $"Baseline '{roleName}' role seeded on startup."
                }
            );
        }
    }

    // ---------- Bootstrap first Admin ----------
    var userManager =
        scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

    var anyAdmins =
        await userManager.GetUsersInRoleAsync("Admin");

    if (anyAdmins.Count == 0)
    {
        var seedEmail =
            app.Configuration["SeedAdmin:Email"];

        var seedPassword =
            app.Configuration["SeedAdmin:Password"];

        var seedName =
            app.Configuration["SeedAdmin:Name"] ?? "Admin";

        if (!string.IsNullOrWhiteSpace(seedEmail) &&
            !string.IsNullOrWhiteSpace(seedPassword))
        {
            var seedUser =
                await userManager.FindByEmailAsync(seedEmail);

            if (seedUser is null)
            {
                seedUser = new ApplicationUser
                {
                    UserName = seedEmail,
                    Email = seedEmail,
                    Name = seedName,
                    CreatedAt = DateTime.UtcNow
                };

                await userManager.CreateAsync(
                    seedUser,
                    seedPassword
                );
            }

            if (!await userManager.IsInRoleAsync(seedUser, "Admin"))
            {
                await userManager.AddToRoleAsync(
                    seedUser,
                    "Admin"
                );
            }
        }
    }
}

app.Run();