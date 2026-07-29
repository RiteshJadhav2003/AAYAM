using System;
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Identity;

namespace AayamApi.Models
{
    /// <summary>
    /// Extends ASP.NET Core Identity's IdentityUser with the extra profile
    /// fields this project needs (Name, CreatedAt). Identity already gives
    /// us: Id (int), UserName, Email, PhoneNumber, PasswordHash, plus all
    /// the lockout / 2FA / security-stamp infrastructure for free.
    ///
    /// Role is no longer a single enum column on the user - roles are now
    /// managed by Identity itself (AspNetRoles / AspNetUserRoles tables)
    /// via RoleManager/UserManager, same tables the RolesController and
    /// RoleService use under the hood.
    /// </summary>
    public class ApplicationUser : IdentityUser<int>
    {
        [Required(ErrorMessage = "User name is required.")]
        [StringLength(100, MinimumLength = 2, ErrorMessage = "Name must be between 2 and 100 characters.")]
        public string Name { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
