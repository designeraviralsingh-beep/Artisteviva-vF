"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import HeroArtworkSlider from "./HeroArtworkSlider";

export default function EditorialHero({ content, publishedArtists = [] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Dynamic resolution for Floating Artist Avatars (Links to owner portal additions and updates!)
  const rawAvatars = Array.isArray(content?.floatingAvatars) && content.floatingAvatars.length > 0
    ? content.floatingAvatars
    : [
        {
          id: "avatar_left",
          position: "left-center",
          artistSlug: content?.leftArtist?.artistSlug || "ananya-sharma",
          customImageUrl: content?.leftArtist?.customImageUrl || "",
          customName: content?.leftArtist?.customName || "Ananya S.",
          customRole: content?.leftArtist?.customRole || "Master Portraitist",
          ringColor: "#F97316",
        },
        {
          id: "avatar_right",
          position: "right-center",
          artistSlug: content?.rightArtist?.artistSlug || "rohan-mehta",
          customImageUrl: content?.rightArtist?.customImageUrl || "",
          customName: content?.rightArtist?.customName || "Rohan M.",
          customRole: content?.rightArtist?.customRole || "Oil & Charcoal Realist",
          ringColor: "#F97316",
        },
      ];

  const getPositionClasses = (pos) => {
    switch (pos) {
      case "left-center":
      case "left":
        return "left-3 sm:left-6 lg:left-10 xl:left-16 top-1/2 -translate-y-1/2";
      case "right-center":
      case "right":
        return "right-3 sm:right-6 lg:right-10 xl:right-16 top-1/2 -translate-y-1/2";
      case "top-left":
        return "left-4 sm:left-10 lg:left-16 xl:left-24 top-6 sm:top-10 lg:top-14";
      case "top-right":
        return "right-4 sm:right-10 lg:right-16 xl:right-24 top-6 sm:top-10 lg:top-14";
      case "bottom-left":
        return "left-4 sm:left-10 lg:left-16 xl:left-24 bottom-6 sm:bottom-10 lg:bottom-14";
      case "bottom-right":
        return "right-4 sm:right-10 lg:right-16 xl:right-24 bottom-6 sm:bottom-10 lg:bottom-14";
      default:
        return "left-3 sm:left-6 lg:left-10 xl:left-16 top-1/2 -translate-y-1/2";
    }
  };

  // Text Elements from Owner Portal
  const badgeScript = content?.badgeScript || "curated atelier";
  const mainBrandTitle = content?.mainBrandTitle || "ARTISTE VIVA";
  const statusLine =
    content?.statusLine && !content.statusLine.includes("ACCEPTING CUSTOM")
      ? content.statusLine
      : "Handmade Art / Custom Portraits / Shop Original Art";
  const cleanHeadline = (content?.headline || "Commission custom handmade portraits and discover authentic fine art from master Indian artisans.")
    .replace(/🎨/g, "")
    .trim();

  // Stickers
  const stickerTL = content?.stickers?.tl || "100% HANDMADE";
  const stickerTR = content?.stickers?.tr || "VERIFIED ARTISTS";
  const stickerBL = content?.stickers?.bl || "CUSTOM COMMISSIONS";
  const stickerBR = content?.stickers?.br || "MUSEUM QUALITY";

  return (
    <section className="relative w-full bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled border-b border-[#E8E1D4] dark:border-[#2D2B26] overflow-x-hidden min-h-[450px] sm:min-h-[640px] lg:min-h-[720px] flex flex-col justify-center py-8 sm:py-16 lg:py-20 transition-colors duration-300">
      
      {/* ─────────────────────────────────────────────────────────────
          FLOATING CIRCULAR ARTIST PORTRAITS (Left and Right Margins)
          Directly synchronizes with artist profile photo changes in owner portal!
      ────────────────────────────────────────────────────────────── */}
      
      {/* ─────────────────────────────────────────────────────────────
          FLOATING HERO ARTIST AVATARS
          Directly synchronizes with owner portal (+ Add Floating Avatar)!
      ────────────────────────────────────────────────────────────── */}
      {rawAvatars.map((avatar, idx) => {
        const slug = avatar.artistSlug || "";
        const match = publishedArtists.find(
          (a) => a.slug === slug || a.id === slug
        );
        const avatarUrl =
          avatar.customImageUrl?.trim() ||
          match?.avatar ||
          match?.cover_image ||
          (idx % 2 === 0
            ? "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=75"
            : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=75");
        const displayName =
          avatar.customName?.trim() ||
          (match?.name ? `${match.name.split(' ')[0]} ↗` : "Artist ↗");
        const profileLink = match?.slug
          ? `/artists/${match.slug}`
          : (slug ? `/artists/${slug}` : "/commissions/portrait-artists");
        const ring = avatar.ringColor || "#F97316";
        const positionClass = getPositionClasses(avatar.position);

        return (
          <Link
            key={`${avatar.id || "avatar"}-${idx}`}
            href={profileLink}
            className={`group hidden sm:flex absolute ${positionClass} z-20 flex-col items-center transition-all duration-300 hover:z-30`}
            title={match?.name || displayName}
            aria-label={`View ${displayName} Studio`}
          >
            <div
              className="relative w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full overflow-hidden shadow-xl group-hover:scale-110 active:scale-95 transition-all duration-300 bg-white"
              style={{
                boxShadow: `0 8px 24px -4px ${ring}40`,
                border: `4px solid ${ring}`
              }}
            >
              <img
                src={avatarUrl}
                alt={match?.name || displayName}
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
            <span className="mt-2 px-2 py-0.5 bg-white/95 dark:bg-[#181816]/95 border border-[#E8E1D4] dark:border-[#2D2B26] text-[10px] font-mono font-bold text-[#121110] dark:text-[#FAF8F5] rounded shadow-2xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              {displayName}
            </span>
            {avatar.customRole && (
              <span className="text-[9px] font-mono text-[#6F6A60] dark:text-[#A8A196] opacity-0 group-hover:opacity-80 transition-opacity whitespace-nowrap">
                {avatar.customRole}
              </span>
            )}
          </Link>
        );
      })}

      {/* ─────────────────────────────────────────────────────────────
          MAIN CENTER COMPOSITION (Inspired Directly by the Reference)
      ────────────────────────────────────────────────────────────── */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 w-full text-center flex flex-col items-center">
        
        {/* 1. TOP SCRIPT: "my name is" with Double Wavy Scribble Underline */}
        <div 
          className={`flex flex-col items-center mb-1 transition-all duration-700 transform ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
          }`}
        >
          <span className="font-handwritten text-xl sm:text-2xl text-[#121110] dark:text-[#FAF8F5] select-none tracking-wide">
            {badgeScript}
          </span>
          {/* Double Scribble Wave Underline */}
          <svg
            className="w-14 sm:w-16 h-2 text-[#121110] dark:text-[#FAF8F5] mt-0.5 select-none"
            viewBox="0 0 60 8"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 2 2 Q 15 5 30 2 Q 45 0 58 2"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M 5 6 Q 20 8 35 5 Q 48 4 55 6"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* 2. THE SKETCHED ORANGE BOX: "ARTISTE VIVA" with Surrounding Stickers & Arrows */}
        <div 
          className={`relative inline-block mt-8 mb-11 sm:mt-12 sm:mb-20 transition-all duration-700 delay-100 transform ${
            mounted ? "opacity-100 scale-100" : "opacity-0 scale-95"
          }`}
        >
          
          {/* Top-Left Tilted Sticker */}
          <div className="absolute -top-10 left-0 sm:-top-9 sm:-left-6 z-20 pointer-events-auto">
            <span className="tag-mint text-[9px] sm:text-[11px] font-mono font-bold tracking-wider uppercase px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-xs rotate-[-7deg] inline-block border border-[#86EFAC]/70">
              {stickerTL}
            </span>
          </div>

          {/* Top-Right Tilted Sticker */}
          <div className="absolute -top-10 right-0 sm:-top-9 sm:-right-6 z-20 pointer-events-auto">
            <span className="tag-mustard text-[9px] sm:text-[11px] font-mono font-bold tracking-wider uppercase px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-xs rotate-[6deg] inline-block border border-[#FDE047]/70">
              {stickerTR}
            </span>
          </div>

          {/* Bottom-Left Sticker with Hand-Drawn Arrow */}
          <div className="absolute -bottom-11 left-0 sm:-bottom-12 sm:-left-12 z-20 flex items-center pointer-events-auto select-none">
            <span className="px-2 sm:px-2.5 py-1 bg-[#FEF08A] text-[#713F12] border border-[#CA8A04]/40 text-[9px] sm:text-[11px] font-handwritten font-bold rounded-xs shadow-2xs rotate-[-3deg] inline-block">
              {stickerBL}
            </span>
            <svg
              className="w-6 h-6 sm:w-8 sm:h-8 text-[#121110] dark:text-[#FAF8F5] -ml-0.5 -mt-3 transform rotate-6"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 6 26 C 12 24, 20 18, 24 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 14 8 L 24 8 L 24 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Bottom-Right Sticker with Hand-Drawn Arrow */}
          <div className="absolute -bottom-11 right-0 sm:-bottom-12 sm:-right-12 z-20 flex items-center pointer-events-auto select-none">
            <svg
              className="w-6 h-6 sm:w-8 sm:h-8 text-[#121110] dark:text-[#FAF8F5] -mr-0.5 -mt-3 transform -rotate-6"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 26 26 C 20 24, 12 18, 8 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 18 8 L 8 8 L 8 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="px-2 sm:px-2.5 py-1 bg-[#BBF7D0] text-[#14532D] border border-[#16A34A]/40 text-[9px] sm:text-[11px] font-handwritten font-bold rounded-xs shadow-2xs rotate-[2deg] inline-block">
              {stickerBR}
            </span>
          </div>

          {/* THE HAND-DRAWN SKETCHED ORANGE BOX OUTLINE */}
          <div className="relative px-5 sm:px-12 lg:px-16 py-3 sm:py-5 lg:py-6">
            <svg
              className="absolute -inset-2.5 sm:-inset-4 w-[calc(100%+20px)] sm:w-[calc(100%+32px)] h-[calc(100%+20px)] sm:h-[calc(100%+32px)] pointer-events-none select-none"
              viewBox="0 0 420 130"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 14 18 C 95 12, 310 15, 404 11 C 412 11, 408 26, 407 65 C 406 102, 410 118, 402 121 C 320 126, 110 123, 16 124 C 8 124, 11 106, 12 65 C 13 28, 8 13, 20 10"
                stroke="#F97316"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 8 24 C 115 16, 290 19, 410 14 C 406 48, 408 95, 404 116 C 305 120, 125 125, 12 119 C 15 88, 11 42, 14 18"
                stroke="#FB923C"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.65"
              />
            </svg>

            {/* Block Display Title */}
            <h2 className="font-block-display text-2xl sm:text-6xl md:text-7xl lg:text-[76px] font-black text-[#121110] dark:text-[#FAF8F5] tracking-widest leading-none select-none">
              {mainBrandTitle}
            </h2>
          </div>

        </div>

        {/* 3. MONOSPACE STATUS LINE (Moved above the cards) */}
        <div 
          className={`flex items-center justify-center gap-2 mt-2 sm:mt-3 mb-4 sm:mb-5 px-2 transition-all duration-700 delay-200 transform ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] inline-block animate-pulse" />
          <span className="font-mono text-[10px] sm:text-xs font-bold tracking-[0.22em] uppercase text-[#121110]/85 dark:text-[#FAF8F5]/85">
            {statusLine}
          </span>
        </div>

        {/* 4. HERO ARTWORK CARD (Placed Directly Below Status Line) */}
        <HeroArtworkSlider heroCard={content?.heroCard} heroCards={content?.heroCards} />

        {/* 5. MAIN HEADLINE STATEMENT */}
        <h1 
          className={`font-serif text-xl xs:text-2xl sm:text-5xl md:text-6xl lg:text-[62px] text-[#121110] dark:text-[#FAF8F5] font-black tracking-tight leading-[1.14] max-w-4xl mx-auto mt-4 sm:mt-8 transition-all duration-700 delay-300 transform ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          }`}
        >
          {cleanHeadline}
        </h1>

        {/* 6. SUPPORTING TEXT */}
        <p 
          className={`text-xs sm:text-sm md:text-base text-[#4A463E] dark:text-[#D1C9BD] max-w-xl mx-auto leading-relaxed mt-2.5 sm:mt-4 font-sans font-normal transition-all duration-700 delay-400 transform ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          }`}
        >
          Explore original handmade art, meet the artists behind it, or commission a portrait made just for you.
        </p>

      </div>

    </section>
  );
}
