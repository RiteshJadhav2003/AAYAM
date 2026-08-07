import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, ShieldCheck, ArrowRight, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../../components/AuthShell";
import Captcha from "../../components/Captcha";

import Field from "../../api/Field";

function friendlyError(err, fallback) {
  if (!err.response) {
    return "Can't reach the server. Make sure your .NET API is running and VITE_API_URL in .env points to it.";
  }
  return err.response?.data?.message || fallback;
}

// Three steps: 1) enter email + CAPTCHA -> request OTP
//              2) enter the 6-digit code
//              3) choose a new password
export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState(null);
  const captchaRef = useRef(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { forgotPassword, verifyOtp, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (!captchaToken) {
      setError("Please complete the CAPTCHA.");
      return;
    }
    setSubmitting(true);
    try {
      const data = await forgotPassword(email, captchaToken);
      setInfo(data?.message || "If an account exists for that email, a verification code has been sent.");
      setStep(2);
    } catch (err) {
      captchaRef.current?.reset();
      setError(friendlyError(err, "Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (otp.trim().length !== 6) {
      setError("Enter the 6-digit code we emailed you.");
      return;
    }
    setSubmitting(true);
    try {
      await verifyOtp(email, otp.trim(), "ResetPassword");
      setStep(3);
    } catch (err) {
      setError(friendlyError(err, "That code is invalid or has expired."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword({ email, otp: otp.trim(), newPassword });
      navigate("/login?reset=1");
    } catch (err) {
      setError(friendlyError(err, "Couldn't reset your password. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const subtitleByStep = {
    1: "Enter your account email and we'll send you a verification code.",
    2: `Enter the 6-digit code we sent to ${email}.`,
    3: "Choose a new password for your account.",
  };

  return (
    <AuthShell
      eyebrow="Reset password"
      title="Forgot your password?"
      subtitle={subtitleByStep[step]}
    >
      {info && step !== 1 && (
        <p className="text-sm text-white/60 bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3.5 leading-relaxed mb-4">
          {info}
        </p>
      )}

      {step === 1 && (
        <form onSubmit={handleRequestOtp} className="space-y-3.5">
          <Field
            icon={Mail}
            type="email"
            required
            placeholder="you@college.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />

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
            {submitting ? <Loader2 size={16} className="animate-spin" /> : (
              <>Send verification code <ArrowRight size={15} /></>
            )}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleVerifyOtp} className="space-y-3.5">
          <Field
            icon={ShieldCheck}
            inputMode="numeric"
            maxLength={6}
            required
            placeholder="6-digit code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            autoComplete="one-time-code"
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
            {submitting ? <Loader2 size={16} className="animate-spin" /> : (
              <>Verify code <ArrowRight size={15} /></>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setStep(1);
              setOtp("");
              setError("");
            }}
            className="w-full text-center text-xs text-white/40 hover:text-white/60 transition-colors"
          >
            Wrong email? Go back
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={handleResetPassword} className="space-y-3.5">
          <Field
            icon={Lock}
            type="password"
            required
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
          />
          <Field
            icon={Lock}
            type="password"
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
            {submitting ? <Loader2 size={16} className="animate-spin" /> : (
              <>Reset password <ArrowRight size={15} /></>
            )}
          </button>
        </form>
      )}

      <Link
        to="/login"
        className="flex items-center justify-center gap-2 w-full text-sm font-medium text-white/60 hover:text-white border border-white/10 rounded-xl py-3 transition-all mt-4"
      >
        <ArrowLeft size={15} /> Back to sign in
      </Link>
    </AuthShell>
  );
}
