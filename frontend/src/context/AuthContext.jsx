import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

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
  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("aayam_token", data.token);
      localStorage.setItem("aayam_user", JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  // POST /api/auth/register -> { token, user }
  // NOTE: intentionally does NOT store the token or set `user` - registering
  // should land the person on the login page and require them to actually
  // sign in, not silently start a session for them.
  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", payload);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  // POST /api/auth/forgot-password -> { message, devResetLink? }
  const forgotPassword = async (email) => {
    const { data } = await api.post("/auth/forgot-password", { email });
    return data;
  };

  // POST /api/auth/reset-password -> { message }
  const resetPassword = async ({ email, token, newPassword }) => {
    const { data } = await api.post("/auth/reset-password", {
      email,
      token,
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
