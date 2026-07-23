import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// The password-reset flow is now entirely OTP-based and lives inline in
// ForgotPassword.jsx (email -> code -> new password), so the old
// magic-link route (/reset-password?email=...&token=...) is no longer
// used. This page is kept only so old bookmarked/emailed links don't
// 404 - it just bounces people to the start of the new flow.
export default function ResetPassword() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/forgot-password", { replace: true });
  }, [navigate]);

  return null;
}
