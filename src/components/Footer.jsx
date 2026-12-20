"use client";

import React, { useState } from "react";
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Mail, Phone, MapPin, ShieldCheck } from "lucide-react";
import { useContactSettings } from "@/hooks/useContactSettings";
import { useCurrency, SUPPORTED_CURRENCIES } from "@/context/CurrencyContext";
import ThemeToggle from "@/components/ThemeToggle";

export default function Footer() {
  const { settings } = useContactSettings();
  const { currency, setCurrency } = useCurrency();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }
    setError("");
    setSubscribed(true);
  };

  return (
    <footer id="footer" className="bg-[#121110] text-[#D1C9BD] border-t border-[#262420] pt-8 sm:pt-16 pb-20 lg:pb-12 text-left font-sans transition-colors">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 space-y-8 sm:space-y-12">

        {/* Main Footer Grid: Starts directly from "Let's Talk Art & Commissions" */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-start">
          
          {/* Column 1: Let's Talk Art & Commissions (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#FACC15] text-[#121110] flex items-center justify-center text-sm font-bold shadow-xs select-none">
                ☺
              </div>
              <h3 className="font-serif text-lg font-medium tracking-wide text-[#FAF8F5]">
                Let&apos;s Talk Art &amp; Commissions
              </h3>
            </div>
            <p className="text-xs text-[#A8A196] leading-relaxed max-w-sm">
              Connecting art collectors worldwide with verified independent Indian painters, sculptors, and traditional artisans. Certified authentic handcraft delivered safely to your door.
            </p>

            {/* Contact Information */}
            <div className="pt-2 space-y-2.5 text-xs text-[#D1C9BD]">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B99A5B] shrink-0" />
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-[#FAF8F5] transition-colors">
                  {settings.contactEmail}
                </a>
              </div>
              {settings.whatsappNumber && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#B99A5B] shrink-0" />
                  <a href={`tel:${settings.whatsappNumber.replace(/[^\d+]/g, '')}`} className="hover:text-[#FAF8F5] transition-colors">
                    {settings.whatsappNumber}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-2.5 text-[#8C857B]">
                <MapPin className="w-4 h-4 text-[#B99A5B] shrink-0" />
                <span>Pan-India Studio Network • Delhi NCR, Mumbai, Jaipur</span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-[0.16em] text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
              Quick Links
            </h4>
            <ul className="space-y-1.5 sm:space-y-2.5 text-xs">
              <li>
                <Link href="/commissions/portrait-artists" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>Custom Portrait Artists</span>
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>Shop Art &amp; Craft</span>
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 text-[#FACC15] font-semibold py-1 min-h-[34px]">
                  <span>Atelier Journal &amp; Blog</span>
                </Link>
              </li>
              <li>
                <Link href="/let-us-find-your-artist" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>Let Us Find Your Artist</span>
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>About Us</span>
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>How It Works</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Useful Links (2.5 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-[0.16em] text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
              Useful Links
            </h4>
            <ul className="space-y-1.5 sm:space-y-2.5 text-xs">
              <li>
                <Link href="/login" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 text-[#FACC15] font-semibold py-1 min-h-[34px]">
                  <span>Login to Start</span>
                </Link>
              </li>
              <li>
                <Link href="/want-to-join" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>Apply as an Artist</span>
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>Contact Us</span>
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>Account Dashboard</span>
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>T&amp;C for Customers</span>
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>Privacy Policy</span>
                </Link>
              </li>
              <li>
                <Link href="/terms#shipping" className="hover:text-[#B99A5B] transition-colors flex items-center gap-1.5 py-1 min-h-[34px]">
                  <span>Shipping Policy</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter & Provenance Protection (2.5 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-[0.16em] text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
              Collector Newsletter
            </h4>
            <p className="text-xs text-[#A8A196] leading-relaxed">
              Dispatches on new artisan collections, behind-the-easel stories, and rare handcrafted releases.
            </p>

            {subscribed ? (
              <div className="p-3.5 bg-[#1C1A18] border border-[#B99A5B]/40 rounded-lg flex items-center gap-2.5 text-xs text-[#FAF8F5]">
                <CheckCircle2 className="w-4 h-4 text-[#B99A5B] shrink-0" />
                <span>Thank you for joining our collector circle.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex items-center border border-[#33302A] focus-within:border-[#B99A5B] bg-[#1A1816] rounded-full overflow-hidden transition-colors pl-3.5 pr-1 py-1">
                  <input
                    type="email"
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent text-xs text-[#FAF8F5] placeholder-[#8C857B] focus:outline-none"
                    aria-label="Your email address"
                  />
                  <button
                    type="submit"
                    className="w-8 h-8 rounded-full bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] hover:text-[#FAF8F5] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    aria-label="Subscribe to newsletter"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {error && <p className="text-[11px] text-red-400 pl-2">{error}</p>}
              </form>
            )}

            <div className="pt-1 flex items-center gap-3 text-xs text-[#A8A196]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B99A5B]" />
              <span className="text-[11px]">Certified Escrow &amp; Secure Checkout</span>
            </div>
          </div>

        </div>

        {/* Bottom Editorial Colophon Line */}
        <div className="pt-8 border-t border-[#262420] flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-[#8C857B] gap-4">
          <p>© {new Date().getFullYear()} Artiste Viva. Handcrafted in India. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-[#8C857B]">Currency:</span>
              <select
                aria-label="Footer Currency Selector"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-[#1A1816] border border-[#33302A] hover:border-[#B99A5B] text-[#FAF8F5] text-[11px] font-mono px-2 py-1 rounded focus:outline-none cursor-pointer"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-[#33302A] hidden sm:inline">•</span>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-[#8C857B]">Theme:</span>
              <ThemeToggle variant="menu" direction="up" />
            </div>
            <span className="text-[#33302A] hidden sm:inline">•</span>
            <Link href="/admin/login" className="hover:text-[#B99A5B] transition-colors font-medium">
              Owner Portal
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
