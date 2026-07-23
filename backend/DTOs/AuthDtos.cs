using System.ComponentModel.DataAnnotations;

namespace AayamApi.DTOs;

public class RegisterDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [MaxLength(15)]
    public string? Phone { get; set; }

    [Required, MinLength(6)]
    public string Password { get; set; } = string.Empty;

    // Proof that the caller verified this mailbox via
    // POST /api/auth/send-otp -> POST /api/auth/verify-otp before hitting
    // this endpoint. Register fails with 400 if there is no matching,
    // unexpired, unused, verified OTP row for this email + Purpose=Register.
    [Required(ErrorMessage = "Please verify your email with the OTP first.")]
    public string Otp { get; set; } = string.Empty;

    // Self-registration is ALWAYS "Student" now, regardless of what's sent
    // here - see AuthService.RegisterAsync. Admin accounts can only be
    // created by an existing Admin via POST /api/roles/assign-role.
    // Field kept (nullable, ignored) so old clients that still send it don't 400.
    public string? Role { get; set; }
}

public class LoginDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;

    // Google reCAPTCHA token from the widget rendered on the login form.
    // Verified server-side in CaptchaService before we even touch the DB,
    // to slow down credential-stuffing / brute-force bots.
    [Required(ErrorMessage = "Please complete the CAPTCHA.")]
    public string CaptchaToken { get; set; } = string.Empty;
}

// ---------- OTP ----------

public class SendOtpDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public OtpPurposeDto Purpose { get; set; }

    [Required(ErrorMessage = "Please complete the CAPTCHA.")]
    public string CaptchaToken { get; set; } = string.Empty;
}

public class VerifyOtpDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required, StringLength(6, MinimumLength = 6, ErrorMessage = "Enter the 6-digit code.")]
    public string Otp { get; set; } = string.Empty;

    [Required]
    public OtpPurposeDto Purpose { get; set; }
}

public class OtpResponseDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
}

// Mirrors AayamApi.Models.OtpPurpose - kept as a separate DTO enum so the
// wire contract doesn't silently change if the domain enum is ever
// reordered/extended.
public enum OtpPurposeDto
{
    Register = 0,
    ResetPassword = 1,
}

public class UserDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
}

public class AuthResponseDto
{
    public string Token { get; set; } = string.Empty;
    public UserDto User { get; set; } = new();
}

public class ApiErrorDto
{
    public string Message { get; set; } = string.Empty;
}

public class ForgotPasswordDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Please complete the CAPTCHA.")]
    public string CaptchaToken { get; set; } = string.Empty;
}

public class ResetPasswordDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    // The 6-digit code sent to the user's inbox by
    // POST /api/auth/forgot-password, and confirmed by the user via
    // POST /api/auth/verify-otp (Purpose=ResetPassword) before they get to
    // this screen on the frontend. Re-checked here server-side too.
    [Required, StringLength(6, MinimumLength = 6, ErrorMessage = "Enter the 6-digit code.")]
    public string Otp { get; set; } = string.Empty;

    [Required, MinLength(6)]
    public string NewPassword { get; set; } = string.Empty;
}

public class ForgotPasswordResponseDto
{
    public string Message { get; set; } = string.Empty;
}
