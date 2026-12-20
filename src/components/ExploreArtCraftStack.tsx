"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface Props {
  content?: any;
}

/**
 * ExploreArtCraftStack
 * Stacking file folder tabbed cards animation directly matching the reference screenshot.
 * As the user scrolls up or down, the folders stack and unstack over each other like physical folders.
 * Values are dynamically controllable from the Owner Portal.
 */
export default function ExploreArtCraftStack({ content }: Props) {
  const [activeTab, setActiveTab] = useState<number>(1);
  const folder1Ref = useRef<HTMLDivElement>(null);
  const folder2Ref = useRef<HTMLDivElement>(null);

  const scrollToFolder = (folderNum: number) => {
    setActiveTab(folderNum);
    const targetRef = folderNum === 1 ? folder1Ref : folder2Ref;
    if (targetRef.current) {
      targetRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Dynamic values from owner portal
  const p1Title = content?.p1Title || "Commission Custom Art";
  const p1Subtitle =
    content?.p1Subtitle ||
    "Work one-on-one with professional charcoal and oil portrait artists. Share your favorite photos to create personalized portraits for anniversaries, family milestones, and meaningful gifts.";
  const p1DateStamp = content?.p1DateStamp || "CUSTOM ORDERS • MADE TO ORDER";
  const p1PriceTag = content?.p1PriceTag || "Starting at ₹1,800";
  const p1ImageUrl =
    content?.p1ImageUrl ||
    "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1000&q=80";
  const p1CtaText = content?.p1CtaText || "COMMISSION AN ARTIST";
  const p1CtaLink = content?.p1CtaLink || "/commissions/portrait-artists";

  const p2Title = content?.p2Title || "Shop Original Artwork";
  const p2Subtitle =
    content?.p2Subtitle ||
    "Explore original artwork and handcrafted pieces made by certified artisans across India. Each piece is signed, verified for authenticity, and ready for secure doorstep delivery.";
  const p2DateStamp = content?.p2DateStamp || "ORIGINAL ART • READY TO SHIP";
  const p2Badge = content?.p2Badge || "Verified Authentic";
  const p2ImageUrl =
    content?.p2ImageUrl ||
    "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1000&q=80";
  const p2CtaText = content?.p2CtaText || "EXPLORE GALLERY SHOP";
  const p2CtaLink = content?.p2CtaLink || "/shop";

  return (
    <section 
      id="explore-pathways" 
      className="relative w-full bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled border-b border-[#E8E1D4] dark:border-[#262420] py-16 sm:py-24 px-3 sm:px-6 lg:px-12 transition-colors"
      style={{ overflow: "visible" }}
    >
      <div className="max-w-[1400px] mx-auto text-center">
        
        {/* Section Header */}
        <div className="mb-10 sm:mb-14 text-center">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="tag-mustard">DUAL EXPERIENCE</span>
            <span className="tag-sky">TWO PATHWAYS</span>
          </div>
          <h2 className="font-block-display text-2xl sm:text-3xl lg:text-4xl font-black text-[#121110] dark:text-[#FAF8F5] tracking-wider uppercase">
            Explore Art &amp; Craft
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-[#4A463E] dark:text-[#D1C9BD] max-w-xl mx-auto mt-2 leading-relaxed font-sans">
            Choose how you wish to collect art: commission a custom portrait crafted from your photograph, or purchase certified original gallery creations ready to ship.
          </p>

          {/* Quick Tab Selector for Direct Navigation */}
          <div className="inline-flex items-center gap-2 mt-5 p-1 bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-full shadow-2xs">
            <button
              type="button"
              onClick={() => scrollToFolder(1)}
              className={`px-4 py-1.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 1
                  ? "bg-[#F4C430] text-[#121110] shadow-xs"
                  : "text-[#6F6A60] hover:text-[#121110] dark:text-[#A8A196]"
              }`}
            >
              ✦ Pathway 01 (Commissions)
            </button>
            <button
              type="button"
              onClick={() => scrollToFolder(2)}
              className={`px-4 py-1.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 2
                  ? "bg-[#FB7185] text-white shadow-xs"
                  : "text-[#6F6A60] hover:text-[#121110] dark:text-[#A8A196]"
              }`}
            >
              ✦ Pathway 02 (Ready Gallery)
            </button>
          </div>
        </div>

        {/* =========================================================================
            STACKING FILE FOLDER SCROLL CONTAINER
            Folder 1 sticks at top-20/top-24; Folder 2 scrolls up and stacks at top-28/top-36!
            ========================================================================= */}
        <div className="relative min-h-[140vh] sm:min-h-[160vh] pb-32 text-left">
          
          {/* ───────────────────────────────────────────────────────────────────────
              FOLDER 1: PATHWAY 01 — MUSTARD YELLOW FOLDER (Bespoke Commissions)
              Sticky pinned at top-20 / top-24
          ──────────────────────────────────────────────────────────────────────── */}
          <div 
            ref={folder1Ref}
            className="sticky top-20 sm:top-24 z-10 w-full transition-all duration-300 transform"
          >
            {/* Folder Tab Row (Beveled File Folder Tabs) */}
            <div className="flex items-end relative z-10 -mb-[2px] pl-2 sm:pl-6">
              
              {/* Inactive Decorative Tab 01 (Blue - folded behind) */}
              <div className="hidden sm:inline-flex items-center gap-1.5 text-[#3B82F6] relative">
                <svg className="h-9 sm:h-11 w-36 sm:w-44 block" viewBox="0 0 180 44" fill="none">
                  <path d="M 0 44 L 20 6 Q 24 0 30 0 L 150 0 Q 156 0 160 6 L 180 44 Z" fill="currentColor" />
                  <path d="M 0 44 L 20 6 Q 24 0 30 0 L 150 0 Q 156 0 160 6 L 180 44" stroke="#121110" strokeWidth="2" fill="none" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] sm:text-xs font-black text-white uppercase tracking-wider -mt-1 select-none">
                  ✦ ATELIER 01
                </span>
              </div>

              {/* Inactive Decorative Tab 02 (Black - folded behind) */}
              <div className="hidden md:inline-flex items-center gap-1.5 text-[#141312] relative -ml-4">
                <svg className="h-9 sm:h-11 w-36 sm:w-44 block" viewBox="0 0 180 44" fill="none">
                  <path d="M 0 44 L 20 6 Q 24 0 30 0 L 150 0 Q 156 0 160 6 L 180 44 Z" fill="currentColor" />
                  <path d="M 0 44 L 20 6 Q 24 0 30 0 L 150 0 Q 156 0 160 6 L 180 44" stroke="#121110" strokeWidth="2" fill="none" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] sm:text-xs font-black text-[#FACC15] uppercase tracking-wider -mt-1 select-none">
                  ✦ ARCHIVE 02
                </span>
              </div>

              {/* Active Tab 03: Mustard Yellow Tab (Pathway 01) */}
              <div className="inline-flex items-center gap-1.5 text-[#F4C430] dark:text-[#CA8A04] relative -ml-1 sm:-ml-4 z-20">
                <svg className="h-10 sm:h-12 w-48 sm:w-60 block" viewBox="0 0 240 44" fill="none">
                  <path d="M 0 44 L 25 6 Q 29 0 36 0 L 204 0 Q 211 0 215 6 L 240 44 Z" fill="currentColor" />
                  <path d="M 0 44 L 25 6 Q 29 0 36 0 L 204 0 Q 211 0 215 6 L 240 44" stroke="#121110" strokeWidth="2.5" fill="none" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-xs sm:text-sm font-black text-[#121110] uppercase tracking-wider -mt-1 select-none">
                  ✦ PATHWAY 01
                </span>
              </div>

            </div>

            {/* Folder 1 Main Card Body (Mustard Yellow Cardstock) */}
            <div className="relative w-full bg-[#F4C430] dark:bg-[#CA8A04] border-2 sm:border-3 border-[#121110] rounded-2xl rounded-tl-none p-6 sm:p-10 lg:p-12 shadow-2xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                
                {/* Left Text & Direct Actions */}
                <div className="lg:col-span-6 space-y-4 sm:space-y-5 text-left">
                  
                  {/* Date Stamp */}
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#121110]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#121110]" />
                    <span>{p1DateStamp}</span>
                  </div>

                  {/* Headline */}
                  <h3 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-black text-[#121110] tracking-tight leading-[0.95]">
                    {p1Title}
                  </h3>

                  {/* Subtitle */}
                  <p className="text-xs sm:text-base text-[#121110]/90 font-sans leading-relaxed max-w-lg">
                    {p1Subtitle}
                  </p>

                  {/* Feature Badges */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-2.5 py-1 bg-black/10 border border-black/20 rounded font-mono text-[11px] font-bold text-[#121110]">
                      {p1PriceTag}
                    </span>
                    <span className="px-2.5 py-1 bg-black/10 border border-black/20 rounded font-mono text-[11px] font-bold text-[#121110]">
                      5–10 Days Handcrafted
                    </span>
                    <span className="px-2.5 py-1 bg-black/10 border border-black/20 rounded font-mono text-[11px] font-bold text-[#121110]">
                      Free Preview Revisions
                    </span>
                  </div>

                  {/* Reference Style Action Link (VIEW PROJECT ↗) */}
                  <div className="pt-3 sm:pt-4">
                    <Link
                      href={p1CtaLink}
                      className="group inline-flex items-center gap-2 font-mono text-xs sm:text-sm font-black uppercase tracking-widest text-[#121110] border-b-2 border-[#121110] pb-1 hover:opacity-75 transition-opacity"
                    >
                      <span>{p1CtaText}</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>

                </div>

                {/* Right Artwork Showcase with 4 Corner Washi Tape Strips */}
                <div className="lg:col-span-6 flex justify-center">
                  <div className="relative w-full max-w-lg">
                    
                    {/* Corner Washi Tape 1: Top-Left */}
                    <div 
                      className="absolute -top-3 -left-3 w-12 sm:w-16 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform -rotate-30 z-20 pointer-events-none rounded-xs"
                      aria-hidden="true" 
                    />
                    {/* Corner Washi Tape 2: Top-Right */}
                    <div 
                      className="absolute -top-3 -right-3 w-12 sm:w-16 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform rotate-30 z-20 pointer-events-none rounded-xs"
                      aria-hidden="true" 
                    />
                    {/* Corner Washi Tape 3: Bottom-Left */}
                    <div 
                      className="absolute -bottom-3 -left-3 w-12 sm:w-16 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform rotate-30 z-20 pointer-events-none rounded-xs"
                      aria-hidden="true" 
                    />
                    {/* Corner Washi Tape 4: Bottom-Right */}
                    <div 
                      className="absolute -bottom-3 -right-3 w-12 sm:w-16 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform -rotate-30 z-20 pointer-events-none rounded-xs"
                      aria-hidden="true" 
                    />

                    {/* Framed Artwork Display */}
                    <div className="aspect-16/10 rounded-lg overflow-hidden border-2 border-[#121110] bg-white shadow-xl">
                      <img
                        src={p1ImageUrl}
                        alt={p1Title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                      />
                    </div>

                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* ───────────────────────────────────────────────────────────────────────
              FOLDER 2: PATHWAY 02 — VIBRANT CORAL / PINK FOLDER (Ready Shop)
              Sticky pinned at top-28 / top-36, sliding over Folder 1 as you scroll!
          ──────────────────────────────────────────────────────────────────────── */}
          <div 
            ref={folder2Ref}
            className="sticky top-28 sm:top-36 z-20 w-full mt-32 sm:mt-44 transition-all duration-300 transform shadow-[0_-16px_36px_rgba(0,0,0,0.25)]"
          >
            {/* Folder Tab Row: Tab positioned center-right like PROJECT 04 in screenshot */}
            <div className="flex items-end justify-center sm:justify-end relative z-10 -mb-[2px] sm:pr-16">
              
              {/* Active Tab 04: Vibrant Coral / Rose Pink Tab (Pathway 02) */}
              <div className="inline-flex items-center gap-1.5 text-[#FB7185] dark:text-[#E11D48] relative z-20">
                <svg className="h-10 sm:h-12 w-48 sm:w-60 block" viewBox="0 0 240 44" fill="none">
                  <path d="M 0 44 L 25 6 Q 29 0 36 0 L 204 0 Q 211 0 215 6 L 240 44 Z" fill="currentColor" />
                  <path d="M 0 44 L 25 6 Q 29 0 36 0 L 204 0 Q 211 0 215 6 L 240 44" stroke="#121110" strokeWidth="2.5" fill="none" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-xs sm:text-sm font-black text-white uppercase tracking-wider -mt-1 select-none">
                  ✦ PATHWAY 02
                </span>
              </div>

            </div>

            {/* Folder 2 Main Card Body (Vibrant Coral / Pink Cardstock) */}
            <div className="relative w-full bg-[#FB7185] dark:bg-[#E11D48] border-2 sm:border-3 border-[#121110] rounded-2xl p-6 sm:p-10 lg:p-12 shadow-2xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                
                {/* Left Text & Direct Actions */}
                <div className="lg:col-span-6 space-y-4 sm:space-y-5 text-left">
                  
                  {/* Date Stamp */}
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-white">
                    <span className="w-2.5 h-2.5 rounded-full bg-white" />
                    <span>{p2DateStamp}</span>
                  </div>

                  {/* Headline */}
                  <h3 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-black text-[#121110] tracking-tight leading-[0.95]">
                    {p2Title}
                  </h3>

                  {/* Subtitle */}
                  <p className="text-xs sm:text-base text-[#121110]/95 font-sans leading-relaxed max-w-lg">
                    {p2Subtitle}
                  </p>

                  {/* Feature Badges */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-2.5 py-1 bg-white/20 border border-white/30 rounded font-mono text-[11px] font-bold text-white">
                      {p2Badge}
                    </span>
                    <span className="px-2.5 py-1 bg-white/20 border border-white/30 rounded font-mono text-[11px] font-bold text-white">
                      Archival Wooden Crating
                    </span>
                    <span className="px-2.5 py-1 bg-white/20 border border-white/30 rounded font-mono text-[11px] font-bold text-white">
                      Pan-India Insured Transit
                    </span>
                  </div>

                  {/* Reference Style Action Link (VIEW PROJECT ↗) */}
                  <div className="pt-3 sm:pt-4">
                    <Link
                      href={p2CtaLink}
                      className="group inline-flex items-center gap-2 font-mono text-xs sm:text-sm font-black uppercase tracking-widest text-[#121110] border-b-2 border-[#121110] pb-1 hover:opacity-75 transition-opacity"
                    >
                      <span>{p2CtaText}</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>

                </div>

                {/* Right Artwork Showcase with 4 Corner Washi Tape Strips (Curated Multi-Piece Gallery) */}
                <div className="lg:col-span-6 flex justify-center">
                  <div className="relative w-full max-w-lg">
                    
                    {/* Corner Washi Tape 1: Top-Left */}
                    <div 
                      className="absolute -top-3 -left-3 w-12 sm:w-16 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform -rotate-30 z-20 pointer-events-none rounded-xs"
                      aria-hidden="true" 
                    />
                    {/* Corner Washi Tape 2: Top-Right */}
                    <div 
                      className="absolute -top-3 -right-3 w-12 sm:w-16 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform rotate-30 z-20 pointer-events-none rounded-xs"
                      aria-hidden="true" 
                    />
                    {/* Corner Washi Tape 3: Bottom-Left */}
                    <div 
                      className="absolute -bottom-3 -left-3 w-12 sm:w-16 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform rotate-30 z-20 pointer-events-none rounded-xs"
                      aria-hidden="true" 
                    />
                    {/* Corner Washi Tape 4: Bottom-Right */}
                    <div 
                      className="absolute -bottom-3 -right-3 w-12 sm:w-16 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform -rotate-30 z-20 pointer-events-none rounded-xs"
                      aria-hidden="true" 
                    />

                    {/* Curated Grid Display */}
                    <div className="rounded-lg overflow-hidden border-2 border-[#121110] bg-[#FAF8F5] p-2.5 sm:p-3 shadow-xl">
                      <div className="grid grid-cols-2 gap-2 sm:gap-3">
                        <div className="relative aspect-4/3 rounded overflow-hidden border border-[#121110]/20 bg-white">
                          <img
                            src={p2ImageUrl}
                            alt="Botanical Perforations Paper Relief"
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          <span className="absolute bottom-1 left-1 bg-black/75 text-white text-[9px] font-mono px-1.5 py-0.5 rounded">
                            Paper Relief
                          </span>
                        </div>
                        <div className="relative aspect-4/3 rounded overflow-hidden border border-[#121110]/20 bg-white">
                          <img
                            src="https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=600&q=80"
                            alt="Pebble Stone Heritage Miniature"
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          <span className="absolute bottom-1 left-1 bg-black/75 text-white text-[9px] font-mono px-1.5 py-0.5 rounded">
                            Pebble Art
                          </span>
                        </div>
                        <div className="col-span-2 relative aspect-16/9 rounded overflow-hidden border border-[#121110]/20 bg-white">
                          <img
                            src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80"
                            alt="Textured Hand-Ground Pigment Canvas"
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 flex items-center justify-between text-white">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                              Signed Original Canvas
                            </span>
                            <span className="text-[10px] font-mono text-[#FACC15]">
                              Dispatch within 48h
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
