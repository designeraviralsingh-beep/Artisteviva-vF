"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext({
  user: null,
  isLoggedIn: false,
  authLoading: true,
  loginModalOpen: false,
  modalRole: "customer",
  openLoginModal: (_role) => {},
  closeLoginModal: () => {},
  signIn: async (_credentials) => null,
  signUp: async (_details) => null,
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [modalRole, setModalRole] = useState("customer");

  const clearLegacyClientStorage = useCallback(() => {
    try {
      localStorage.removeItem("av_customer_email");
      localStorage.removeItem("av_customer_name");
      localStorage.removeItem("av_customer_role");
      localStorage.removeItem("av_customer_avatar");
      localStorage.removeItem("av_customer_phone");
      if (typeof document !== "undefined") {
        document.cookie = "av_customer_email=; path=/; max-age=0";
      }
    } catch {}
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/customer-login", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = await res.json();
      if (data.authenticated && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
        clearLegacyClientStorage();
      }
    } catch (err) {
      console.error("Failed to verify customer session:", err);
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [clearLegacyClientStorage]);

  // Verify authenticated session from server on mount
  useEffect(() => {
    refreshSession();

    const handleAuthChange = () => {
      refreshSession();
    };
    window.addEventListener("av_auth_change", handleAuthChange);

    return () => {
      window.removeEventListener("av_auth_change", handleAuthChange);
    };
  }, [refreshSession]);

  const openLoginModal = useCallback((role = "customer") => {
    setModalRole(role);
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
  }, []);

  const signIn = useCallback(async ({ email, password, role, rememberMe = true, keepModalOpen = false }) => {
    const res = await fetch("/api/auth/customer-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "signin",
        email: String(email || "").trim().toLowerCase(),
        password: String(password || ""),
        role: role === "artist" ? "artist" : "customer",
        rememberMe: Boolean(rememberMe),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success || !data.user) {
      throw new Error(data.error || "Sign in failed. Please check your credentials.");
    }

    setUser(data.user);
    if (!keepModalOpen) {
      setLoginModalOpen(false);
    }
    window.dispatchEvent(new Event("av_auth_change"));
    return data.user;
  }, []);

  const signUp = useCallback(
    async ({ name, email, phone, password, confirmPassword, role, rememberMe = true, keepModalOpen = false }) => {
      const res = await fetch("/api/auth/customer-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "signup",
          name: String(name || "").trim(),
          email: String(email || "").trim().toLowerCase(),
          phone: String(phone || "").trim(),
          password: String(password || ""),
          confirmPassword: confirmPassword !== undefined ? String(confirmPassword) : undefined,
          role: role === "artist" ? "artist" : "customer",
          rememberMe: Boolean(rememberMe),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.user) {
        throw new Error(data.error || "Could not create account. Please check your details.");
      }

      setUser(data.user);
      if (!keepModalOpen) {
        setLoginModalOpen(false);
      }
      window.dispatchEvent(new Event("av_auth_change"));
      return data.user;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/customer-logout", { method: "POST" });
    } catch {}
    clearLegacyClientStorage();
    setUser(null);
    window.dispatchEvent(new Event("av_auth_change"));
  }, [clearLegacyClientStorage]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: Boolean(user && user.email),
        authLoading,
        loginModalOpen,
        modalRole,
        openLoginModal,
        closeLoginModal,
        signIn,
        signUp,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
