using Microsoft.AspNetCore.Identity;

namespace AayamApi.Models
{
    /// <summary>
    /// Extends Identity's IdentityRole with the optional Description field
    /// the original custom Role model had, so nothing is lost in the move
    /// to Identity's AspNetRoles table.
    /// </summary>
    public class ApplicationRole : IdentityRole<int>
    {
        public ApplicationRole() : base() { }

        public ApplicationRole(string roleName) : base(roleName) { }

        public string? Description { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
