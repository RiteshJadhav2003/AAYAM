import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../../components/AuthShell";

import Field from "../../api/Field";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const linkLooksValid = Boolean(email && token);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword({ email, token, newPassword: password });
      navigate("/login?reset=1");
    } catch (err) {
      if (!err.response) {
        setError(
          "Can't reach the server. Make sure your .NET API is running and VITE_API_URL in .env points to it."
        );
      } else {
        setError(err.response?.data?.message || "Couldn't reset your password. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Reset password"
      title="Choose a new password"
      subtitle="Pick something you haven't used before."
    >
      {!linkLooksValid ? (
        <div className="space-y-4">
          <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3.5 leading-relaxed">
            This reset link is missing or invalid. Please request a new one.
          </p>
          <Link
            to="/forgot-password"
            className="flex items-center justify-center gap-2 w-full text-sm font-semibold text-white bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 rounded-xl py-3 transition-all shadow-glow"
          >
            Request a new link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="relative">
            <Field
              icon={Lock}
              type={showPwd ? "text" : "password"}
              required
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          <Field
            icon={Lock}
            type={showPwd ? "text" : "password"}
            required
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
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
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 text-white text-sm font-semibold py-3 rounded-xl transition-all shadow-glow disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                Reset password <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      )}

      <p className="text-center text-sm text-white/35 mt-7">
        <Link to="/login" className="text-violet-400 font-medium hover:text-violet-300">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
