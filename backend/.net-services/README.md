# AAYAM API — Authentication & Authorization Backend

ASP.NET Core 8 Web API implementing the full auth flow your frontend expects:
**bcrypt password hashing (salt + hash) → JWT generation (Base64-decoded signing
key) → role-based Authorization**.

## What's implemented and where

| Concept | File |
|---|---|
| BCrypt hashing + salting | `Helpers/PasswordHasher.cs` |
| JWT generation, Base64 key decode | `Services/TokenService.cs` |
| Register / Login logic | `Services/AuthService.cs` |
| Auth endpoints | `Controllers/AuthController.cs` |
| Authentication pipeline (`[Authorize]`) | `Program.cs` + `Controllers/SecureController.cs` |
| Role-based Authorization (`[Authorize(Roles="Admin")]`) | `Controllers/SecureController.cs` |
| User table / EF Core | `Models/User.cs`, `Data/AppDbContext.cs` |

## How to run

You need the **.NET 8 SDK** installed (`dotnet --version` should print `8.x`).
Get it from https://dotnet.microsoft.com/download if you don't have it.

```bash
cd AayamApi
dotnet restore
dotnet run
```

On first run it automatically creates `aayam.db` (a SQLite file, no SQL Server
install needed) with the `Users` table.

It will start on `https://localhost:7050` (matches the frontend's `.env`
default). Open `https://localhost:7050/swagger` in your browser to test
endpoints directly, including the "Authorize" button (paste a JWT you got
back from `/api/auth/login`).

> First time hitting `https://localhost:7050` you may get a certificate
> warning in the browser — that's expected for the local dev HTTPS cert.
> Click through it once. If `dotnet` complains about the dev cert, run:
> `dotnet dev-certs https --trust`

## Endpoints

```
POST /api/auth/register
Body: { "name": "...", "email": "...", "phone": "...", "password": "...", "role": "Student" }
200 -> { "token": "<jwt>", "user": { "id", "name", "email", "role" } }
409 -> { "message": "That email is already registered." }

POST /api/auth/login
Body: { "email": "...", "password": "..." }
200 -> { "token": "<jwt>", "user": {...} }
401 -> { "message": "Incorrect email or password." }

GET /api/secure/profile        [Authorize]                requires any valid JWT
GET /api/secure/admin-only     [Authorize(Roles=Admin)]    requires role = Admin
GET /api/secure/student-only   [Authorize(Roles=Student)]  requires role = Student
```

## Quick manual test with curl

```bash
# Register
curl -k -X POST https://localhost:7050/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ritik Sharma","email":"ritik@test.com","password":"Test@123","role":"Student"}'

# Login
curl -k -X POST https://localhost:7050/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ritik@test.com","password":"Test@123"}'

# Call a protected endpoint with the token from above
curl -k https://localhost:7050/api/secure/profile \
  -H "Authorization: Bearer <paste token here>"
```

## Connect it to the React frontend

In `aayam-auth/.env`:
```
VITE_API_URL=https://localhost:7050/api
```
Run `npm run dev` in the frontend, and Register/Login will now work for real.

## How the security pieces fit together (for your viva)

1. **Register**: password comes in plain over HTTPS → `PasswordHasher.Hash()`
   calls BCrypt, which generates a random 16-byte salt, runs the bcrypt
   algorithm 2^11 times over salt+password, and returns one string containing
   the algorithm version, cost factor, salt, and hash all together. That
   string — never the plain password — is the only thing saved to the DB.
2. **Login**: `PasswordHasher.Verify()` pulls the embedded salt back out of
   the stored hash, re-hashes the submitted password with it, and compares.
3. On success, `TokenService.GenerateToken()` builds a JWT: header + payload
   (claims: user id, name, email, role, expiry) + a signature computed with
   HMAC-SHA256 using a secret key. That key is stored Base64-encoded in
   `appsettings.json` and decoded with `Convert.FromBase64String()` before
   use. The whole token is itself Base64Url-encoded in three dot-separated
   parts.
4. The frontend stores that JWT and sends it back as
   `Authorization: Bearer <token>` on every request.
5. **Authentication** (`UseAuthentication()` + `[Authorize]`): on each
   request, ASP.NET Core validates the JWT's signature (proves it wasn't
   tampered with), issuer, audience, and expiry. Fails → 401.
6. **Authorization** (`UseAuthorization()` + `[Authorize(Roles = "Admin")]`):
   once authenticated, checks the `Role` claim inside the token against the
   required role. Authenticated but wrong role → 403. No token at all → 401.
