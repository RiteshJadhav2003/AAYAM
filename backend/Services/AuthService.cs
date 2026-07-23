using AayamApi.DTOs;
using AayamApi.Models;
using Microsoft.AspNetCore.Identity;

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
    Task<OtpResponseDto> SendOtpAsync(SendOtpDto dto);
    Task<OtpResponseDto> VerifyOtpAsync(VerifyOtpDto dto);
}

public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ITokenService _tokenService;
    private readonly IOtpService _otpService;
    private readonly IEmailVerificationService _emailVerificationService;
    private readonly ICaptchaService _captchaService;
    private readonly ILogger<AuthService> _logger;

    // Self-registration can ONLY ever create a "Student" account. Admin
    // accounts must be granted by an existing Admin via
    // POST /api/roles/assign-role - never trust a role coming from the
    // register form itself, or anyone could tick "Admin" and get in.
    private const string SelfRegisterRole = "Student";

    public AuthService(
        UserManager<ApplicationUser> userManager,
        ITokenService tokenService,
        IOtpService otpService,
        IEmailVerificationService emailVerificationService,
        ICaptchaService captchaService,
        ILogger<AuthService> logger)
    {
        _userManager = userManager;
        _tokenService = tokenService;
        _otpService = otpService;
        _emailVerificationService = emailVerificationService;
        _captchaService = captchaService;
        _logger = logger;
    }

    // ---------------- OTP ----------------

    public async Task<OtpResponseDto> SendOtpAsync(SendOtpDto dto)
    {
        if (!await _captchaService.VerifyAsync(dto.CaptchaToken))
            throw new AuthException("CAPTCHA verification failed. Please try again.", 400);

        var email = dto.Email.Trim().ToLowerInvariant();
        var purpose = MapPurpose(dto.Purpose);
        var existingUser = await _userManager.FindByEmailAsync(email);

        if (purpose == OtpPurpose.Register)
        {
            if (existingUser is not null)
                throw new AuthException("That email is already registered.", 409);

            await VerifyRealEmailOrThrow(email);
            await _otpService.GenerateAndSendAsync(email, purpose);
            return new OtpResponseDto { Success = true, Message = "A verification code has been sent to your email." };
        }

        // ResetPassword: never reveal whether the account exists. Only
        // actually generate/send an OTP when it does *and* the mailbox is
        // real - but always return the same generic message either way.
        const string genericMessage = "If an account exists for that email, a verification code has been sent.";
        if (existingUser is not null)
        {
            try
            {
                var verification = await _emailVerificationService.VerifyAsync(email);
                if (verification.IsDeliverable)
                    await _otpService.GenerateAndSendAsync(email, purpose);
                else
                    _logger.LogWarning("Skipped sending reset OTP to {Email}: {Reason}", email, verification.Reason);
            }
            catch (EmailVerificationUnavailableException ex)
            {
                _logger.LogError(ex, "Email verification provider unavailable during forgot-password.");
                // Fail closed on sending (don't email an unverified address)
                // but still return the generic response so we don't leak
                // account existence or provider health to the caller.
            }
        }

        return new OtpResponseDto { Success = true, Message = genericMessage };
    }

    public async Task<OtpResponseDto> VerifyOtpAsync(VerifyOtpDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var purpose = MapPurpose(dto.Purpose);

        var ok = await _otpService.CheckAsync(email, dto.Otp, purpose);
        if (!ok)
            throw new AuthException("This code is invalid or has expired. Please request a new one.", 400);

        return new OtpResponseDto { Success = true, Message = "Email verified." };
    }

    // ---------------- Register / Login ----------------

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();

        var existing = await _userManager.FindByEmailAsync(email);
        if (existing is not null)
            throw new AuthException("That email is already registered.", 409);

        // Authoritative check: a matching, unexpired, unused OTP must exist
        // for this email under Purpose=Register. This is what actually
        // stops registration with an email nobody ever proved they own -
        // POST /api/auth/send-otp must have been called and succeeded first.
        var otpOk = await _otpService.ConsumeAsync(email, dto.Otp, OtpPurpose.Register);
        if (!otpOk)
            throw new AuthException("The verification code is invalid or has expired. Please request a new one.", 400);

        var user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            PhoneNumber = dto.Phone,
            Name = dto.Name.Trim(),
            CreatedAt = DateTime.UtcNow,
            EmailConfirmed = true, // proven via OTP above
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
        if (!await _captchaService.VerifyAsync(dto.CaptchaToken))
            throw new AuthException("CAPTCHA verification failed. Please try again.", 400);

        var email = dto.Email.Trim().ToLowerInvariant();
        var user = await _userManager.FindByEmailAsync(email);

        // Same message whether the email doesn't exist or the password is
        // wrong - never reveal which one it was, to avoid leaking which
        // emails are registered.
        if (user is null || !await _userManager.CheckPasswordAsync(user, dto.Password))
            throw new AuthException("Incorrect email or password.", 401);

        return await BuildResponse(user);
    }

    // ---------------- Forgot / Reset password ----------------

    public async Task<ForgotPasswordResponseDto> ForgotPasswordAsync(ForgotPasswordDto dto)
    {
        var otpResult = await SendOtpAsync(new SendOtpDto
        {
            Email = dto.Email,
            CaptchaToken = dto.CaptchaToken,
            Purpose = OtpPurposeDto.ResetPassword,
        });

        return new ForgotPasswordResponseDto { Message = otpResult.Message };
    }

    public async Task ResetPasswordAsync(ResetPasswordDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var user = await _userManager.FindByEmailAsync(email);
        if (user is null)
            throw new AuthException("This reset code is invalid or has expired.", 400);

        var otpOk = await _otpService.ConsumeAsync(email, dto.Otp, OtpPurpose.ResetPassword);
        if (!otpOk)
            throw new AuthException("This code is invalid or has expired. Please request a new one.", 400);

        // We've already proven mailbox ownership via the OTP above, so we
        // can mint and immediately redeem an Identity password-reset token
        // server-side rather than exposing one over the wire.
        var identityToken = await _userManager.GeneratePasswordResetTokenAsync(user);
        var result = await _userManager.ResetPasswordAsync(user, identityToken, dto.NewPassword);
        if (!result.Succeeded)
        {
            var message = string.Join(" ", result.Errors.Select(e => e.Description));
            throw new AuthException(message, 400);
        }
    }

    // ---------------- Helpers ----------------

    private async Task VerifyRealEmailOrThrow(string email)
    {
        try
        {
            var result = await _emailVerificationService.VerifyAsync(email);
            if (!result.IsDeliverable)
                throw new AuthException("This email address does not exist.", 400);
        }
        catch (EmailVerificationUnavailableException ex)
        {
            _logger.LogError(ex, "Email verification provider unavailable.");
            throw new AuthException(
                "We couldn't verify your email address right now. Please try again in a moment.", 503);
        }
    }

    private static OtpPurpose MapPurpose(OtpPurposeDto dto) => dto switch
    {
        OtpPurposeDto.Register => OtpPurpose.Register,
        OtpPurposeDto.ResetPassword => OtpPurpose.ResetPassword,
        _ => throw new AuthException("Unknown OTP purpose.", 400),
    };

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
