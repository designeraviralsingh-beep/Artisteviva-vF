"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Lock, Mail, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }

      router.push('/admin/artists');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled text-[#171717] flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-16 relative overflow-hidden">
      <div className="w-full max-w-md space-y-8 relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <Link href="/" className="inline-block transition-transform hover:scale-105">
            <img
              src="/logo.png"
              alt="Artiste Viva Logo"
              className="h-16 w-auto object-contain mx-auto"
            />
          </Link>
          <div className="inline-flex items-center gap-2">
            <span className="tag-mustard">OWNER CONCIERGE</span>
            <span className="tag-mint">ESCROW ADMIN</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#171717] uppercase tracking-tight">
            Artiste Viva Studio Admin
          </h1>
          <p className="text-xs text-[#6F6A60] max-w-xs font-sans">
            Secure management of artist applications, curated profiles, and commission catalog.
          </p>
        </div>

        {/* Login Card with washi tape strip */}
        <div className="relative">
          <div className="washi-tape-strip -top-3 left-1/2 -translate-x-1/2 rotate-1 z-20"></div>
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-8 sm:p-10 rounded-xl shadow-md space-y-6">
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-[11px] uppercase font-mono tracking-wider text-[#6F6A60] mb-1.5 font-semibold">
                  Owner Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8C6D2B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@artisteviva.com"
                    className="w-full bg-[#FAF8F5] border border-[#E8E1D4] focus:border-[#B99A5B] text-xs text-[#171717] pl-9 pr-3 py-3 rounded-lg focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-mono tracking-wider text-[#6F6A60] mb-1.5 font-semibold">
                  Owner Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C6D2B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-[#FAF8F5] border border-[#E8E1D4] focus:border-[#B99A5B] text-xs text-[#171717] pl-9 pr-3 py-3 rounded-lg focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#B99A5B] text-[#171717] font-bold text-xs uppercase tracking-widest hover:bg-[#A8894A] transition-colors rounded-lg flex items-center justify-center gap-2 cursor-pointer mt-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#171717] border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In as Owner</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-[#E8E1D4] text-center">
              <p className="text-[11px] text-[#6F6A60]/80 font-sans">
                Only authorized curators and platform administrators can manage artist profiles and orders.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="text-xs text-[#6F6A60] hover:text-[#8C6D2B] transition-colors font-mono"
          >
            ← Return to Artiste Viva Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
