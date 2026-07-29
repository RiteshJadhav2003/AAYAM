using AayamApi.DTOs;
using AayamApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AayamApi.Controllers;

// Only Admins can manage roles. Requires a valid JWT with Role=Admin claim
// (set at login/register time - see TokenService).
[ApiController]
[Route("api/roles")]
[Authorize(Roles = "Admin")]
public class RolesController : ControllerBase
{
    private readonly IRoleService _roleService;

    public RolesController(IRoleService roleService)
    {
        _roleService = roleService;
    }

    // POST /api/roles
    [HttpPost]
    public async Task<ActionResult<RoleDto>> CreateRole(CreateRoleDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        try
        {
            var role = await _roleService.CreateRoleAsync(dto);
            return CreatedAtAction(nameof(GetAllRoles), new { }, role);
        }
        catch (RoleException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }

    // GET /api/roles
    [HttpGet]
    public async Task<ActionResult<List<RoleDto>>> GetAllRoles()
    {
        var roles = await _roleService.GetAllRolesAsync();
        return Ok(roles);
    }

    // POST /api/roles/assign-role
    [HttpPost("assign-role")]
    public async Task<ActionResult<UserRolesDto>> AssignRole(AssignRoleDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        try
        {
            var result = await _roleService.AssignRoleAsync(dto);
            return Ok(result);
        }
        catch (RoleException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }

    // POST /api/roles/remove-role
    [HttpPost("remove-role")]
    public async Task<ActionResult<UserRolesDto>> RemoveRole(RemoveRoleDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiErrorDto { Message = "Please check the fields and try again." });

        try
        {
            var result = await _roleService.RemoveRoleAsync(dto);
            return Ok(result);
        }
        catch (RoleException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }

    // GET /api/roles/user/{email}
    [HttpGet("user/{email}")]
    public async Task<ActionResult<UserRolesDto>> GetUserRoles(string email)
    {
        try
        {
            var result = await _roleService.GetUserRolesAsync(email);
            return Ok(result);
        }
        catch (RoleException ex)
        {
            return StatusCode(ex.StatusCode, new ApiErrorDto { Message = ex.Message });
        }
    }
}
