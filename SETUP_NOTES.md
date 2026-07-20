# Role Management — What's New

This adds a full Role Management system on top of your existing auth (register/login/JWT).
It's a separate, richer role system (many roles per user, e.g. "QuizManager", "ContentEditor")
independent of the existing `UserRole` enum (Student/Admin) that drives the JWT `Role` claim.

## Backend — copy into `AayamApi/`
- `Models/Role.cs` — new
- `Models/UserRoleMap.cs` — new (join table, user ↔ role, composite key)
- `DTOs/RoleDtos.cs` — new
- `Services/RoleService.cs` — new
- `Controllers/RolesController.cs` — new, all endpoints require `[Authorize(Roles = "Admin")]`
- `Data/AppDbContext.cs` — **replaces** your existing file (adds `Roles` and `UserRoleMaps` DbSets)
- `Program.cs` — **replaces** your existing file (adds one line: `AddScoped<IRoleService, RoleService>()`)

**Important:** your `Program.cs` uses `db.Database.EnsureCreated()`, which only creates tables
that don't exist yet — it won't retroactively add new tables to an already-created `aayam.db`.
**Delete `aayam.db`** (or wherever your SQLite file lives) before running the API again so the
`Roles` and `UserRoleMaps` tables get created. You'll lose existing test users — re-register them.

## Frontend — copy into `frontend/src/`
- `api/roles.js` — new, thin wrapper around the 5 endpoints
- `components/AdminRoute.jsx` — new, redirects non-Admins away from `/admin/roles`
- `pages/admin/RoleManagement.jsx` — new, the UI screen
- `App.jsx` — **replaces** your existing file (adds the `/admin/roles` route)
- `pages/Dashboard.jsx` — **replaces** your existing file (adds a "Manage roles" button, visible only to Admins)

## Using it
1. Log in as a user whose `UserRole` is `Admin` (set at registration).
2. You'll see a "Manage roles" button on the dashboard → takes you to `/admin/roles`.
3. Create roles (e.g. `QuizManager`), assign/remove them to any user by email, and look up
   which roles a given user currently holds.

## Endpoints implemented
| Method | Route | Auth |
|---|---|---|
| POST | `/api/roles` | Admin |
| GET | `/api/roles` | Admin |
| POST | `/api/roles/assign-role` | Admin |
| POST | `/api/roles/remove-role` | Admin |
| GET | `/api/roles/user/{email}` | Admin |
