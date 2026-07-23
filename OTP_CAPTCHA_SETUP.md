# OTP + CAPTCHA + Real Email Verification — What Changed & How to Set It Up

## 1. Summary of changes

Your project had **no OTP flow, no email sending, and no CAPTCHA** before this
update — registration accepted any email string, and "forgot password" just
returned a dev-only reset link. This update adds all three, wired end-to-end.

### Backend (`backend/`)
| File | Change |
|---|---|
| `Models/OtpVerification.cs`, `Models/OtpPurpose.cs` | **New.** Stores a SHA-256 hash of each OTP (never the raw code), with expiry + attempt tracking. |
| `Migrations/20260723000000_AddOtpVerification.cs` (+ Designer + snapshot) | **New.** Creates the `OtpVerifications` table. |
| `Data/AppDbContext.cs` | Added `DbSet<OtpVerification>` + indexing. |
| `Services/EmailVerificationService.cs` | **New.** Real, deliverable-mailbox check via **AbstractAPI** — not a DB lookup, not regex. |
| `Services/CaptchaService.cs` | **New.** Google reCAPTCHA server-side verification. |
| `Services/EmailSenderService.cs` | **New.** SMTP email sender (built-in `System.Net.Mail`, no extra NuGet package). |
| `Services/OtpService.cs` | **New.** Generates/hashes/emails OTPs; validates and consumes them. |
| `Services/AuthService.cs` | Rewritten: `RegisterAsync` now requires a consumed OTP; `LoginAsync`/`ForgotPasswordAsync` require a valid CAPTCHA; `ResetPasswordAsync` now uses an OTP instead of a magic-link token. |
| `Controllers/AuthController.cs` | Added `POST /api/auth/send-otp` and `POST /api/auth/verify-otp`. |
| `DTOs/AuthDtos.cs` | `RegisterDto.Otp`, `LoginDto.CaptchaToken`, `ForgotPasswordDto.CaptchaToken`, `ResetPasswordDto.Otp` (replacing `Token`), new `SendOtpDto` / `VerifyOtpDto` / `OtpResponseDto`. |
| `Program.cs` | Registers the new services + `HttpClient`s in DI; enables string-based enum JSON (`"Register"` / `"ResetPassword"`). |
| `appsettings.json` | New `EmailVerification`, `Captcha`, `Smtp`, `Otp` sections (see below). |

