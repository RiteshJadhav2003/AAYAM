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
}

public class ResetPasswordDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Token { get; set; } = string.Empty;

    [Required, MinLength(6)]
    public string NewPassword { get; set; } = string.Empty;
}

public class ForgotPasswordResponseDto
{
    public string Message { get; set; } = string.Empty;

    // Only populated outside Production (no email provider is wired up yet).
    // Lets the reset flow be testable end-to-end without an SMTP server.
    // Remove this field once real email sending is added.
    public string? DevResetLink { get; set; }
}
