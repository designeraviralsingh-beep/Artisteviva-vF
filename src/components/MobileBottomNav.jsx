"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Palette, Sparkles, Heart, ShoppingBag } from "lucide-react";

export default function MobileBottomNav({
  wishlistCount = 0,
  cartCount = 0,
  onOpenWishlist,
  onOpenCart,
}) {
  const pathname = usePathname();

  const isHome = pathname === "/";
  const isPortraits = pathname.startsWith("/commissions/portrait-artists");
  const isShop = pathname.startsWith("/shop");

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#171717]/95 dark:bg-[#121110]/95 backdrop-blur-md border-t border-[#2A2A2A] dark:border-[#2D2B26] safe-area-bottom shadow-[0_-4px_20px_rgba(0,0,0,0.35)] transition-all"
    >
      <div className="flex items-center justify-around h-[59px] px-2 max-w-lg mx-auto">
        {/* 1. Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all active:scale-95 ${
            isHome
              ? "text-[#B99A5B] font-semibold"
              : "text-[#E8E1D4]/70 hover:text-[#FAF8F2]"
          }`}
          aria-label="Home"
        >
          <div className="relative">
            <Home className="w-5 h-5 stroke-[1.8]" />
            {isHome && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#B99A5B]" />
            )}
          </div>
          <span className="text-[10px] tracking-wider uppercase mt-1 font-medium">Home</span>
        </Link>

        {/* 2. Custom Artworks */}
        <Link
          href="/commissions/portrait-artists"
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all active:scale-95 ${
            isPortraits
              ? "text-[#B99A5B] font-semibold"
              : "text-[#E8E1D4]/70 hover:text-[#FAF8F2]"
          }`}
          aria-label="Custom Artworks"
        >
          <div className="relative">
            <Palette className="w-5 h-5 stroke-[1.8]" />
            {isPortraits && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#B99A5B]" />
            )}
          </div>
          <span className="text-[10px] tracking-wider uppercase mt-1 font-medium">Custom</span>
        </Link>

        {/* 3. Ready Shop */}
        <Link
          href="/shop"
          className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all active:scale-95 ${
            isShop
              ? "text-[#B99A5B] font-semibold"
              : "text-[#E8E1D4]/70 hover:text-[#FAF8F2]"
          }`}
          aria-label="Gallery Shop"
        >
          <div className="relative">
            <Sparkles className="w-5 h-5 stroke-[1.8]" />
            {isShop && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#B99A5B]" />
            )}
          </div>
          <span className="text-[10px] tracking-wider uppercase mt-1 font-medium">Shop</span>
        </Link>

        {/* 4. Wishlist Trigger */}
        <button
          onClick={onOpenWishlist}
          className="flex flex-col items-center justify-center flex-1 h-full py-1 text-center text-[#E8E1D4]/70 hover:text-[#B99A5B] transition-all active:scale-95 cursor-pointer"
          aria-label="Saved Wishlist"
        >
          <div className="relative">
            <Heart className="w-5 h-5 stroke-[1.8]" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#B99A5B] text-[#121110] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                {wishlistCount > 9 ? "9+" : wishlistCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-wider uppercase mt-1 font-medium">Saved</span>
        </button>

        {/* 5. Cart / Bag Trigger */}
        <button
          onClick={onOpenCart}
          className="flex flex-col items-center justify-center flex-1 h-full py-1 text-center text-[#E8E1D4]/70 hover:text-[#B99A5B] transition-all active:scale-95 cursor-pointer"
          aria-label="Shopping Bag"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#B99A5B] text-[#121110] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-wider uppercase mt-1 font-medium">Bag</span>
        </button>
      </div>
    </nav>
  );
}
