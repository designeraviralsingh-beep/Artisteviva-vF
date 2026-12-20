"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogIn,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
  UserPlus,
  Palette,
} from "lucide-react";
import confetti from "canvas-confetti";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { isLoggedIn, user, signIn, signUp, logout } = useAuth();
  const router = useRouter();

  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"customer" | "artist">("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const switchMode = (nextMode: "signin" | "register") => {
    setAuthMode(nextMode);
    setErrorMsg("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setErrorMsg(
        authMode === "register"
          ? "Please create a password for your account."
          : "Please enter your password."
      );
      return;
    }

    if (authMode === "register") {
      if (name.trim().length < 2) {
        setErrorMsg("Please enter your full name (at least 2 characters).");
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Password must be at least 6 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match. Please re-enter carefully.");
        return;
      }
    }

    setLoading(true);
    try {
      let authenticatedUser;
      if (authMode === "register") {
        authenticatedUser = await signUp({
          name: name.trim(),
          email: cleanEmail,
          phone: phone.trim(),
          password,
          confirmPassword,
          role,
        });
      } else {
        authenticatedUser = await signIn({
          email: cleanEmail,
          password,
          role,
        });
      }

      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      } catch {}

      if (authenticatedUser?.role === "artist") {
        router.push("/artists");
      } else {
        router.push("/dashboard");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled text-[#121110] dark:text-[#FAF8F5] py-16 px-4 sm:px-6 flex items-center justify-center text-left transition-colors">
      <div className="bg-white dark:bg-[#181816] border-3 border-[#121110] dark:border-[#3D3A32] rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-[8px_8px_0px_#121110] dark:shadow-[8px_8px_0px_#B99A5B] space-y-6">
        {/* Header */}
        <div className="space-y-1 text-center">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="bg-[#B99A5B] text-[#121110] font-mono text-[10px] font-black uppercase px-3 py-1 rounded-full border border-[#121110]">
              ATELIER ACCESS
            </span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-[#121110] dark:text-white">
            {authMode === "signin" ? "Login to Start" : "Create Account & Start"}
          </h1>
          <p className="text-xs text-[#6F6A60] dark:text-[#A8A196]">
            {authMode === "signin"
              ? "Sign in with your registered email and password to track orders & commissions."
              : "Create an account with a password to protect your commissions and orders."}
          </p>
        </div>

        {isLoggedIn && user ? (
          <div className="p-5 bg-[#FAF6EE] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#BBF7D0] border-2 border-[#16A34A] text-[#15803D] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-[#6F6A60] dark:text-[#A8A196] block">
                You are signed in as
              </span>
              <strong className="font-serif text-lg text-[#121110] dark:text-white block">
                {user.name}
              </strong>
              <span className="text-xs font-mono text-[#B99A5B]">
                {user.email}
              </span>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <Link
                href="/dashboard"
                className="w-full py-2.5 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border-2 border-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg shadow-xs flex items-center justify-center gap-1.5"
              >
                <span>Go to My Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="w-full py-2 bg-transparent text-[#6F6A60] hover:text-red-600 text-xs font-mono uppercase underline cursor-pointer"
              >
                Switch or Log out
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Sign In / Sign Up Mode Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl text-xs font-mono font-bold">
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className={`py-2 px-3 rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  authMode === "signin"
                    ? "bg-[#121110] text-white dark:bg-[#FAF8F5] dark:text-[#121110] font-black shadow-xs"
                    : "text-[#6F6A60] dark:text-[#A8A196] hover:text-[#121110] dark:hover:text-white"
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={`py-2 px-3 rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  authMode === "register"
                    ? "bg-[#121110] text-white dark:bg-[#FAF8F5] dark:text-[#121110] font-black shadow-xs"
                    : "text-[#6F6A60] dark:text-[#A8A196] hover:text-[#121110] dark:hover:text-white"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up</span>
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-xs rounded-lg border border-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              {authMode === "register" && (
                <>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl text-xs font-mono font-bold">
                    <button
                      type="button"
                      onClick={() => setRole("customer")}
                      className={`py-2 px-2 rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        role === "customer"
                          ? "bg-[#FACC15] text-[#121110] font-black border border-[#121110]"
                          : "text-[#6F6A60] dark:text-[#A8A196]"
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Collector</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("artist")}
                      className={`py-2 px-2 rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        role === "artist"
                          ? "bg-[#FACC15] text-[#121110] font-black border border-[#121110]"
                          : "text-[#6F6A60] dark:text-[#A8A196]"
                      }`}
                    >
                      <Palette className="w-3.5 h-3.5" />
                      <span>Artist</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ritu Kapoor"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-3 py-2.5 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="e.g. name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-3 py-2.5 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                  />
                </div>
              </div>

              {authMode === "register" && (
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                    Phone Number (WhatsApp)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      placeholder="e.g. +91 98112 34567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-3 py-2.5 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  {authMode === "register" ? "Create Password (min. 6 characters) *" : "Password *"}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={authMode === "register" ? 6 : 1}
                    autoComplete={authMode === "register" ? "new-password" : "current-password"}
                    placeholder={authMode === "register" ? "Create password..." : "Enter password..."}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-10 py-2.5 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C857B] hover:text-[#121110] cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authMode === "register" && (
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8C857B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="Confirm password..."
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-10 py-2.5 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C857B] hover:text-[#121110] cursor-pointer"
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border-2 border-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg shadow-[3px_3px_0px_#121110] hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {authMode === "signin" ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                <span>
                  {loading
                    ? "Verifying..."
                    : authMode === "signin"
                    ? "Login to Start"
                    : "Create Account & Start"}
                </span>
              </button>
            </form>

            <div className="pt-3 border-t border-[#E8E1D4] dark:border-[#2D2B26] text-center text-[11px] text-[#6F6A60] dark:text-[#A8A196]">
              {authMode === "signin" ? (
                <span>
                  New to Artiste Viva?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="text-[#B99A5B] font-bold hover:underline cursor-pointer"
                  >
                    Create an account
                  </button>
                </span>
              ) : (
                <span>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("signin")}
                    className="text-[#B99A5B] font-bold hover:underline cursor-pointer"
                  >
                    Sign in here
                  </button>
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
