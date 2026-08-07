import { useState, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../../components/AuthShell";
import Captcha from "../../components/Captcha";

import Field from "../../api/Field";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);
  const captchaRef = useRef(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const justRegistered = searchParams.get("registered") === "1";
  const justReset = searchParams.get("reset") === "1";

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const emailTrimmed = form.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailTrimmed || !emailRegex.test(emailTrimmed)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!form.password) {
      setError("Please enter your password.");
      return;
    }
    if (!captchaToken) {
      setError("Please complete the CAPTCHA.");
      return;
    }

    setSubmitting(true);
    try {
      await login(form.email, form.password, captchaToken);
      navigate("/dashboard");
    } catch (err) {
      captchaRef.current?.reset();
      if (!err.response) {
        setError(
          "Can't reach the server. Make sure your .NET API is running and VITE_API_URL in .env points to it."
        );
      } else if (err.response.status === 401) {
        setError(err.response?.data?.message || "Incorrect email or password.");
      } else {
        setError(err.response?.data?.message || `Sign in failed (${err.response.status}).`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your account"
      subtitle="Pick up your progress across every assessment."
    >
      {(justRegistered || justReset) && (
        <p className="text-xs text-mint bg-mint/10 border border-mint/20 px-3.5 py-2.5 rounded-lg mb-4">
          {justRegistered
            ? "Account created! Sign in with your new credentials."
            : "Password reset. Sign in with your new password."}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field
          icon={Mail}
          type="email"
          required
          placeholder="you@college.edu"
          value={form.email}
          onChange={update("email")}
          autoComplete="email"
        />

        <div className="relative">
          <Field
            icon={Lock}
            type={showPwd ? "text" : "password"}
            required
            placeholder="Password"
            value={form.password}
            onChange={update("password")}
            autoComplete="current-password"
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

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-white/40 cursor-pointer">
            <input
              type="checkbox"
              className="rounded border-white/20 bg-transparent accent-violet-500"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-violet-400 hover:text-violet-300">
            Forgot password?
          </Link>
        </div>

        <Captcha ref={captchaRef} onChange={setCaptchaToken} />

        {error && (
          <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 px-3.5 py-2.5 rounded-lg">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 text-white text-sm font-semibold py-3 rounded-xl transition-all shadow-glow disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              Sign in <ArrowRight size={15} />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-white/35 mt-7">
        New to AAYAM?{" "}
        <Link to="/register" className="text-violet-400 font-medium hover:text-violet-300">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
