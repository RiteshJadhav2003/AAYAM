using AayamApi.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace AayamApi.Data;

/// <summary>
/// IdentityDbContext already gives us all the Identity tables:
///   AspNetUsers, AspNetRoles, AspNetUserRoles, AspNetUserClaims,
///   AspNetRoleClaims, AspNetUserLogins, AspNetUserTokens
///
/// ApplicationUser = our custom user (extends IdentityUser<int>)
/// ApplicationRole = Identity role + a Description column (Admin / Student /
///                   anything created later through the Roles admin screen)
/// int = the primary key type used for users/roles (keeps existing
///       int Id foreign keys elsewhere - e.g. BehavioralQuizResponse.UserId
///       - working without any type changes).
/// </summary>
public class AppDbContext : IdentityDbContext<ApplicationUser, ApplicationRole, int>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    // --- Behavioral Quiz Engine Sets ---
    public DbSet<BehavioralQuiz> BehavioralQuizzes => Set<BehavioralQuiz>();
    public DbSet<BehavioralQuestion> BehavioralQuestions => Set<BehavioralQuestion>();
    public DbSet<BehavioralQuizResponse> BehavioralQuizResponses => Set<BehavioralQuizResponse>();

    // --- OTP (email verification / password reset) ---
    public DbSet<OtpVerification> OtpVerifications => Set<OtpVerification>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // IMPORTANT: must be called first - configures all the Identity tables.
        base.OnModelCreating(modelBuilder);

        // --- Behavioral Quiz Engine Configurations ---
        modelBuilder.Entity<BehavioralQuiz>(entity =>
        {
            // 1. Enforce unique Quiz Title
            entity.HasIndex(q => q.Title).IsUnique();

            // 2. Cascade delete questions when a quiz is deleted
            entity.HasMany(q => q.Questions)
                  .WithOne(q => q.BehavioralQuiz)
                  .HasForeignKey(q => q.BehavioralQuizId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<BehavioralQuizResponse>(entity =>
        {
            entity.HasOne(r => r.BehavioralQuiz)
                  .WithMany()
                  .HasForeignKey(r => r.BehavioralQuizId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(r => r.User)
                  .WithMany()
                  .HasForeignKey(r => r.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // --- OTP verification ---
        modelBuilder.Entity<OtpVerification>(entity =>
        {
            // Fast lookup of "the latest OTP for this email + purpose"
            // without a full table scan.
            entity.HasIndex(o => new { o.Email, o.Purpose });
            entity.Property(o => o.Purpose).HasConversion<string>().HasMaxLength(20);
        });
    }
}
