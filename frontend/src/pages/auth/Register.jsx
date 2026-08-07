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
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../../components/AuthShell";
import Captcha from "../../components/Captcha";

import Field from "../../api/Field";

function passwordScore(pwd) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
}

function friendlyError(err, fallback) {
  if (!err.response) {
    return "Can't reach the server. Make sure your .NET API is running and VITE_API_URL in .env points to it.";
  }
  return err.response?.data?.message || fallback;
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
  const [captchaToken, setCaptchaToken] = useState(null);

  // Two-step email verification (real mailbox check happens server-side
  // the moment we call sendOtp - a fake/undeliverable email never gets
  // this far).
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [otpInfo, setOtpInfo] = useState("");

  const { register, sendOtp } = useAuth();
  const navigate = useNavigate();

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const score = passwordScore(form.password);
  const strengthLabel = ["Weak", "Weak", "Okay", "Good", "Strong"][score];
  const strengthColor = ["#F43F5E", "#F43F5E", "#FBBF24", "#34E2C0", "#34E2C0"][score];

  const validateBaseForm = () => {
<<<<<<< HEAD
    if (!form.name.trim() || form.name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim() || !emailRegex.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (form.phone.trim() && form.phone.trim().replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return false;
    }
    if (!form.password || form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return false;
    }
=======
>>>>>>> master
    if (form.password !== form.confirmPassword) {
      setError("Passwords don't match.");
      return false;
    }
<<<<<<< HEAD
=======
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return false;
    }
>>>>>>> master
    if (!captchaToken) {
      setError("Please complete the CAPTCHA.");
      return false;
    }
    return true;
  };

  // Step 1: send an OTP. The backend verifies the email is a real,
  // deliverable mailbox (not just a valid-looking string) before it ever
  // generates or sends a code.
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setOtpInfo("");
    if (!validateBaseForm()) return;

    setSendingOtp(true);
    try {
      const data = await sendOtp(form.email, "Register", captchaToken);
      setOtpStep(true);
      setOtpInfo(data?.message || "A verification code has been sent to your email.");
    } catch (err) {
      setError(friendlyError(err, "Couldn't send a verification code. Please try again."));
    } finally {
      setSendingOtp(false);
    }
  };

  // Step 2: create the account. The OTP is re-validated (and consumed)
  // server-side inside /api/auth/register itself.
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (otp.trim().length !== 6) {
      setError("Enter the 6-digit code we emailed you.");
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
        otp: otp.trim(),
        role: "Student",
      });
      // Don't auto-login: send them to the login page to sign in with the
      // credentials they just created.
      navigate("/login?registered=1");
    } catch (err) {
      setError(friendlyError(err, `Registration failed (${err.response?.status}).`));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Get started"
      title="Create your account"
      subtitle={
        otpStep
          ? `Enter the 6-digit code we sent to ${form.email}.`
          : "Join AAYAM to track quizzes, code challenges & growth."
      }
    >
      {!otpStep ? (
        <form onSubmit={handleSendOtp} className="space-y-3.5">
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

          <Captcha onChange={setCaptchaToken} />

          {error && (
            <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 px-3.5 py-2.5 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={sendingOtp}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-violet-700 hover:from-violet-400 hover:to-violet-600 text-white text-sm font-semibold py-3 rounded-xl transition-all shadow-glow disabled:opacity-60 disabled:cursor-not-allowed mt-1"
          >
            {sendingOtp ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                Send verification code <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-3.5">
          {otpInfo && (
            <p className="text-xs text-mint bg-mint/10 border border-mint/20 px-3.5 py-2.5 rounded-lg flex items-center gap-2">
              <ShieldCheck size={14} className="shrink-0" /> {otpInfo}
            </p>
          )}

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

          <button
            type="button"
            onClick={() => {
              setOtpStep(false);
              setOtp("");
              setError("");
            }}
            className="w-full text-center text-xs text-white/40 hover:text-white/60 transition-colors"
          >
            Wrong email? Go back
          </button>
        </form>
      )}

      <p className="text-center text-sm text-white/35 mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-violet-400 font-medium hover:text-violet-300">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
