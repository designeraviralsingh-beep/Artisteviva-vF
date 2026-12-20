"use client";
import { usePathname } from 'next/navigation';
import React, { useState, useEffect, useRef } from "react";
import Link from 'next/link';
import { Search, Heart, ShoppingBag, Menu, X, ArrowRight, User, LogIn, LogOut, ChevronDown, LayoutDashboard, Sparkles } from "lucide-react";

import { useStore } from '@/app/StoreProvider';
import { useAuth } from '@/context/AuthContext';
import { useCurrency, SUPPORTED_CURRENCIES } from '@/context/CurrencyContext';

export default function Header({
  activeNav,
  setActiveNav,
  wishlistCount,
  cartCount,
  onOpenSearch,
  onOpenWishlist,
  onOpenCart,
  onOpenCommission
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const pathname = usePathname();

  const { user, isLoggedIn, logout, openLoginModal } = useAuth();
  const { currency, setCurrency } = useCurrency();

  // Close user dropdown menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
      if (e.key === "Escape" && userMenuOpen) {
        setUserMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen, userMenuOpen]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;

          // Toggle glassy border/shadow depth when scrolled past top
          setIsScrolled(currentScrollY > 15);

          // Top of page: always visible
          if (currentScrollY <= 20) {
            setIsVisible(true);
          } else if (currentScrollY > lastScrollY && currentScrollY > 70) {
            // Scrolling down (page moving up) -> hide header
            if (!mobileMenuOpen) {
              setIsVisible(false);
            }
          } else if (currentScrollY < lastScrollY) {
            // Scrolling up (returning towards top) -> reveal header
            setIsVisible(true);
          }

          setLastScrollY(currentScrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY, mobileMenuOpen]);

  const navItems = [
    { label: "Custom Artists", href: "/commissions/portrait-artists" },
    { label: "Shop", href: "/shop" },
    { label: "Get Proposals", href: "/let-us-find-your-artist" },
    { label: "About", href: "/about" },
    { label: "Join as Artist", href: "/want-to-join" },
  ];

  return (
    <header 
      className={`sticky top-0 z-50 transition-all duration-300 ease-in-out transform ${
        isVisible ? "translate-y-0" : "-translate-y-full"
      } ${
        isScrolled
          ? "bg-[#FAF8F5]/92 dark:bg-[#121110]/92 backdrop-blur-xl border-b border-[#E8E1D4] dark:border-[#2D2B26] shadow-sm"
          : "bg-[#FAF8F5]/85 dark:bg-[#121110]/85 backdrop-blur-md border-b border-[#E8E1D4]/70 dark:border-[#2D2B26]/70 shadow-xs"
      }`}
    >
      <div className="relative max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-12 h-16 sm:h-20 flex items-center justify-between">
        
        {/* Left Side: Mobile Logo at Top Left / Desktop Binder Pill Tabs */}
        <div className="flex items-center gap-2 sm:gap-4 z-10">
          {/* Mobile Logo at Top Left (< lg) */}
          <Link href="/" className="lg:hidden flex items-center group py-1" aria-label="Artiste Viva Homepage">
            <img
              src="/logo.png"
              alt="Artiste Viva Logo"
              className="h-8 sm:h-11 w-auto max-w-[130px] sm:max-w-[140px] object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {/* Desktop Navigation Styled as Notebook Binder Tabs (lg+) */}
          <nav className="hidden lg:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-md text-[11px] font-mono tracking-wider uppercase transition-all duration-200 border flex items-center gap-1.5 ${
                    isActive
                      ? "tab-pill-active"
                      : "bg-[#FFFFFF]/90 dark:bg-[#1A1816]/90 text-[#121110]/80 dark:text-[#E8E1D4]/80 border-[#E8E1D4] dark:border-[#2D2B26] hover:bg-[#FEF08A] hover:text-[#121110] hover:border-[#EAB308]"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-[#121110]" : "bg-[#B99A5B]"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center: Brand Logo (Desktop Only: lg+) */}
        <div className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 z-20 pointer-events-auto">
          <Link href="/" className="flex items-center group py-1" aria-label="Artiste Viva Homepage">
            <img
              src="/logo.png"
              alt="Artiste Viva Logo"
              className="h-10 xl:h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </Link>
        </div>

        {/* Right Side: Colored Beads + Contact Pill + Icons + Mobile Menu Button */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 z-10">
          {/* Reference's 3 Colored Beads (Yellow, Coral, Mint) */}
          <div className="hidden md:flex items-center gap-1.5 mr-1" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15] border border-black/15 shadow-2xs" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185] border border-black/15 shadow-2xs" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80] border border-black/15 shadow-2xs" />
          </div>

          {/* Currency Selector (Desktop / Tablet) */}
          <div className="hidden sm:flex items-center">
            <select
              aria-label="Select Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="px-2 py-1.5 rounded-md bg-[#FAF8F5] dark:bg-[#1F1D1A] border border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] text-[11px] font-mono font-bold text-[#121110] dark:text-[#FAF8F5] focus:outline-none cursor-pointer"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>
          </div>

          {/* Login to Start (Logged Out) OR User Profile Dropdown (Logged In) */}
          {!isLoggedIn ? (
            <button
              onClick={() => openLoginModal("customer")}
              id="login-to-start-btn"
              data-testid="login-to-start-btn"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border-2 border-[#121110] text-[11px] font-mono tracking-wider uppercase font-black shadow-xs hover:scale-102 active:scale-98 transition-all cursor-pointer"
              aria-label="Login to Start"
              title="Login to Start"
            >
              <LogIn className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline font-bold">Login to Start</span>
              <span className="sm:hidden font-bold">Login</span>
            </button>
          ) : (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                id="header-user-menu-btn"
                data-testid="header-user-menu-btn"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#FAF8F5] dark:bg-[#1F1D1A] border border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] text-xs transition-colors cursor-pointer"
                title={user?.name || user?.email}
                aria-expanded={userMenuOpen}
              >
                <div className="w-5 h-5 rounded-full bg-[#B99A5B] text-[#FAF8F5] font-bold text-[10px] flex items-center justify-center">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="hidden md:inline max-w-[80px] truncate text-[11px] font-medium font-sans text-[#121110] dark:text-[#FAF8F5]">
                  {user?.name?.split(" ")[0] || "Collector"}
                </span>
                <ChevronDown className="w-3 h-3 text-[#706E6B]" />
              </button>
              {userMenuOpen && (
                <div 
                  id="header-user-dropdown"
                  data-testid="header-user-dropdown"
                  className="absolute right-0 mt-2 w-56 rounded-lg bg-[#FAF8F5] dark:bg-[#1A1816] border border-[#E8E1D4] dark:border-[#2D2B26] shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                >
                  <div className="px-3 py-2 border-b border-[#E8E1D4] dark:border-[#2D2B26] mb-1">
                    <p className="text-xs font-semibold text-[#121110] dark:text-[#FAF8F5] truncate">{user?.name || "Collector"}</p>
                    <p className="text-[10px] font-mono text-[#706E6B] truncate">{user?.email}</p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-mono uppercase bg-[#B99A5B]/15 text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
                      {user?.role || "Collector"}
                    </span>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs rounded-md text-[#121110] dark:text-[#FAF8F5] hover:bg-[#B99A5B]/10 hover:text-[#8C6D2B] transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>My Dashboard & Orders</span>
                  </Link>
                  <Link
                    href="/dashboard?tab=requested_projects"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs rounded-md text-[#121110] dark:text-[#FAF8F5] hover:bg-[#B99A5B]/10 hover:text-[#8C6D2B] transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Requested Projects</span>
                  </Link>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Search Icon */}
          <button
            onClick={onOpenSearch}
            className="p-1.5 sm:p-2 text-[#121110]/80 dark:text-[#E8E1D4]/80 hover:text-[#B99A5B] transition-colors relative cursor-pointer"
            aria-label="Search"
          >
            <Search className="w-4.5 h-4.5 stroke-[1.5]" />
          </button>

          {/* Wishlist Icon */}
          <button
            onClick={onOpenWishlist}
            className="p-1.5 sm:p-2 text-[#121110]/80 dark:text-[#E8E1D4]/80 hover:text-[#B99A5B] transition-colors relative cursor-pointer"
            aria-label="Wishlist"
          >
            <Heart className="w-4.5 h-4.5 stroke-[1.5]" />
            {wishlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 bg-[#FACC15] text-[#121110] text-[9px] sm:text-[10px] font-bold w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full flex items-center justify-center border border-black/20">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Shopping Bag Icon */}
          <button
            onClick={onOpenCart}
            className="p-1.5 sm:p-2 text-[#121110]/80 dark:text-[#E8E1D4]/80 hover:text-[#B99A5B] transition-colors relative cursor-pointer"
            aria-label="Shopping bag"
          >
            <ShoppingBag className="w-4.5 h-4.5 stroke-[1.5]" />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 bg-[#FACC15] text-[#121110] text-[9px] sm:text-[10px] font-bold w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full flex items-center justify-center border border-black/20">
                {cartCount}
              </span>
            )}
          </button>

          {/* Touch-Friendly Menu Button at Top Right (< lg) */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setMobileMenuOpen(!mobileMenuOpen);
              }
            }}
            className="lg:hidden min-w-[44px] min-h-[44px] p-2.5 rounded-lg border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FAF8F5] dark:bg-[#1A1816] text-[#121110] dark:text-[#FAF8F5] hover:border-[#B99A5B] focus:outline-none focus:ring-2 focus:ring-[#B99A5B] active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-2xs ml-1"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#8C6D2B] dark:text-[#D8B772]" />
            ) : (
              <Menu className="w-5 h-5 text-[#121110] dark:text-[#FAF8F5]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu & Overlay */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 top-16 sm:top-20 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div 
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            className="relative z-50 lg:hidden bg-[#FAF8F5]/98 dark:bg-[#181816]/98 backdrop-blur-xl border-b border-[#E8E1D4] dark:border-[#2D2B26] px-5 py-6 space-y-5 shadow-2xl animate-in slide-in-from-top-2 duration-200"
          >
            {/* Mobile Login Button (when logged out) */}
            {!isLoggedIn && (
              <div className="p-3.5 rounded-lg border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FFFFFF] dark:bg-[#1A1816] shadow-xs">
                <button
                  id="mobile-login-to-start-btn"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openLoginModal("customer");
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] font-mono font-bold text-xs uppercase tracking-wider shadow-xs transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login to Start</span>
                </button>
              </div>
            )}

            {/* Mobile User Card (Only when logged in) */}
            {isLoggedIn && (
              <div className="p-3.5 rounded-lg border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FFFFFF] dark:bg-[#1A1816] shadow-xs">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#B99A5B] text-[#FAF8F5] font-bold text-sm flex items-center justify-center shadow-xs">
                      {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#121110] dark:text-[#FAF8F5] truncate">{user?.name || "Collector"}</p>
                      <p className="text-xs font-mono text-[#706E6B] truncate">{user?.email}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#B99A5B]/15 text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
                      {user?.role || "Collector"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-md bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs font-medium text-[#121110] dark:text-[#FAF8F5] hover:border-[#B99A5B] transition-colors"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      <span>Dashboard</span>
                    </Link>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logout();
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-md bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-xs font-medium text-rose-600 dark:text-rose-400 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FFFFFF] dark:bg-[#1A1816]">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#6F6A60] dark:text-[#A8A196]">
                Display Currency
              </span>
              <div className="flex items-center gap-1.5">
                {SUPPORTED_CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold transition-colors cursor-pointer border ${
                      currency === c.code
                        ? "bg-[#FACC15] text-[#121110] border-[#121110]"
                        : "bg-[#FAF8F5] dark:bg-[#201E1A] text-[#121110] dark:text-[#FAF8F5] border-[#E8E1D4] dark:border-[#2D2B26]"
                    }`}
                  >
                    {c.symbol}
                  </button>
                ))}
              </div>
            </div>

            <nav className="flex flex-col space-y-1 text-left">
              {[
                { label: "Commission Portrait Artists", href: "/commissions/portrait-artists", icon: "🎨" },
                { label: "Shop Ready-to-Ship Art", href: "/shop", icon: "🛍️" },
                { label: "Get Proposals", href: "/let-us-find-your-artist", icon: "🤝" },
                { label: "About", href: "/about", icon: "📖" },
                { label: "Want to Join? Join as Artist", href: "/want-to-join", icon: "🖌️" },
                { label: "How It Works", href: "/how-it-works", icon: "✨" },
                { label: "Support & Contact", href: "/contact", icon: "✉️" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm font-serif tracking-wider flex items-center justify-between py-3 px-2 rounded-md border-b border-[#E8E1D4]/60 dark:border-[#2A2A2A]/60 active:bg-black/5 dark:active:bg-white/5 transition-colors ${
                    pathname === item.href 
                      ? "text-[#8C6D2B] dark:text-[#D8B772] font-semibold bg-[#FAF8F2] dark:bg-white/5" 
                      : "text-[#121110] dark:text-[#FAF8F2]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B99A5B]/60" />
                </Link>
              ))}
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-serif tracking-wider flex items-center justify-between py-3 px-2 rounded-md border-b border-[#E8E1D4]/60 dark:border-[#2A2A2A]/60 text-[#8C6D2B] dark:text-[#D8B772] active:bg-black/5 dark:active:bg-white/5 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-[#B99A5B]" />
                  <span>Profile / My Orders</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#B99A5B]" />
              </Link>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
