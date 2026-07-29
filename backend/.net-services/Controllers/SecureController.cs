using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AayamApi.Controllers;

[ApiController]
[Route("api/secure")]
public class SecureController : ControllerBase
{
    // AUTHENTICATION: any request without a valid JWT in the
    // "Authorization: Bearer <token>" header gets a 401 automatically,
    // before this method body even runs - [Authorize] alone checks that.
    [Authorize]
    [HttpGet("profile")]
    public IActionResult GetProfile()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var name = User.FindFirstValue(ClaimTypes.Name);
        var email = User.FindFirstValue(ClaimTypes.Email);
        var role = User.FindFirstValue(ClaimTypes.Role);

        return Ok(new { userId, name, email, role });
    }

    // AUTHORIZATION: requires a valid JWT (Authentication) AND a
    // "Role" claim equal to "Admin" (Authorization). A logged-in
    // Student hitting this gets 403 Forbidden, not 401.
    [Authorize(Roles = "Admin")]
    [HttpGet("admin-only")]
    public IActionResult AdminOnly()
    {
        return Ok(new { message = "If you can read this, you're an Admin." });
    }

    [Authorize(Roles = "Student")]
    [HttpGet("student-only")]
    public IActionResult StudentOnly()
    {
        return Ok(new { message = "If you can read this, you're a Student." });
    }
}
