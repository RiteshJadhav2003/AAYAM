using AayamApi.DTOs;
using AayamApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace AayamApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    // POST /api/auth/send-otp
    // Step 1 of registration and of forgot-password. Verifies the CAPTCHA,
    // then (for Purpose=Register) verifies the email is a real, deliverable
    // mailbox - NOT just that it's absent from our Users table - before
    // generating and emailing a 6-digit OTP. No OTP is ever generated for
    // an email that fails that check.
    [HttpPost("send-otp")]
    public async Task<ActionResult<OtpResponseDto>> SendOtp(SendOtpDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        try
        {
            var result = await _authService.SendOtpAsync(dto);
            return Ok(result);
        }
        catch (AuthException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }

    // POST /api/auth/verify-otp
    // Step 2: confirms the code the user typed in is correct (without
    // consuming it yet) so the frontend can move to the next step. The
    // authoritative, consuming check happens again inside Register /
    // ResetPassword.
    [HttpPost("verify-otp")]
    public async Task<ActionResult<OtpResponseDto>> VerifyOtp(VerifyOtpDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        try
        {
            var result = await _authService.VerifyOtpAsync(dto);
            return Ok(result);
        }
        catch (AuthException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }

    // POST /api/auth/register
    // Requires a valid, unused OTP (see /send-otp) proving the caller owns
    // the mailbox they're registering with.
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        try
        {
            var result = await _authService.RegisterAsync(dto);
            return Ok(result);
        }
        catch (AuthException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }

    // POST /api/auth/login
    // Requires a valid CAPTCHA token to slow down credential-stuffing bots.
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        try
        {
            var result = await _authService.LoginAsync(dto);
            return Ok(result);
        }
        catch (AuthException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }

    // POST /api/auth/forgot-password
    // Always responds 200 with a generic message, whether or not the email
    // exists, so this endpoint can't be used to check which emails are
    // registered. Internally sends a password-reset OTP only when the
    // account exists AND the mailbox is real/deliverable.
    [HttpPost("forgot-password")]
    public async Task<ActionResult<ForgotPasswordResponseDto>> ForgotPassword(ForgotPasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        try
        {
            var result = await _authService.ForgotPasswordAsync(dto);
            return Ok(result);
        }
        catch (AuthException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }

    // POST /api/auth/reset-password
    // Requires the OTP emailed by /forgot-password instead of a magic-link
    // token.
    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        try
        {
            await _authService.ResetPasswordAsync(dto);
            return Ok(new { message = "Your password has been reset. You can now sign in." });
        }
        catch (AuthException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }
}
