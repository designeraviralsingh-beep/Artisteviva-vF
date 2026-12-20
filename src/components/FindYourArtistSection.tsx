"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles, CheckCircle2, Users, FileText, Palette } from "lucide-react";

/**
 * FindYourArtistSection
 * Dedicated Homepage section promoting "Let Us Find Your Artist".
 * Matches the tactile scrapbook design and layout of the "Let's Talk" section
 * (ruled paper, chunky mustard card, washi tapes, retro block headline).
 */
export default function FindYourArtistSection() {
  const steps = [
    {
      step: "01",
      title: "Share Your Requirements",
      description: "Tell us about the artwork you want, including style, size, references, and your budget.",
      tag: "STEP 1",
      color: "bg-[#FEF08A] text-[#713F12] border-[#CA8A04]",
    },
    {
      step: "02",
      title: "We Find Suitable Artists",
      description: "Artiste Viva reviews your project and reaches out to vetted artists skilled in your medium.",
      tag: "STEP 2",
      color: "bg-[#C7D2FE] text-[#312E81] border-[#4338CA]",
    },
    {
      step: "03",
      title: "Receive Artist Proposals",
      description: "Artists submit transparent bids with exact quoted prices and turnaround delivery times.",
      tag: "STEP 3",
      color: "bg-[#BBF7D0] text-[#064E3B] border-[#16A34A]",
    },
    {
      step: "04",
      title: "Choose Your Artist",
      description: "Compare portfolios, pricing, and timelines side-by-side to commission your ideal artist.",
      tag: "STEP 4",
      color: "bg-[#FECDD3] text-[#881337] border-[#E11D48]",
    },
  ];

  return (
    <section 
      id="find-your-artist" 
      className="relative w-full bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled border-b border-[#E8E1D4] dark:border-[#262420] pt-14 sm:pt-20 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 transition-colors select-none overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto text-center flex flex-col items-center">
        
        {/* Top Tag Pill */}
        <div className="scroll-reveal inline-flex items-center gap-2 mb-3">
          <span className="bg-[#B99A5B] text-[#121110] font-mono text-[11px] font-black uppercase px-3 py-1 rounded-full border border-[#121110] shadow-2xs">
            CONCIERGE ARTIST MATCHING
          </span>
          <span className="bg-[#FEF08A] text-[#854D0E] font-mono text-[11px] font-black uppercase px-3 py-1 rounded-full border border-[#CA8A04] shadow-2xs">
            MIN. ₹5,000 • A2 SIZE+
          </span>
        </div>

        {/* Top Palette & Sparkles Graphic */}
        <div className="scroll-reveal mb-3 sm:mb-4 flex justify-center">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-[#121110] rounded-2xl flex items-center justify-center p-3 shadow-[4px_4px_0px_#B99A5B] transform -rotate-3 hover:rotate-0 transition-transform">
            <Palette className="w-8 h-8 sm:w-10 sm:h-10 text-[#FACC15]" />
            <div className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#3B82F6] flex items-center justify-center border-2 border-[#121110]">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
        </div>

        {/* Main Headline (Pixel Block Display) */}
        <h2 className="scroll-reveal font-block-display text-2xl sm:text-6xl md:text-7xl lg:text-[76px] font-black text-[#121110] dark:text-[#FAF8F5] tracking-widest uppercase leading-none text-center">
          LET US FIND YOUR ARTIST
        </h2>

        {/* Handwritten Subheading */}
        <p className="scroll-reveal font-handwritten text-base sm:text-2xl md:text-[28px] text-[#B99A5B] max-w-xl mx-auto text-center leading-relaxed mt-1.5 sm:mt-3 px-2">
          Can&apos;t decide which artist to choose?
        </p>

        {/* Editorial Subtitle */}
        <p className="scroll-reveal text-xs sm:text-sm text-[#4A463E] dark:text-[#D1C9BD] max-w-2xl mx-auto mt-2 sm:mt-3 font-sans leading-relaxed">
          Tell us what you have in mind. We&apos;ll connect your project with suitable artists, collect their proposals, and share them with you so you can compare and choose the right artist.
        </p>

        {/* 4-Step How It Works Grid (Tactile Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 w-full max-w-5xl mt-6 sm:mt-12 text-left">
          {steps.map((item, idx) => (
            <div
              key={idx}
              className="relative bg-white/80 dark:bg-[#181816]/80 border-2 border-[#121110] rounded-xl p-4 sm:p-5 shadow-[4px_4px_0px_#121110] hover:-translate-y-1 transition-transform group"
            >
              {/* Corner Washi Tape */}
              <div 
                className="absolute -top-2.5 right-4 w-10 h-4 bg-white/90 dark:bg-white/70 border border-black/20 rounded-2xs transform rotate-3 shadow-2xs pointer-events-none" 
                aria-hidden="true" 
              />

              <div className="flex items-center justify-between mb-3">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${item.color}`}>
                  {item.tag}
                </span>
                <span className="font-mono text-sm font-black text-[#6F6A60] dark:text-[#8C857B]">
                  {item.step}
                </span>
              </div>

              <h4 className="font-serif text-base font-bold text-[#121110] dark:text-[#FAF8F5] mb-1.5 leading-snug">
                {item.title}
              </h4>
              <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Main Chunky Cardstock CTA Block (Matching Let's Talk) */}
        <div className="scroll-reveal-card relative w-full max-w-3xl mt-8 sm:mt-16 mx-auto px-2 sm:px-4">
          
          {/* Periwinkle Floating Sticky Note (hidden on phones, corner-taped on tablet/desktop) */}
          <div 
            className="hidden sm:block sm:absolute sm:-top-14 sm:left-4 lg:-left-12 z-20 sm:w-56 p-3.5 sm:p-4 bg-[#C7D2FE] dark:bg-[#1E3A8A] border-2 sm:border-3 border-[#121110] rounded-lg shadow-xl transform sm:rotate-[-4deg] text-left transition-transform hover:rotate-0 hover:scale-105 duration-300 pointer-events-auto"
          >
            {/* Top Washi Tape */}
            <div 
              className="absolute -top-3 -left-3 w-10 h-4 bg-[#FEF08A]/90 border border-black/20 rounded-2xs transform -rotate-30 shadow-2xs pointer-events-none" 
              aria-hidden="true" 
            />

            <div className="flex items-center gap-1.5 mb-1 text-[11px] font-mono font-bold text-[#1E1B4B] dark:text-white uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#3730A3] dark:text-[#93C5FD]" />
              <span>Zero Obligation</span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-[#121110]/95 dark:text-white/95 font-sans leading-snug">
              Compare proposals freely. You only commit once you accept an artist&apos;s quotation.
            </p>
            <div className="mt-2">
              <span className="inline-flex items-center px-2 py-0.5 bg-white/90 dark:bg-black/40 border border-[#121110] rounded text-[9px] font-mono font-bold text-[#121110] dark:text-white shadow-2xs">
                Free Quotation Review
              </span>
            </div>
          </div>

          {/* Chunky Cardstock */}
          <div 
            className="relative w-full bg-[#F4C430] dark:bg-[#CA8A04] border-3 sm:border-4 border-[#121110] rounded-2xl sm:rounded-3xl pt-7 sm:pt-16 pb-6 sm:pb-12 px-5 sm:px-14 shadow-[8px_8px_0px_0px_#121110] sm:shadow-[12px_12px_0px_0px_#121110] text-center"
          >
            {/* Top-Right Washi Tape */}
            <div 
              className="absolute -top-3.5 right-6 sm:right-12 w-14 sm:w-20 h-5 sm:h-6 bg-white/90 border border-black/20 shadow-2xs transform rotate-6 z-10 pointer-events-none rounded-xs" 
              aria-hidden="true" 
            />

            <span className="font-handwritten text-base sm:text-2xl text-[#121110] font-bold block mb-1 select-none tracking-wide">
              ready to find the perfect artist for your vision?
            </span>

            <h3 className="font-block-display text-2xl sm:text-5xl md:text-6xl font-black text-[#121110] tracking-widest uppercase leading-none select-none my-1.5 sm:my-3">
              GET ARTIST PROPOSALS
            </h3>

            <p className="text-xs sm:text-sm text-[#121110]/85 font-sans max-w-lg mx-auto mb-4 sm:mb-5 leading-relaxed">
              Submit your subject, size, and budget. Our curators will present personalized proposals from vetted Indian artists.
            </p>

            <div>
              <Link
                href="/let-us-find-your-artist"
                className="group inline-flex items-center gap-2 px-5 sm:px-8 py-3 min-h-[42px] rounded-xl border-3 border-[#121110] bg-white text-[#121110] font-mono text-xs sm:text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_#121110] hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#121110] active:translate-y-0.5 transition-all"
              >
                <span>Submit Project Request</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
