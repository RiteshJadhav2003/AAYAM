import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../../components/AuthShell";

import Field from "../../api/Field";

function passwordScore(pwd) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
}

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const score = passwordScore(form.password);
  const strengthLabel = ["Weak", "Weak", "Okay", "Good", "Strong"][score];
  const strengthColor = ["#F43F5E", "#F43F5E", "#FBBF24", "#34E2C0", "#34E2C0"][score];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      // Everyone who signs up here is a Student - Admin accounts can only
      // be granted afterwards by an existing Admin.
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: "Student",
      });
      // Don't auto-login: send them to the login page to sign in with the
      // credentials they just created.
      navigate("/login?registered=1");
    } catch (err) {
      if (!err.response) {
        // No response at all = backend isn't running / unreachable / CORS blocked
        setError(
          "Can't reach the server. Make sure your .NET API is running and VITE_API_URL in .env points to it."
        );
      } else if (err.response.status === 409 || err.response.status === 400) {
        setError(err.response?.data?.message || "That email is already registered.");
      } else {
        setError(err.response?.data?.message || `Registration failed (${err.response.status}).`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Get started"
      title="Create your account"
      subtitle="Join AAYAM to track quizzes, code challenges & growth."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <Field
          icon={User}
          required
          placeholder="Full name"
          value={form.name}
          onChange={update("name")}
          autoComplete="name"
        />
        <Field
          icon={Mail}
          type="email"
          required
          placeholder="you@college.edu"
          value={form.email}
          onChange={update("email")}
          autoComplete="email"
        />
        <Field
          icon={Phone}
          type="tel"
          placeholder="Phone number"
          value={form.phone}
          onChange={update("phone")}
          autoComplete="tel"
        />

        <div className="relative">
          <Field
            icon={Lock}
            type={showPwd ? "text" : "password"}
            required
            placeholder="Password"
            value={form.password}
            onChange={update("password")}
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowPwd((s) => !s)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
            tabIndex={-1}
          >
            {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {form.password && (
          <div className="flex items-center gap-2 -mt-1.5 px-0.5">
            <div className="flex gap-1 flex-1">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-1 flex-1 rounded-full transition-colors"
                  style={{
                    background: i < score ? strengthColor : "rgba(255,255,255,0.08)",
                  }}
                />
              ))}
            </div>
            <span className="text-[10px] text-white/35">{strengthLabel}</span>
          </div>
        )}

        <Field
          icon={Lock}
          type={showPwd ? "text" : "password"}
          required
          placeholder="Confirm password"
          value={form.confirmPassword}
          onChange={update("confirmPassword")}
          autoComplete="new-password"
        />

        {error && (
          <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 px-3.5 py-2.5 rounded-lg">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 text-white text-sm font-semibold py-3 rounded-xl transition-all shadow-glow disabled:opacity-60 disabled:cursor-not-allowed mt-1"
        >
          {submitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              Create account <ArrowRight size={15} />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-white/35 mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-violet-400 font-medium hover:text-violet-300">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
