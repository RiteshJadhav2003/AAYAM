using AayamApi.DTOs;
using AayamApi.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;

namespace AayamApi.Services;

public class AuthException : Exception
{
    public int StatusCode { get; }
    public AuthException(string message, int statusCode) : base(message) => StatusCode = statusCode;
}

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
    Task<ForgotPasswordResponseDto> ForgotPasswordAsync(ForgotPasswordDto dto);
    Task ResetPasswordAsync(ResetPasswordDto dto);
}

public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITokenService _tokenService;
    private readonly IConfiguration _config;
    private readonly IWebHostEnvironment _env;

    // Self-registration can ONLY ever create a "Student" account. Admin
    // accounts must be granted by an existing Admin via
    // POST /api/roles/assign-role - never trust a role coming from the
    // register form itself, or anyone could tick "Admin" and get in.
    private const string SelfRegisterRole = "Student";

    public AuthService(
        UserManager<ApplicationUser> userManager,
        ITokenService tokenService,
        IConfiguration config,
        IWebHostEnvironment env)
    {
        _userManager = userManager;
        _tokenService = tokenService;
        _config = config;
        _env = env;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();

        var existing = await _userManager.FindByEmailAsync(email);
        if (existing is not null)
            throw new AuthException("That email is already registered.", 409);

        var user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            PhoneNumber = dto.Phone,
            Name = dto.Name.Trim(),
            CreatedAt = DateTime.UtcNow,
        };

        // Identity handles the salting/hashing internally (PBKDF2) and
        // validates the password against the rules configured in Program.cs.
        var createResult = await _userManager.CreateAsync(user, dto.Password);
        if (!createResult.Succeeded)
        {
            var message = string.Join(" ", createResult.Errors.Select(e => e.Description));
            throw new AuthException(message, 400);
        }

        await _userManager.AddToRoleAsync(user, SelfRegisterRole);

        return await BuildResponse(user);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var user = await _userManager.FindByEmailAsync(email);

        // Same message whether the email doesn't exist or the password is
        // wrong - never reveal which one it was, to avoid leaking which
        // emails are registered.
        if (user is null || !await _userManager.CheckPasswordAsync(user, dto.Password))
            throw new AuthException("Incorrect email or password.", 401);

        return await BuildResponse(user);
    }

    public async Task<ForgotPasswordResponseDto> ForgotPasswordAsync(ForgotPasswordDto dto)
    {
        const string genericMessage =
            "If an account exists for that email, a password reset link has been sent.";

        var email = dto.Email.Trim().ToLowerInvariant();
        var user = await _userManager.FindByEmailAsync(email);

        // Never reveal whether the email exists - always return the same
        // generic message either way.
        if (user is null)
            return new ForgotPasswordResponseDto { Message = genericMessage };

        var rawToken = await _userManager.GeneratePasswordResetTokenAsync(user);
        var encodedToken = WebEncoders.Base64UrlEncode(System.Text.Encoding.UTF8.GetBytes(rawToken));

        var frontendBaseUrl = _config["Frontend:BaseUrl"] ?? "http://localhost:5173";
        var resetLink =
            $"{frontendBaseUrl}/reset-password?email={Uri.EscapeDataString(user.Email!)}&token={encodedToken}";

        // TODO: wire up a real email provider (SMTP/SendGrid/etc.) and send
        // `resetLink` to the user instead of returning it. Until then, only
        // expose it in non-Production so the flow is testable locally.
        var response = new ForgotPasswordResponseDto { Message = genericMessage };
        if (!_env.IsProduction())
            response.DevResetLink = resetLink;

        return response;
    }

    public async Task ResetPasswordAsync(ResetPasswordDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var user = await _userManager.FindByEmailAsync(email);
        if (user is null)
            throw new AuthException("This reset link is invalid or has expired.", 400);

        string rawToken;
        try
        {
            rawToken = System.Text.Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(dto.Token));
        }
        catch
        {
            throw new AuthException("This reset link is invalid or has expired.", 400);
        }

        var result = await _userManager.ResetPasswordAsync(user, rawToken, dto.NewPassword);
        if (!result.Succeeded)
        {
            // Identity returns "InvalidToken" for expired/used/tampered tokens
            // as well - keep the message generic rather than leaking details.
            var isInvalidToken = result.Errors.Any(e => e.Code == "InvalidToken");
            var message = isInvalidToken
                ? "This reset link is invalid or has expired. Please request a new one."
                : string.Join(" ", result.Errors.Select(e => e.Description));
            throw new AuthException(message, 400);
        }
    }

    private async Task<AuthResponseDto> BuildResponse(ApplicationUser user)
    {
        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault() ?? "Student";

        return new AuthResponseDto
        {
            Token = await _tokenService.GenerateTokenAsync(user),
            User = new UserDto
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email ?? string.Empty,
                Role = primaryRole,
            },
        };
    }
}