### Frontend (`frontend/`)
| File | Change |
|---|---|
| `src/components/Captcha.jsx` | **New.** Renders the Google reCAPTCHA checkbox widget. |
| `index.html` | Added the reCAPTCHA `<script>` tag. |
| `.env`, `.env.example` | Added `VITE_RECAPTCHA_SITE_KEY`. |
| `src/context/AuthContext.jsx` | Added `sendOtp`, `verifyOtp`; `login`/`forgotPassword` now take a CAPTCHA token; `resetPassword` now takes `otp` instead of `token`. |
| `src/pages/auth/Register.jsx` | Two-step form: (1) details + CAPTCHA → "Send verification code", (2) enter the 6-digit code → "Create account". |
| `src/pages/auth/Login.jsx` | Added the CAPTCHA widget. |
| `src/pages/auth/ForgotPassword.jsx` | Rewritten as a 3-step flow: email + CAPTCHA → OTP → new password (all inline, no more email links). |
| `src/pages/auth/ResetPassword.jsx` | Old magic-link page is now just a redirect to `/forgot-password` (kept so old bookmarked links don't 404). |

## 2. New API endpoints

```
POST /api/auth/send-otp
  { "email": "...", "purpose": "Register" | "ResetPassword", "captchaToken": "..." }
  -> 200 { "success": true, "message": "..." }
  -> 400 { "message": "This email address does not exist." }   <-- the requirement you asked for
  -> 503 { "message": "We couldn't verify your email address right now..." }

POST /api/auth/verify-otp
  { "email": "...", "otp": "123456", "purpose": "Register" | "ResetPassword" }
  -> 200 { "success": true, "message": "Email verified." }

POST /api/auth/register        now also requires: "otp": "123456"
POST /api/auth/login           now also requires: "captchaToken": "..."
POST /api/auth/forgot-password now also requires: "captchaToken": "..."
POST /api/auth/reset-password  now uses "otp" instead of "token"
```

## 3. Required configuration (`backend/appsettings.json`)

Nothing works until you fill these in — they're intentionally left blank
(you don't want real secrets checked into source control):

### a) Real email verification — `EmailVerification:ApiKey`
1. Go to https://www.abstractapi.com/api/email-verification-validation-api
2. Sign up (free tier: 100 checks/month) and copy your API key.
3. Paste it into `EmailVerification:ApiKey`.

> This is the piece that actually rejects `randomxyz123456@gmail.com` /
> `fakeemail@test.com` — it does an MX + mailbox-existence check on
> AbstractAPI's side (never a raw SMTP handshake from your own server,
> which most providers block).

### b) CAPTCHA — `Captcha:SecretKey` (+ frontend `VITE_RECAPTCHA_SITE_KEY`)
1. Go to https://www.google.com/recaptcha/admin/create
2. Choose **reCAPTCHA v2 → "I'm not a robot" Checkbox**.
3. Add domains: `localhost` (for dev) + your production domain.
4. Copy the **Site key** → `frontend/.env` as `VITE_RECAPTCHA_SITE_KEY`.
5. Copy the **Secret key** → `backend/appsettings.json` as `Captcha:SecretKey`.

### c) SMTP (to actually send the OTP emails) — `Smtp:*`
Easiest option — Gmail:
1. Turn on 2-Step Verification on the Gmail account you'll send from.
2. Create an **App Password**: https://myaccount.google.com/apppasswords
3. Fill in:
   ```json
   "Smtp": {
     "Host": "smtp.gmail.com",
     "Port": "587",
     "EnableSsl": true,
     "Username": "youraddress@gmail.com",
     "Password": "<16-char app password>",
     "FromEmail": "youraddress@gmail.com",
     "FromName": "AAYAM"
   }
   ```
For local testing without a real inbox, use https://mailtrap.io instead (free sandbox SMTP that catches emails without delivering them).

### d) OTP behavior — `Otp:*` (optional, sensible defaults already set)
`Length` (6), `ExpiryMinutes` (5), `MaxAttempts` (5).

## 4. Database migration

The app auto-applies pending EF Core migrations on startup
(`db.Database.Migrate()` in `Program.cs`), so once your MySQL connection
string in `appsettings.json` is correct, just run the API and the new
`OtpVerifications` table will be created automatically. No manual `dotnet ef`
command needed — but if you want to double check it first:

```bash
cd backend
dotnet ef migrations list
```

## 5. How to test end-to-end

1. Fill in all the config from step 3 above.
2. `cd backend && dotnet run`
3. `cd frontend && npm install && npm run dev`
4. Go to `/register`, fill the form, complete the CAPTCHA, click **Send
   verification code**.
   - Try a fake email like `asdfgh@nothing123.com` first — you should get
     *"This email address does not exist."* and no email is sent.
   - Then use a real email you control — you should receive a 6-digit code.
5. Enter the code, click **Create account** — the account is only created
   once that code is validated.
6. Test **Forgot password** the same way (`/forgot-password`): email + CAPTCHA
   → code → new password, all without ever leaving the page.

## 6. Notes / design decisions

- **OTPs are never stored in plaintext** — only a SHA-256 hash, so a DB leak
  can't be replayed.
- **Email verification failures never crash the flow** — if AbstractAPI is
  unreachable, the user gets a clear 503 "try again shortly" instead of a
  silent bypass or a hard crash (fails closed, not open).
- **Forgot-password still never reveals whether an account exists** — the
  response message is identical whether or not the email is registered;
  internally the OTP is just silently not sent when there's no account.
- **CAPTCHA is server-side verified** on every sensitive endpoint (`login`,
  `send-otp`, `forgot-password`) via Google's `siteverify` API — not just
  checked in the frontend, which would be trivially bypassable.
