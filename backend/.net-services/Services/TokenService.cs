using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using AayamApi.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;

namespace AayamApi.Services;

public interface ITokenService
{
    Task<string> GenerateTokenAsync(ApplicationUser user);
}

/// <summary>
/// Builds and signs JWTs.
///
/// BASE64 IN ACTION:
/// - The signing key is stored as a Base64 string in appsettings.json
///   (Jwt:Key). Convert.FromBase64String() decodes it back to raw bytes
///   before it's used as the HMAC-SHA256 signing key.
/// - A JWT itself is three Base64Url-encoded segments joined by dots:
///       base64url(header).base64url(payload).base64url(signature)
///   .NET's JwtSecurityTokenHandler does that encoding for us when we
///   call WriteToken().
///
/// Roles now come from ASP.NET Core Identity (AspNetUserRoles) via
/// UserManager.GetRolesAsync() instead of a single enum column, so a user
/// can carry more than one Role claim - [Authorize(Roles = "Admin")] still
/// works exactly the same way against those claims.
/// </summary>
public class TokenService : ITokenService
{
    private readonly IConfiguration _config;
    private readonly UserManager<ApplicationUser> _userManager;

    public TokenService(IConfiguration config, UserManager<ApplicationUser> userManager)
    {
        _config = config;
        _userManager = userManager;
    }

    public async Task<string> GenerateTokenAsync(ApplicationUser user)
    {
        var base64Key = _config["Jwt:Key"]!;
        var keyBytes = Convert.FromBase64String(base64Key); // <-- Base64 decode

        var signingCredentials = new SigningCredentials(
            new SymmetricSecurityKey(keyBytes),
            SecurityAlgorithms.HmacSha256
        );

        var roles = await _userManager.GetRolesAsync(user);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Name, user.Name),
            new(ClaimTypes.Email, user.Email ?? string.Empty),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
        };

        // One Role claim per role the user has been assigned - lets
        // [Authorize(Roles = "Admin")] / [Authorize(Roles = "Student")]
        // keep working unchanged even though a user can now hold several.
        foreach (var role in roles)
            claims.Add(new Claim(ClaimTypes.Role, role));

        var expiryMinutes = int.Parse(_config["Jwt:ExpiryMinutes"] ?? "10080");

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
            signingCredentials: signingCredentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
