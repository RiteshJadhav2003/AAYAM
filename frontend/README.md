# AAYAM — Auth Frontend (Register / Login / JWT)

A standalone React + Vite + Tailwind frontend implementing **Register**, **Login**,
and JWT-based authentication for the AAYAM platform, ready to plug into your
.NET Web API.

## Setup

```bash
npm install
cp .env.example .env   # then set VITE_API_URL to your .NET API base URL
npm run dev
```

Visit http://localhost:5173

## Expected backend contract (.NET side)

POST /api/auth/register
Body: { name, email, phone, password, role }
200: { token: "<jwt>", user: { id, name, email, role } }

POST /api/auth/login
Body: { email, password }
200: { token: "<jwt>", user: { id, name, email, role } }
401: { message: "Invalid credentials" }

The JWT is stored in localStorage (aayam_token) and automatically attached
as `Authorization: Bearer <token>` to every request via the Axios interceptor
in src/api/axios.js. A 401 response anywhere in the app clears the token
and redirects to /login.

## What's included

- src/pages/auth/Login.jsx — sign-in form, show/hide password, inline errors
- src/pages/auth/Register.jsx — sign-up form with role selector and a live password-strength meter
- src/context/AuthContext.jsx — login(), register(), logout(), decodes the JWT to check expiry on load
- src/components/ProtectedRoute.jsx — guards routes that need auth
- src/pages/Dashboard.jsx — minimal placeholder landing page after login, swap for your real dashboard
- src/components/OrbitMark.jsx / AuthShell.jsx — the branded split-screen visual shell shared by both auth pages

## Stack
React 19 · Vite · Tailwind CSS · React Router · Axios · lucide-react
