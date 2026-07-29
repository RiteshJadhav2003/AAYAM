import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/dotnetAxios";

const AuthContext = createContext(null);

function decodeJwt(token) {
  try {
    const payload = token.split(".")[1];
    const json = decodeURIComponent(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("aayam_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("aayam_token");
    if (token) {
      const claims = decodeJwt(token);
      if (claims?.exp && claims.exp * 1000 < Date.now()) {
        localStorage.removeItem("aayam_token");
        localStorage.removeItem("aayam_user");
        setUser(null);
      }
    }
  }, []);

  // POST /api/auth/login -> { token, user: { id, name, email, role } }
  const login = async (email, password, captchaToken) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password, captchaToken });
      localStorage.setItem("aayam_token", data.token);
      localStorage.setItem("aayam_user", JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  // POST /api/auth/send-otp -> { success, message }
  // purpose: "Register" | "ResetPassword"
  const sendOtp = async (email, purpose, captchaToken) => {
    const { data } = await api.post("/auth/send-otp", { email, purpose, captchaToken });
    return data;
  };

  // POST /api/auth/verify-otp -> { success, message }
  const verifyOtp = async (email, otp, purpose) => {
    const { data } = await api.post("/auth/verify-otp", { email, otp, purpose });
    return data;
  };

  // POST /api/auth/register -> { token, user }
  // NOTE: intentionally does NOT store the token or set `user` - registering
  // should land the person on the login page and require them to actually
  // sign in, not silently start a session for them. Requires `otp` from a
  // prior sendOtp(email, "Register") + verifyOtp(...) pair.
  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", payload);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  // POST /api/auth/forgot-password -> { message }
  const forgotPassword = async (email, captchaToken) => {
    const { data } = await api.post("/auth/forgot-password", { email, captchaToken });
    return data;
  };

  // POST /api/auth/reset-password -> { message }
  const resetPassword = async ({ email, otp, newPassword }) => {
    const { data } = await api.post("/auth/reset-password", {
      email,
      otp,
      newPassword,
    });
    return data;
  };

  const logout = () => {
    localStorage.removeItem("aayam_token");
    localStorage.removeItem("aayam_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        sendOtp,
        verifyOtp,
        forgotPassword,
        resetPassword,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
