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

    // POST /api/auth/register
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
    // registered.
    [HttpPost("forgot-password")]
    public async Task<ActionResult<ForgotPasswordResponseDto>> ForgotPassword(ForgotPasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        var result = await _authService.ForgotPasswordAsync(dto);
        return Ok(result);
    }

    // POST /api/auth/reset-password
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
