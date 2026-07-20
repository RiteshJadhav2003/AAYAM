# Converted: SQLite + custom auth → ASP.NET Core Identity + MySQL

## What changed

| Before | After |
|---|---|
| SQLite (`aayam.db`) via `Microsoft.EntityFrameworkCore.Sqlite` | MySQL via `Pomelo.EntityFrameworkCore.MySql` |
| Custom `User` model + BCrypt.Net hashing | `ApplicationUser : IdentityUser<int>` (ASP.NET Core Identity, built-in password hashing) |
| Custom `Role` + `UserRoleMap` join table | `ApplicationRole : IdentityRole<int>` + Identity's own `AspNetUserRoles` table |
| `AppDbContext : DbContext` | `AppDbContext : IdentityDbContext<ApplicationUser, ApplicationRole, int>` |
| `AuthService` used `PasswordHasher` (BCrypt) directly | `AuthService` uses `UserManager<ApplicationUser>` |
| `RoleService` queried `Roles`/`UserRoleMaps` tables directly | `RoleService` uses `RoleManager<ApplicationRole>` / `UserManager<ApplicationUser>` |
| `db.Database.EnsureCreated()` on startup | `db.Database.Migrate()` on startup (applies EF Core migrations) |

**Nothing changed on the frontend.** The API request/response shapes
(`/api/auth/login`, `/api/auth/register`, `/api/roles/*`) are exactly the
same, so `frontend/` needed zero edits.

## What you need to do before running it

1. **Install MySQL** (or MariaDB) locally, or point at a hosted instance.
2. **Update the connection string** in `backend/appsettings.json`:
   ```json
   "ConnectionStrings": {
     "Default": "Server=localhost;Port=3306;Database=aayam_quiz_db;User=root;Password=YourPassword123;TreatTinyAsBoolean=true;"
   }
   ```
   Use your real MySQL username/password. The database itself (`aayam_quiz_db`)
   does **not** need to exist beforehand — the migration will create it.
3. **Check your MySQL server version** and update it in `Program.cs` if needed:
   ```csharp
   new MySqlServerVersion(new Version(8, 0, 36))
   ```
   (Run `SELECT VERSION();` in MySQL to check yours, e.g. MySQL 8.0.x or MariaDB 10.x.)
4. **Restore & run:**
   ```bash
   cd backend
   dotnet restore
   dotnet ef database update   # applies the included InitialCreateIdentityMySql migration
   dotnet run
   ```
   You don't strictly have to run `dotnet ef database update` yourself —
   `Program.cs` also calls `db.Database.Migrate()` automatically on startup,
   so `dotnet run` alone will create the schema on first launch too.

5. **If you ever need to add more migrations later** (e.g. you add a new
   field to a model), the normal EF Core workflow works as usual:
   ```bash
   dotnet ef migrations add YourMigrationName
   dotnet ef database update
   ```

## Important: existing data is not carried over

Your old `aayam.db` SQLite file (users, quizzes, responses) is **not**
migrated automatically — it's a different provider and a different auth
system (BCrypt hashes are not compatible with Identity's password hasher,
and the table names/shapes changed: `Users` → `AspNetUsers`, `Roles` →
`AspNetRoles`, etc). Behavioral quiz data (`BehavioralQuizzes`,
`BehavioralQuestions`) has an unchanged shape, so if you need that content
back, the cleanest path is to re-insert those specific rows manually (their
schema didn't change) — but user accounts and role assignments will need to
be re-created (registration/role-assignment through the API, or a seed
script) since the auth mechanism itself changed.

## What's seeded automatically

On first run, `Program.cs` seeds two baseline Identity roles: `Admin` and
`Student` (matching the roles the frontend already expects at register/login
time). You can add more roles at any time via `POST /api/roles`
(Admin-only), same as before.

## New NuGet packages

- `Pomelo.EntityFrameworkCore.MySql` (replaces `Microsoft.EntityFrameworkCore.Sqlite`)
- `Microsoft.AspNetCore.Identity.EntityFrameworkCore`
- `Microsoft.EntityFrameworkCore.Tools` (needed for `dotnet ef` commands)
- `BCrypt.Net-Next` was removed — Identity hashes passwords internally now.
