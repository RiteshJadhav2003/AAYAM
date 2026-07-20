import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowRight, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../../components/AuthShell";

import Field from "../../api/Field";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [devResetLink, setDevResetLink] = useState(null);
  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await forgotPassword(email);
      setSent(true);
      setDevResetLink(data?.devResetLink || null);
    } catch (err) {
      if (!err.response) {
        setError(
          "Can't reach the server. Make sure your .NET API is running and VITE_API_URL in .env points to it."
        );
      } else {
        setError(err.response?.data?.message || "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Reset password"
      title="Forgot your password?"
      subtitle="Enter your account email and we'll send you a reset link."
    >
      {sent ? (
        <div className="space-y-4">
          <p className="text-sm text-white/60 bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3.5 leading-relaxed">
            If an account exists for <span className="text-white">{email}</span>, a password
            reset link has been sent. Check your inbox (and spam folder).
          </p>

          {devResetLink && (
            <div className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3.5 leading-relaxed break-all">
              <p className="font-semibold mb-1.5 text-amber-100">
                Dev mode - no email server configured yet
              </p>
              <p className="mb-2 text-amber-200/80">
                Use this link to test the reset flow locally:
              </p>
              <a href={devResetLink} className="underline hover:text-amber-100">
                {devResetLink}
              </a>
            </div>
          )}

          <Link
            to="/login"
            className="flex items-center justify-center gap-2 w-full text-sm font-medium text-white/60 hover:text-white border border-white/10 rounded-xl py-3 transition-all"
          >
            <ArrowLeft size={15} /> Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <Field
            icon={Mail}
            type="email"
            required
            placeholder="you@college.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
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
                Send reset link <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      )}

      <p className="text-center text-sm text-white/35 mt-7">
        Remembered it?{" "}
        <Link to="/login" className="text-violet-400 font-medium hover:text-violet-300">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
