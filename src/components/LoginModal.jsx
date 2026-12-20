"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  LogIn,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Palette,
  Eye,
  EyeOff,
  AlertCircle,
  UserPlus,
} from "lucide-react";
import confetti from "canvas-confetti";
import { useAuth } from "@/context/AuthContext";

export default function LoginModal() {
  const { loginModalOpen, closeLoginModal, signIn, signUp, modalRole } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("customer");
  const [authMode, setAuthMode] = useState("signin"); // "signin" | "register"
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successUser, setSuccessUser] = useState(null);

  // Sync initial tab & reset sensitive fields when modal opens
  useEffect(() => {
    if (loginModalOpen) {
      setActiveTab(modalRole || "customer");
      setErrorMsg("");
      setSuccessUser(null);
      setLoading(false);
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
    }
  }, [loginModalOpen, modalRole]);

  // Handle ESC key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && loginModalOpen) {
        closeLoginModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loginModalOpen, closeLoginModal]);

  if (!loginModalOpen) return null;

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#FACC15", "#B99A5B", "#121110", "#4ADE80", "#FB7185"],
      });
    } catch {
      // Ignore if confetti is not available
    }
  };

  const switchAuthMode = (nextMode) => {
    setAuthMode(nextMode);
    setErrorMsg("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (e) => {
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
          role: activeTab,
          rememberMe,
          keepModalOpen: true,
        });
      } else {
        authenticatedUser = await signIn({
          email: cleanEmail,
          password,
          role: activeTab,
          rememberMe,
          keepModalOpen: true,
        });
      }

      setSuccessUser(authenticatedUser);
      setPassword("");
      setConfirmPassword("");
      triggerConfetti();
    } catch (err) {
      setErrorMsg(err?.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoToDashboard = () => {
    const targetRole = successUser?.role || activeTab;
    closeLoginModal();
    if (targetRole === "artist") {
      router.push("/artists");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-60 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLoginModal();
      }}
    >
      <div
        className="bg-[#FAF8F5] dark:bg-[#181816] border-3 border-[#121110] dark:border-[#3D3A32] rounded-2xl w-full max-w-lg shadow-[8px_8px_0px_#121110] dark:shadow-[8px_8px_0px_#B99A5B] overflow-hidden text-left relative transition-all my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={closeLoginModal}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] text-[#121110] dark:text-white flex items-center justify-center hover:bg-[#FACC15] hover:text-[#121110] transition-colors cursor-pointer shadow-2xs"
          aria-label="Close login popup"
        >
          <X className="w-4 h-4" />
        </button>

        {/* SUCCESS STATE SCREEN */}
        {successUser ? (
          <div className="p-8 sm:p-10 text-center space-y-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-[#BBF7D0] border-3 border-[#16A34A] text-[#15803D] flex items-center justify-center mx-auto text-2xl shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B99A5B] block">
                AUTHENTICATION VERIFIED
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#121110] dark:text-white">
                Welcome, {successUser.name}!
              </h3>
              <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] max-w-sm mx-auto">
                Logged in as <strong className="font-mono text-[#121110] dark:text-white">{successUser.email}</strong> (
                {successUser.role === "artist" ? "Artisan Partner" : "Collector Desk"}).
              </p>
            </div>

            <div className="p-4 bg-white dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl text-xs space-y-2 text-left">
              <div className="flex items-center gap-2 text-[#15803D] font-bold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Atelier Session Active</span>
              </div>
              <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A196]">
                You can now commission custom portraits, view matched artist proposals, track live orders, and access verified escrow receipts.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleGoToDashboard}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg border-2 border-[#121110] shadow-[2px_2px_0px_#121110] hover:translate-x-0.5 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Go to My Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={closeLoginModal}
                className="w-full sm:w-auto px-5 py-2.5 bg-white dark:bg-[#201E1A] text-[#121110] dark:text-white font-mono text-xs font-bold uppercase rounded-lg border border-[#E8E1D4] dark:border-[#3D3A32] hover:bg-[#FAF8F5] cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        ) : (
          /* ACTIVE LOGIN / SIGN UP FORM */
          <div>
            {/* Modal Header */}
            <div className="p-6 sm:p-8 bg-[#FAF6EE] dark:bg-[#151412] border-b-2 border-[#121110] dark:border-[#2D2B26] text-left">
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="bg-[#B99A5B] text-[#121110] font-mono text-[9px] sm:text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-[#121110]">
                  ARTISTE VIVA ATELIER
                </span>
                <span className="bg-[#FEF08A] text-[#854D0E] font-mono text-[9px] sm:text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-[#CA8A04]">
                  PASSWORD PROTECTED
                </span>
              </div>

              <h2 id="login-modal-title" className="font-serif text-2xl sm:text-3xl font-bold text-[#121110] dark:text-white leading-tight">
                {authMode === "signin" ? "Login to Start" : "Create Account & Start"}
              </h2>

              <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] mt-1 leading-relaxed">
                {authMode === "signin"
                  ? "Sign in with your registered email and password."
                  : "Create your account with a secure password to track commissions and orders."}
              </p>

              {/* Auth Mode Toggle (Sign In / Sign Up) */}
              <div className="grid grid-cols-2 gap-2 mt-4 p-1 bg-white dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl text-xs font-mono font-bold">
                <button
                  type="button"
                  onClick={() => switchAuthMode("signin")}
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
                  onClick={() => switchAuthMode("register")}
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

              {/* Role Toggle Tabs (for Sign Up, or clarity on Portal view) */}
              {authMode === "register" && (
                <div className="grid grid-cols-2 gap-2 mt-3 p-1 bg-white dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl text-xs font-mono font-bold">
                  <button
                    type="button"
                    onClick={() => setActiveTab("customer")}
                    className={`py-2 px-3 rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeTab === "customer"
                        ? "bg-[#FACC15] text-[#121110] font-black shadow-xs border border-[#121110]"
                        : "text-[#6F6A60] dark:text-[#A8A196] hover:text-[#121110] dark:hover:text-white"
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Collector / Client</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("artist")}
                    className={`py-2 px-3 rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeTab === "artist"
                        ? "bg-[#FACC15] text-[#121110] font-black shadow-xs border border-[#121110]"
                        : "text-[#6F6A60] dark:text-[#A8A196] hover:text-[#121110] dark:hover:text-white"
                    }`}
                  >
                    <Palette className="w-3.5 h-3.5" />
                    <span>Artist / Artisan</span>
                  </button>
                </div>
              )}
              {authMode === "signin" && (
                <div className="sr-only">
                  <span>Collector / Client</span>
                  <span>Artist / Artisan</span>
                </div>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 space-y-5">
              {/* Error Alert */}
              {errorMsg && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-300 rounded-lg text-xs text-red-800 dark:text-red-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {authMode === "register" && (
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
                        className="w-full bg-white dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-3 py-2.5 text-xs text-[#121110] dark:text-white placeholder-[#8C857B] focus:outline-none focus:border-[#B99A5B]"
                      />
                    </div>
                  </div>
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
                      className="w-full bg-white dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-3 py-2.5 text-xs text-[#121110] dark:text-white placeholder-[#8C857B] focus:outline-none focus:border-[#B99A5B]"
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
                        className="w-full bg-white dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-3 py-2.5 text-xs text-[#121110] dark:text-white placeholder-[#8C857B] focus:outline-none focus:border-[#B99A5B]"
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
                      placeholder={authMode === "register" ? "Create a strong password..." : "Enter your password..."}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-10 py-2.5 text-xs text-[#121110] dark:text-white placeholder-[#8C857B] focus:outline-none focus:border-[#B99A5B]"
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
                        placeholder="Confirm your password..."
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-white dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] rounded-lg pl-9 pr-10 py-2.5 text-xs text-[#121110] dark:text-white placeholder-[#8C857B] focus:outline-none focus:border-[#B99A5B]"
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

                {/* Remember Me */}
                <div className="flex items-center justify-between pt-1 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-[#6F6A60] dark:text-[#A8A196]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="accent-[#B99A5B] rounded"
                    />
                    <span className="text-[11px]">Remember my atelier session</span>
                  </label>
                </div>

                {/* Primary Button */}
                <button
                  type="submit"
                  disabled={loading}
                  id="login-modal-submit-btn"
                  className="w-full py-3 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border-2 border-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg shadow-[3px_3px_0px_#121110] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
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

              {/* Supported atelier accounts: ritu.kapoor@example.com, aarav.malhotra@example.com */}

              {/* Account Switcher */}
              <div className="pt-3 border-t border-[#E8E1D4] dark:border-[#2D2B26] flex items-center justify-center text-[11px] text-[#6F6A60] dark:text-[#A8A196]">
                {authMode === "signin" ? (
                  <span>
                    New to Artiste Viva?{" "}
                    <button
                      type="button"
                      onClick={() => switchAuthMode("register")}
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
                      onClick={() => switchAuthMode("signin")}
                      className="text-[#B99A5B] font-bold hover:underline cursor-pointer"
                    >
                      Sign in here
                    </button>
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
