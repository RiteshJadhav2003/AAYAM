using AayamApi.DTOs;
using AayamApi.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace AayamApi.Services;

public class RoleException : Exception
{
    public int StatusCode { get; }
    public RoleException(string message, int statusCode) : base(message) => StatusCode = statusCode;
}

public interface IRoleService
{
    Task<RoleDto> CreateRoleAsync(CreateRoleDto dto);
    Task<List<RoleDto>> GetAllRolesAsync();
    Task<UserRolesDto> AssignRoleAsync(AssignRoleDto dto);
    Task<UserRolesDto> RemoveRoleAsync(RemoveRoleDto dto);
    Task<UserRolesDto> GetUserRolesAsync(string email);
}

/// <summary>
/// Same public contract as before, but now backed by ASP.NET Core Identity's
/// RoleManager/UserManager (AspNetRoles + AspNetUserRoles tables) instead of
/// the old hand-rolled Role/UserRoleMap tables.
/// </summary>
public class RoleService : IRoleService
{
    private readonly RoleManager<ApplicationRole> _roleManager;
    private readonly UserManager<ApplicationUser> _userManager;

    public RoleService(RoleManager<ApplicationRole> roleManager, UserManager<ApplicationUser> userManager)
    {
        _roleManager = roleManager;
        _userManager = userManager;
    }

    public async Task<RoleDto> CreateRoleAsync(CreateRoleDto dto)
    {
        var name = dto.Name.Trim();

        bool exists = await _roleManager.RoleExistsAsync(name);
        if (exists)
            throw new RoleException($"A role named '{name}' already exists.", 409);

        var role = new ApplicationRole(name) { Description = dto.Description?.Trim(), CreatedAt = DateTime.UtcNow };
        var result = await _roleManager.CreateAsync(role);
        if (!result.Succeeded)
        {
            var message = string.Join(" ", result.Errors.Select(e => e.Description));
            throw new RoleException(message, 400);
        }

        return ToDto(role);
    }

    public async Task<List<RoleDto>> GetAllRolesAsync()
    {
        return await _roleManager.Roles
            .OrderBy(r => r.Name)
            .Select(r => new RoleDto
            {
                Id = r.Id,
                Name = r.Name ?? string.Empty,
                Description = r.Description,
                CreatedAt = r.CreatedAt,
            })
            .ToListAsync();
    }

    public async Task<UserRolesDto> AssignRoleAsync(AssignRoleDto dto)
    {
        var user = await FindUserOrThrow(dto.Email);
        var roleName = await FindRoleNameOrThrow(dto.RoleName);

        bool alreadyAssigned = await _userManager.IsInRoleAsync(user, roleName);
        if (alreadyAssigned)
            throw new RoleException($"{user.Email} already has the '{roleName}' role.", 409);

        var result = await _userManager.AddToRoleAsync(user, roleName);
        if (!result.Succeeded)
        {
            var message = string.Join(" ", result.Errors.Select(e => e.Description));
            throw new RoleException(message, 400);
        }

        return await GetUserRolesAsync(user.Email!);
    }

    public async Task<UserRolesDto> RemoveRoleAsync(RemoveRoleDto dto)
    {
        var user = await FindUserOrThrow(dto.Email);
        var roleName = await FindRoleNameOrThrow(dto.RoleName);

        bool assigned = await _userManager.IsInRoleAsync(user, roleName);
        if (!assigned)
            throw new RoleException($"{user.Email} doesn't have the '{roleName}' role.", 404);

        var result = await _userManager.RemoveFromRoleAsync(user, roleName);
        if (!result.Succeeded)
        {
            var message = string.Join(" ", result.Errors.Select(e => e.Description));
            throw new RoleException(message, 400);
        }

        return await GetUserRolesAsync(user.Email!);
    }

    public async Task<UserRolesDto> GetUserRolesAsync(string email)
    {
        var user = await FindUserOrThrow(email);
        var roleNames = (await _userManager.GetRolesAsync(user)).OrderBy(n => n).ToList();

        return new UserRolesDto
        {
            Name = user.Name,
            Email = user.Email ?? string.Empty,
            Roles = roleNames,
        };
    }

    private async Task<ApplicationUser> FindUserOrThrow(string email)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();
        var user = await _userManager.FindByEmailAsync(normalizedEmail);
        if (user is null)
            throw new RoleException($"No user found with email '{email}'.", 404);
        return user;
    }

    private async Task<string> FindRoleNameOrThrow(string roleName)
    {
        var name = roleName.Trim();
        var exists = await _roleManager.RoleExistsAsync(name);
        if (!exists)
            throw new RoleException($"No role named '{roleName}' exists.", 404);
        return name;
    }

    private static RoleDto ToDto(ApplicationRole r) => new()
    {
        Id = r.Id,
        Name = r.Name ?? string.Empty,
        Description = r.Description,
        CreatedAt = r.CreatedAt,
    };
}
