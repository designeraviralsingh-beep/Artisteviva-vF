"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { subscribeLiveSync } from "@/lib/liveSync";

interface Props {
  content?: any;
  publishedArtists?: any[];
}

let globalCachedContent: any = null;
let globalCachedArtists: any[] | null = null;
let isFetchingGlobalContent = false;
let isFetchingGlobalArtists = false;

/**
 * LetsTalkContactSection
 * Direct visual recreation of the "LET'S TALK / CONTACT" signature end-of-page block
 * from the creative portfolio reference, with ruled paper, chunky mustard card,
 * overlapping periwinkle sticky note, washi tape strips, and peeking smiley.
 */
export default function LetsTalkContactSection({ content: propContent, publishedArtists: propArtists }: Props) {
  const [remoteContent, setRemoteContent] = React.useState<any>(() => propContent || globalCachedContent);
  const [remoteArtists, setRemoteArtists] = React.useState<any[]>(() => 
    propArtists && propArtists.length > 0 ? propArtists : (globalCachedArtists || [])
  );

  React.useEffect(() => {
    const loadContent = (force = false) => {
      if (!propContent && (force || !globalCachedContent) && !isFetchingGlobalContent) {
        isFetchingGlobalContent = true;
        fetch('/api/public/homepage-content', { cache: 'no-store' })
          .then((res) => res.json())
          .then((data) => {
            if (data.success && data.content) {
              globalCachedContent = data.content;
              setRemoteContent(data.content);
            }
          })
          .catch(() => {})
          .finally(() => {
            isFetchingGlobalContent = false;
          });
      }
    };

    const loadArtists = (force = false) => {
      if ((!propArtists || propArtists.length === 0) && (force || !globalCachedArtists) && !isFetchingGlobalArtists) {
        isFetchingGlobalArtists = true;
        fetch('/api/public/artists', { cache: 'no-store' })
          .then((res) => res.json())
          .then((data) => {
            if (data.success && Array.isArray(data.artists)) {
              globalCachedArtists = data.artists;
              setRemoteArtists(data.artists);
            }
          })
          .catch(() => {})
          .finally(() => {
            isFetchingGlobalArtists = false;
          });
      }
    };

    loadContent(false);
    loadArtists(false);

    return subscribeLiveSync(['homepage', 'artists', 'all'], () => {
      loadContent(true);
      loadArtists(true);
    });
  }, [propContent, propArtists]);

  const content = propContent || remoteContent;
  const publishedArtists = (propArtists && propArtists.length > 0) ? propArtists : remoteArtists;

  // Configurable with fallback to exact reference values
  const headline = content?.letsTalk?.headline || "LET'S TALK";
  const subheading =
    content?.letsTalk?.subheading ||
    "Have questions about commissioning custom artwork, artist collaborations, or your order? We are here to help.";
  const cardPrompt = content?.letsTalk?.cardPrompt || "ready to create something memorable?";
  const cardTitle = content?.letsTalk?.cardTitle || "CONTACT US";
  const ctaText = content?.letsTalk?.ctaText || "SEND A MESSAGE";
  const ctaLink = content?.letsTalk?.ctaLink || "/contact";

  // Sticky Note
  const stickyAuthor = content?.letsTalk?.stickyNote?.author || "Customer Support & Atelier Care";
  const stickyText =
    content?.letsTalk?.stickyNote?.text ||
    "We guide you from photo selection to final delivery. Every custom artwork includes preview approvals before dispatch.";
  const stickyPill = content?.letsTalk?.stickyNote?.pill || "Support 7 Days";

  // Avatar: check published artists or fallback to reference photo
  const defaultAvatar =
    publishedArtists?.[0]?.avatar ||
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80";
  const stickyAvatar = content?.letsTalk?.stickyNote?.avatar || defaultAvatar;

  return (
    <section 
      id="lets-talk" 
      className="relative w-full bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled border-b border-[#E8E1D4] dark:border-[#262420] pt-10 sm:pt-16 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 transition-colors select-none overflow-hidden"
    >
      <div className="max-w-[1400px] mx-auto text-center flex flex-col items-center">
        
        {/* ─────────────────────────────────────────────────────────────
            1. TOP FULL CIRCULAR YELLOW SMILEY (Matches User Reference Image)
        ────────────────────────────────────────────────────────────── */}
        <div className="scroll-reveal mb-3 sm:mb-5 flex justify-center">
          <div 
            className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 transition-transform duration-300 hover:scale-105 hover:rotate-3 cursor-pointer drop-shadow-sm"
            aria-hidden="true"
          >
            <svg 
              viewBox="0 0 100 100" 
              className="w-full h-full"
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Outer Golden-Yellow Face Circle */}
              <circle 
                cx="50" 
                cy="50" 
                r="46" 
                fill="#F2C744" 
                stroke="#121110" 
                strokeWidth="3.5" 
              />
              
              {/* Left Eye: Vertical rounded pill */}
              <rect 
                x="34.5" 
                y="30" 
                width="7" 
                height="19" 
                rx="3.5" 
                fill="#121110" 
              />
              
              {/* Right Eye: Vertical rounded pill */}
              <rect 
                x="58.5" 
                y="30" 
                width="7" 
                height="19" 
                rx="3.5" 
                fill="#121110" 
              />
              
              {/* Left Blush Cheek Spot */}
              <circle 
                cx="26" 
                cy="54" 
                r="7.5" 
                fill="#EB8B73" 
              />
              
              {/* Right Blush Cheek Spot */}
              <circle 
                cx="74" 
                cy="54" 
                r="7.5" 
                fill="#EB8B73" 
              />
              
              {/* Smile Mouth Arc */}
              <path 
                d="M 32 57 Q 50 72 68 57" 
                stroke="#121110" 
                strokeWidth="3.5" 
                strokeLinecap="round" 
              />
            </svg>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            2. MAIN HEADLINE: "LET'S TALK"
        ────────────────────────────────────────────────────────────── */}
        <h2 className="scroll-reveal font-block-display text-3xl sm:text-6xl md:text-7xl lg:text-[76px] font-black text-[#121110] dark:text-[#FAF8F5] tracking-widest uppercase leading-none text-center">
          {headline}
        </h2>

        {/* ─────────────────────────────────────────────────────────────
            3. HANDWRITTEN SUBHEADING SCRIPT
        ────────────────────────────────────────────────────────────── */}
        <p className="scroll-reveal font-handwritten text-base sm:text-2xl md:text-[26px] text-[#121110] dark:text-[#FAF8F5] max-w-xl mx-auto text-center leading-relaxed mt-1.5 sm:mt-3 px-2">
          {subheading}
        </p>

        {/* ─────────────────────────────────────────────────────────────
            4. MAIN COMPOSITION: CHUNKY MUSTARD CARD + STICKY NOTE
        ────────────────────────────────────────────────────────────── */}
        <div className="scroll-reveal-card relative w-full max-w-3xl mt-6 sm:mt-20 mx-auto px-2 sm:px-4">
          
          {/* ─────────────────────────────────────────────────────────
              PERIWINKLE STICKY NOTE (Hidden on phones; corner-taped on tablet/desktop)
          ────────────────────────────────────────────────────────── */}
          <div 
            className="hidden sm:block sm:absolute sm:-top-16 lg:-top-12 sm:left-4 lg:-left-14 z-20 sm:w-56 lg:w-60 p-3.5 sm:p-4 bg-[#C7D2FE] dark:bg-[#1E3A8A] border-2 sm:border-3 border-[#121110] rounded-lg shadow-xl transform sm:rotate-[-4deg] text-left transition-transform hover:rotate-0 hover:scale-105 duration-300 pointer-events-auto"
          >
            {/* Corner Washi Tape 1: Cream/Yellow (Top-Left) */}
            <div 
              className="absolute -top-3 -left-3 w-10 sm:w-12 h-4 sm:h-5 bg-[#FEF08A]/90 border border-black/20 rounded-2xs transform -rotate-30 shadow-2xs pointer-events-none" 
              aria-hidden="true" 
            />
            {/* Corner Washi Tape 2: Soft Peach/Pink (Top-Right) */}
            <div 
              className="absolute -top-3 -right-3 w-10 sm:w-12 h-4 sm:h-5 bg-[#FECDD3]/90 border border-black/20 rounded-2xs transform rotate-30 shadow-2xs pointer-events-none" 
              aria-hidden="true" 
            />

            {/* Author Row */}
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-[#121110] ring-2 ring-[#F97316] bg-white shrink-0">
                <img 
                  src={stickyAvatar} 
                  alt={stickyAuthor} 
                  className="w-full h-full object-cover" 
                  loading="lazy" 
                />
              </div>
              <span className="font-sans text-xs sm:text-sm font-bold text-[#121110] dark:text-white leading-tight">
                {stickyAuthor}
              </span>
            </div>

            {/* Sticky Note Copy */}
            <p className="text-[10px] sm:text-[11px] text-[#121110]/95 dark:text-white/95 font-sans leading-snug">
              {stickyText}
            </p>

            {/* Bottom Mini Pill */}
            <div className="mt-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/90 dark:bg-black/40 border border-[#121110] rounded text-[9px] sm:text-[10px] font-mono font-bold text-[#121110] dark:text-white shadow-2xs">
                {stickyPill}
              </span>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────
              MAIN MUSTARD YELLOW CARDSTOCK (With 3D Chunky Shadow)
          ────────────────────────────────────────────────────────── */}
          <div 
            className="relative w-full bg-[#F4C430] dark:bg-[#CA8A04] border-3 sm:border-4 border-[#121110] rounded-2xl sm:rounded-3xl pt-14 sm:pt-16 pb-6 sm:pb-14 px-5 sm:px-14 lg:px-16 shadow-[6px_6px_0px_0px_#121110] sm:shadow-[12px_12px_0px_0px_#121110] text-center"
          >
            {/* Top-Right Translucent Washi Tape Strip */}
            <div 
              className="absolute -top-3.5 right-6 sm:right-12 w-14 sm:w-20 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform rotate-6 z-10 pointer-events-none rounded-xs" 
              aria-hidden="true" 
            />

            {/* Prompt Line: "let's make something together" */}
            <span className="font-handwritten text-base sm:text-3xl text-[#121110] font-bold block mb-1 sm:mb-2 select-none tracking-wide">
              {cardPrompt}
            </span>

            {/* Giant Display Word: "CONTACT" */}
            <h3 className="font-block-display text-3xl sm:text-6xl md:text-7xl lg:text-[88px] font-black text-[#121110] tracking-widest uppercase leading-none select-none my-1.5 sm:my-3">
              {cardTitle}
            </h3>

            {/* Underlined Action Link: "DROP A LINE ↗" */}
            <div className="mt-3 sm:mt-6">
              <Link
                href={ctaLink}
                className="group inline-flex items-center gap-1.5 min-h-[40px] px-2 py-1 font-mono text-xs sm:text-sm font-black uppercase tracking-widest text-[#121110] border-b-2 border-[#121110] hover:opacity-75 transition-all"
              >
                <span>{ctaText}</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
