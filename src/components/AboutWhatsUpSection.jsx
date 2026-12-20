"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { MessageCircle, ArrowRight, Sparkles, Send } from "lucide-react";
import { subscribeLiveSync } from "@/lib/liveSync";

/**
 * AboutWhatsUpSection
 * Direct visual recreation of the tactile notebook-styled "ABOUT" portfolio reference:
 *  - Background: Ruled notebook paper (bg-paper-ruled)
 *  - Header: Giant 8-bit blocky pixel headline "ABOUT"
 *  - Left Sticky Navigation: 3 vibrant pill buttons that stay pinned as you scroll:
 *      1. [o MAIN BIO] (Yellow #FACC15)
 *      2. [◆ STORY] (Pink #FB7185)
 *      3. [+ WORK] (Blue #3B82F6)
 *  - Section 1 (MAIN BIO): Yellow hand-drawn outline box, yellow "MAIN BIO" washi tape stamp,
 *                          cursive lead statement, detailed paragraphs, and a tilted Polaroid
 *                          with washi tapes, year EST. 2024 / 2026, and curved arrow pointing to curator pill.
 *  - Section 2 (STORY): Pink hand-drawn outline box, pink "STORY" washi tape stamp,
 *                       3 colored sticky notes (Periwinkle, Butter Yellow, Mint Green) with corner tape,
 *                       handwritten script annotations, arrows, and pink STORY pill badge.
 *  - Section 3 (WORK): Blue hand-drawn outline box, blue "WORK" washi tape stamp,
 *                      timeline rows with solid blue squares and blue date badges.
 *  - Section 4: Retro pixel smiling avatar box with corner ticks, electric blue face,
 *               teal cheek dots, white smile, followed by giant pixel "LET'S TALK" and interactive links!
 */
export default function AboutWhatsUpSection({ content, publishedArtists = [] }) {
  const [activeSection, setActiveSection] = useState("bio"); // "bio" | "story" | "work"
  const [whatsappNumber, setWhatsappNumber] = useState("+919876543210");
  const [whatsappDefaultMsg, setWhatsappDefaultMsg] = useState(
    "Hello Artiste Viva! I'd like to discuss commissioning an original artwork."
  );

  useEffect(() => {
    const loadContact = () => {
      fetch("/api/public/contact-settings", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const s = data?.settings;
          if (s?.whatsappNumber) {
            setWhatsappNumber(s.whatsappNumber);
          } else if (data?.whatsapp) {
            setWhatsappNumber(data.whatsapp);
          }
          if (s?.defaultWhatsappMessage) {
            setWhatsappDefaultMsg(s.defaultWhatsappMessage);
          }
        })
        .catch(() => null);
    };

    loadContact();
    return subscribeLiveSync(["contact_settings", "all"], loadContact);
  }, []);

  // IntersectionObserver to sync left pill buttons with scroll position
  useEffect(() => {
    const sections = [
      { id: "about-bio", name: "bio" },
      { id: "about-story", name: "story" },
      { id: "about-work", name: "work" },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sections.find((s) => s.id === entry.target.id);
            if (match) setActiveSection(match.name);
          }
        });
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      }
    );

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id, sectionName) => {
    setActiveSection(sectionName);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Curator / Artist photo resolution for Polaroid in MAIN BIO
  const polaroidImage =
    content?.polaroidImage ||
    content?.leftPolaroid?.customImageUrl?.trim() ||
    "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80";

  const curatorName = content?.curatorName || "ARTISTE VIVA";
  const polaroidYear = content?.polaroidYear || "EST. 2024";

  // Bio Text
  const bioCursive =
    content?.bioCursive ||
    content?.storyText ||
    "We are an independent fine art atelier dedicated to bringing genuine, handmade artistry into your home. ✨ Every brushstroke, pencil shade, and canvas is crafted with care by master artisans across India. 🎨";

  const bioBody1 =
    content?.bioBody1 ||
    "Artiste Viva was founded to protect and celebrate the irreplaceable beauty of handmade artistry in an age dominated by digital prints and automated filters. We believe that true art cannot be replicated by algorithms—it lives in the deliberate stroke of an oil brush, the delicate smudge of charcoal, the texture of heavy cotton paper, and the personal story shared between client and creator.";

  const bioBody2 =
    content?.bioBody2 ||
    "We work directly with vetted portraitists, traditional miniature painters, and contemporary sculptors across India. From initial consultation and reference composition to custom framing and doorstep delivery, our studio ensures complete transparency, milestone approvals, and museum-grade archival longevity for every piece.";

  // Story Notes
  const storyNote1 = {
    title: content?.storyNote1?.title || "100% Handcrafted by Real Artists",
    text:
      content?.storyNote1?.text ||
      "Before any paint touches canvas, we ensure every commission is created entirely by hand. No AI generators, no synthetic print overlays, and no shortcuts—only pure pigment, deliberate brushwork, and genuine artisan craft.",
    annotation: content?.storyNote1?.annotation || "real brushwork, no shortcuts.",
  };

  const storyNote2 = {
    title: content?.storyNote2?.title || "Archival Quality Built to Last",
    text:
      content?.storyNote2?.text ||
      "Fine art should endure for generations. We exclusively use acid-free 300gsm cotton rag papers, premium Belgian linen canvas, and non-yellowing protective varnishes so your heirloom portrait remains radiant over decades.",
    annotation: content?.storyNote2?.annotation || "museum grade & acid free!",
  };

  const storyNote3 = {
    title: content?.storyNote3?.title || "Fair Patronage & Direct Trust",
    text:
      content?.storyNote3?.text ||
      "Our artists receive fair, dignified compensation and milestone-based escrow protection. Every commission directly sustains independent Indian artists, keeping traditional fine art traditions alive and thriving.",
    annotation: content?.storyNote3?.annotation || "empowering Indian artisans.",
  };

  // Work Timeline Items
  const workItems = content?.workItems || [
    {
      role: "Custom Portrait Atelier & Private Commissions",
      company: "Artiste Viva Studio",
      period: "2024 TO PRESENT",
    },
    {
      role: "Curated Original Fine Art Gallery",
      company: "Master Artisan Showcase",
      period: "2024",
    },
    {
      role: "Artisan Empowerment & Escrow Verification",
      company: "Collector Trust Initiative",
      period: "EST. 2024",
    },
  ];

  const cleanPhone = (whatsappNumber || "").replace(/\D/g, "");
  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappDefaultMsg)}`
    : "/contact";

  return (
    <section 
      id="about" 
      className="relative w-full bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled border-b border-[#E8E1D4] dark:border-[#262420] overflow-x-hidden pt-12 sm:pt-16 pb-20 sm:pb-28 transition-colors"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12">
        
        {/* ─────────────────────────────────────────────────────────────
            1. GIANT PIXEL-BLOCK DISPLAY HEADLINE: "ABOUT"
            Matches Reference Image 1 exactly
        ────────────────────────────────────────────────────────────── */}
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="font-block-display text-5xl sm:text-7xl md:text-8xl lg:text-[92px] font-black text-[#121110] dark:text-[#FAF8F5] tracking-widest uppercase leading-none select-none">
            ABOUT
          </h2>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            2. TWO-COLUMN LAYOUT:
               LEFT: Sticky Navigation Buttons (Always visible as user scrolls)
               RIGHT: Sequential Framed Containers (Bio -> Story -> Work -> Let's Talk)
        ────────────────────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row items-start gap-6 lg:gap-12">
          
          {/* =========================================================
              LEFT NAVIGATION BUTTONS (STICKY PILLS WITH SOLID DROP SHADOW)
              Keeps distinctive colors (Yellow, Pink, Blue) at all times
              Matches all 3 reference screenshots
              ========================================================= */}
          <aside className="w-full md:w-44 lg:w-48 shrink-0 sticky top-20 md:top-28 z-30 bg-[#FAF8F5]/95 dark:bg-[#0F0F0D]/95 md:bg-transparent backdrop-blur-xs py-2 md:py-0">
            <div className="flex flex-row md:flex-col gap-2.5 sm:gap-3.5 justify-center md:justify-start">
              
              {/* Button 1: MAIN BIO (Yellow) */}
              <button
                type="button"
                onClick={() => scrollToSection("about-bio", "bio")}
                className={`group flex items-center justify-center md:justify-start gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-xl border-2 sm:border-2.5 border-[#121110] text-xs font-mono font-black uppercase tracking-wider transition-all duration-200 cursor-pointer bg-[#FACC15] text-[#121110] ${
                  activeSection === "bio"
                    ? "shadow-[1px_1px_0px_#121110] translate-x-1 translate-y-1 ring-2 ring-[#121110] dark:ring-white"
                    : "shadow-[4px_4px_0px_#121110] hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#121110]"
                }`}
                aria-label="Jump to Main Bio"
              >
                {/* Circle icon with hole matching screenshot */}
                <span className="w-2.5 h-2.5 rounded-full border-2 border-[#121110] bg-[#121110] inline-block shrink-0" />
                <span>MAIN BIO</span>
              </button>

              {/* Button 2: STORY (Pink) */}
              <button
                type="button"
                onClick={() => scrollToSection("about-story", "story")}
                className={`group flex items-center justify-center md:justify-start gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-xl border-2 sm:border-2.5 border-[#121110] text-xs font-mono font-black uppercase tracking-wider transition-all duration-200 cursor-pointer bg-[#FB7185] text-[#121110] ${
                  activeSection === "story"
                    ? "shadow-[1px_1px_0px_#121110] translate-x-1 translate-y-1 ring-2 ring-[#121110] dark:ring-white"
                    : "shadow-[4px_4px_0px_#121110] hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#121110]"
                }`}
                aria-label="Jump to Story"
              >
                {/* Diamond icon matching screenshot */}
                <span className="text-[11px] inline-block shrink-0 font-black">◆</span>
                <span>STORY</span>
              </button>

              {/* Button 3: WORK (Blue) */}
              <button
                type="button"
                onClick={() => scrollToSection("about-work", "work")}
                className={`group flex items-center justify-center md:justify-start gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-xl border-2 sm:border-2.5 border-[#121110] text-xs font-mono font-black uppercase tracking-wider transition-all duration-200 cursor-pointer bg-[#3B82F6] text-white ${
                  activeSection === "work"
                    ? "shadow-[1px_1px_0px_#121110] translate-x-1 translate-y-1 ring-2 ring-[#121110] dark:ring-white"
                    : "shadow-[4px_4px_0px_#121110] hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#121110]"
                }`}
                aria-label="Jump to Work"
              >
                {/* Plus icon matching screenshot */}
                <span className="text-sm font-bold leading-none inline-block shrink-0">+</span>
                <span>WORK</span>
              </button>

            </div>
          </aside>

          {/* =========================================================
              RIGHT CONTENT AREA (ALL 3 BOXES SEQUENTIALLY DISPLAYED)
              Matches Reference Images 1, 2, and 3
              ========================================================= */}
          <main className="flex-1 w-full min-w-0 space-y-16 sm:space-y-20 lg:space-y-24">
            
            {/* ───────────────────────────────────────────────────────
                SECTION 1: MAIN BIO (Faithfully recreating Image 1)
            ──────────────────────────────────────────────────────── */}
            <article id="about-bio" className="scroll-mt-28 relative">
              
              {/* Yellow Washi Tape Stamp Tag at Top */}
              <div className="inline-block relative mb-1.5 z-10">
                <div className="bg-[#FACC15] text-[#121110] font-mono text-xs font-black uppercase px-3.5 py-1 rounded-xs tracking-wider border border-black/20 shadow-2xs transform -rotate-1 select-none">
                  MAIN BIO
                </div>
              </div>

              {/* Hand-Drawn Yellow Outline Framing Box */}
              <div className="relative rounded-2xl sm:rounded-3xl border-2 sm:border-3 border-[#EAB308] dark:border-[#CA8A04] bg-white/70 dark:bg-[#181816]/70 backdrop-blur-xs p-6 sm:p-10 lg:p-12 shadow-sm transition-all duration-300">
                
                {/* Floating Tilted Polaroid Card (Top-Right) */}
                <div className="sm:float-right sm:ml-8 mb-6 sm:mb-4 relative z-10 w-44 sm:w-52 mx-auto sm:mx-0 transform rotate-[4deg] hover:rotate-0 transition-transform duration-300">
                  
                  {/* Corner Washi Tape 1: Light Lavender (Top-Left) */}
                  <div 
                    className="absolute -top-3 -left-3 w-12 h-5 bg-[#C7D2FE]/90 border border-black/15 shadow-2xs transform -rotate-30 z-20 pointer-events-none rounded-2xs" 
                    aria-hidden="true" 
                  />
                  {/* Corner Washi Tape 2: Pale Cream (Top-Right) */}
                  <div 
                    className="absolute -top-3 -right-3 w-12 h-5 bg-[#FEF08A]/90 border border-black/15 shadow-2xs transform rotate-25 z-20 pointer-events-none rounded-2xs" 
                    aria-hidden="true" 
                  />

                  {/* Polaroid White Cardstock */}
                  <div className="bg-white dark:bg-[#1E1D1A] p-3 pb-3 rounded-lg border-2 border-[#121110] shadow-xl">
                    <div className="aspect-square w-full rounded-xs overflow-hidden bg-[#FAF8F5] dark:bg-[#121110] border border-black/10">
                      <img 
                        src={polaroidImage} 
                        alt="Artiste Viva Curator" 
                        className="w-full h-full object-cover" 
                        loading="lazy" 
                      />
                    </div>
                    <div className="pt-2 text-center">
                      <span className="font-handwritten text-sm font-bold text-[#6F6A60] dark:text-[#A8A196] block leading-none">
                        {polaroidYear}
                      </span>
                    </div>
                  </div>

                  {/* Curved Arrow pointing to Curator / Artist Pill Label */}
                  <div className="absolute -bottom-6 right-1 sm:-right-2 flex items-center gap-1.5 z-20 select-none">
                    <svg className="w-6 h-6 text-[#121110] dark:text-[#FAF8F5] transform -rotate-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M 4 5 Q 8 20 18 18" />
                      <path d="M 13 14 L 18 18 L 14 22" />
                    </svg>
                    <span className="bg-[#FACC15] text-[#121110] font-mono text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border border-[#121110] shadow-2xs">
                      {curatorName}
                    </span>
                  </div>

                </div>

                {/* Large Cursive Lead Statement */}
                <div className="text-left">
                  <p className="font-handwritten text-xl sm:text-2xl md:text-[27px] text-[#121110] dark:text-[#FAF8F5] leading-relaxed mb-6 sm:mb-8 pr-0 sm:pr-4">
                    {bioCursive}
                  </p>

                  {/* Detailed Body Paragraphs */}
                  <div className="space-y-4 text-xs sm:text-sm text-[#4A463E] dark:text-[#D1C9BD] leading-relaxed font-sans clear-both sm:clear-none pt-2 border-t border-[#EAB308]/25">
                    <p>{bioBody1}</p>
                    {bioBody2 && <p>{bioBody2}</p>}
                  </div>
                </div>

              </div>
            </article>

            {/* ───────────────────────────────────────────────────────
                SECTION 2: STORY (Faithfully recreating Image 2)
            ──────────────────────────────────────────────────────── */}
            <article id="about-story" className="scroll-mt-28 relative">
              
              {/* Pink Washi Tape Stamp Tag at Top */}
              <div className="inline-block relative mb-1.5 z-10">
                <div className="bg-[#FB7185] text-white font-mono text-xs font-black uppercase px-3.5 py-1 rounded-xs tracking-wider border border-black/20 shadow-2xs transform rotate-1 select-none">
                  STORY
                </div>
              </div>

              {/* Hand-Drawn Pink Outline Framing Box */}
              <div className="relative rounded-2xl sm:rounded-3xl border-2 sm:border-3 border-[#FB7185] dark:border-[#F43F5E] bg-white/70 dark:bg-[#181816]/70 backdrop-blur-xs p-6 sm:p-10 lg:p-12 shadow-sm space-y-8 sm:space-y-10 transition-all duration-300 text-left">
                
                {/* Sticky Note 1: Periwinkle / Light Blue */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="relative w-full max-w-lg p-5 sm:p-6 bg-[#C7D2FE] dark:bg-[#1E3A8A] border-2 border-[#121110] rounded-xl shadow-md transform rotate-[-0.5deg]">
                    {/* Corner Washi Tape Top-Left */}
                    <div className="absolute -top-2.5 -left-2.5 w-10 h-4 bg-white/80 border border-black/15 rounded-2xs transform -rotate-30 pointer-events-none" />
                    {/* Corner Washi Tape Bottom-Right */}
                    <div className="absolute -bottom-2.5 -right-2.5 w-10 h-4 bg-[#FEF08A]/80 border border-black/15 rounded-2xs transform rotate-25 pointer-events-none" />

                    <h4 className="font-sans text-base sm:text-lg font-bold text-[#1E1B4B] dark:text-[#FAF8F5] mb-2">
                      {storyNote1.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#1E1B4B]/90 dark:text-[#E0E7FF] leading-relaxed">
                      {storyNote1.text}
                    </p>
                  </div>

                  {/* Handwritten annotation with curved arrow */}
                  <div className="flex items-center gap-2 pl-2 lg:pl-0 shrink-0">
                    <svg className="w-8 h-4 text-[#121110] dark:text-[#FAF8F5] shrink-0" viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M 2 8 C 12 12 20 4 28 8" />
                      <path d="M 22 4 L 28 8 L 22 12" />
                    </svg>
                    <span className="font-handwritten text-base sm:text-xl text-[#121110] dark:text-[#FAF8F5]">
                      {storyNote1.annotation}
                    </span>
                  </div>
                </div>

                {/* Sticky Note 2: Butter Yellow */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="relative w-full max-w-lg p-5 sm:p-6 bg-[#FEF08A] dark:bg-[#713F12] border-2 border-[#121110] rounded-xl shadow-md transform rotate-[0.5deg]">
                    {/* Corner Washi Tape Top-Left */}
                    <div className="absolute -top-2.5 -left-2.5 w-10 h-4 bg-white/80 border border-black/15 rounded-2xs transform -rotate-25 pointer-events-none" />
                    {/* Corner Washi Tape Bottom-Left */}
                    <div className="absolute -bottom-2.5 -left-2.5 w-10 h-4 bg-[#BFDBFE]/80 border border-black/15 rounded-2xs transform rotate-30 pointer-events-none" />

                    <h4 className="font-sans text-base sm:text-lg font-bold text-[#713F12] dark:text-[#FAF8F5] mb-2">
                      {storyNote2.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#713F12]/90 dark:text-[#FEF08A] leading-relaxed">
                      {storyNote2.text}
                    </p>
                  </div>

                  {/* Handwritten annotation with arrow & pink STORY pill */}
                  <div className="flex items-center gap-2 pl-2 lg:pl-0 shrink-0">
                    <svg className="w-8 h-4 text-[#121110] dark:text-[#FAF8F5] shrink-0" viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M 2 8 C 12 12 20 4 28 8" />
                      <path d="M 22 4 L 28 8 L 22 12" />
                    </svg>
                    <span className="font-handwritten text-base sm:text-xl text-[#121110] dark:text-[#FAF8F5]">
                      {storyNote2.annotation}
                    </span>
                    <div className="flex items-center gap-1 ml-1.5">
                      <svg className="w-5 h-4 text-[#121110] dark:text-[#FAF8F5]" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M 2 12 L 14 4" />
                        <path d="M 8 4 L 14 4 L 14 10" />
                      </svg>
                      <span className="bg-[#FB7185] text-white font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-[#121110] shadow-2xs">
                        STORY
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sticky Note 3: Mint Green */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="relative w-full max-w-lg p-5 sm:p-6 bg-[#BBF7D0] dark:bg-[#064E3B] border-2 border-[#121110] rounded-xl shadow-md transform rotate-[-0.5deg]">
                    {/* Corner Washi Tape Top-Left */}
                    <div className="absolute -top-2.5 -left-2.5 w-10 h-4 bg-white/80 border border-black/15 rounded-2xs transform -rotate-30 pointer-events-none" />
                    {/* Corner Washi Tape Top-Right */}
                    <div className="absolute -top-2.5 -right-2.5 w-10 h-4 bg-[#FECDD3]/80 border border-black/15 rounded-2xs transform rotate-25 pointer-events-none" />

                    <h4 className="font-sans text-base sm:text-lg font-bold text-[#14532D] dark:text-[#FAF8F5] mb-2">
                      {storyNote3.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#14532D]/90 dark:text-[#BBF7D0] leading-relaxed">
                      {storyNote3.text}
                    </p>
                  </div>

                  {/* Handwritten annotation with curved arrow */}
                  <div className="flex items-center gap-2 pl-2 lg:pl-0 shrink-0">
                    <svg className="w-8 h-4 text-[#121110] dark:text-[#FAF8F5] shrink-0" viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M 2 8 C 12 12 20 4 28 8" />
                      <path d="M 22 4 L 28 8 L 22 12" />
                    </svg>
                    <span className="font-handwritten text-base sm:text-xl text-[#121110] dark:text-[#FAF8F5]">
                      {storyNote3.annotation}
                    </span>
                  </div>
                </div>

              </div>
            </article>

            {/* ───────────────────────────────────────────────────────
                SECTION 3: WORK (Faithfully recreating Image 3)
            ──────────────────────────────────────────────────────── */}
            <article id="about-work" className="scroll-mt-28 relative">
              
              {/* Blue Washi Tape Stamp Tag at Top */}
              <div className="inline-block relative mb-1.5 z-10">
                <div className="bg-[#3B82F6] text-white font-mono text-xs font-black uppercase px-3.5 py-1 rounded-xs tracking-wider border border-black/20 shadow-2xs transform -rotate-1 select-none">
                  WORK
                </div>
              </div>

              {/* Hand-Drawn Blue Outline Framing Box */}
              <div className="relative rounded-2xl sm:rounded-3xl border-2 sm:border-3 border-[#3B82F6] dark:border-[#2563EB] bg-white/70 dark:bg-[#181816]/70 backdrop-blur-xs p-6 sm:p-10 lg:p-12 shadow-sm transition-all duration-300 text-left">
                
                {/* Timeline Rows */}
                <div className="divide-y divide-[#3B82F6]/25">
                  {workItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3.5">
                        {/* Solid Blue Square Marker matching screenshot */}
                        <div className="w-3.5 h-3.5 bg-[#3B82F6] rounded-2xs shrink-0 shadow-2xs" />
                        
                        {/* Role & Company */}
                        <div>
                          <span className="font-sans font-bold text-base sm:text-lg text-[#121110] dark:text-[#FAF8F5]">
                            {item.role}
                          </span>
                          {item.company && (
                            <span className="ml-2.5 font-sans text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196]">
                              {item.company}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Blue Monospace Pill Badge matching screenshot */}
                      <div className="self-start sm:self-auto shrink-0 pl-7 sm:pl-0">
                        <span className="inline-block bg-[#3B82F6] text-white font-mono text-xs font-black tracking-wider uppercase px-3.5 py-1 rounded-sm shadow-xs border border-[#121110]/20">
                          {item.period}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </article>

            {/* ───────────────────────────────────────────────────────
                SECTION 4: RETRO PIXEL AVATAR & "LET'S TALK"
                Faithfully recreating the bottom section of Image 3
            ──────────────────────────────────────────────────────── */}
            <section className="pt-6 sm:pt-10 flex flex-col items-center justify-center text-center">
              
              {/* Outer Retro Pixel Frame with 4 Corner Handles */}
              <div className="relative w-40 h-40 sm:w-44 sm:h-44 bg-[#141414] border-3 sm:border-4 border-[#121110] rounded-xs flex items-center justify-center p-3 shadow-[5px_5px_0px_#121110] group hover:scale-105 transition-transform duration-300">
                
                {/* 4 Corner Graphic Handles matching reference */}
                <div className="absolute -top-2 -left-2 w-3.5 h-3.5 bg-[#121110] border border-white/20" />
                <div className="absolute -top-2 -right-2 w-3.5 h-3.5 bg-[#121110] border border-white/20" />
                <div className="absolute -bottom-2 -left-2 w-3.5 h-3.5 bg-[#121110] border border-white/20" />
                <div className="absolute -bottom-2 -right-2 w-3.5 h-3.5 bg-[#121110] border border-white/20" />

                {/* Subtle Scanlines effect */}
                <div 
                  className="absolute inset-0 pointer-events-none opacity-20" 
                  style={{
                    backgroundImage: "repeating-linear-gradient(0deg, #000, #000 2px, transparent 2px, transparent 4px)"
                  }} 
                />

                {/* Vibrant Blue Circle Avatar Face */}
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#1D4ED8] flex flex-col items-center justify-center shadow-inner overflow-hidden">
                  
                  {/* Two Vertical Capsule White Eyes */}
                  <div className="flex items-center gap-5 sm:gap-6 mt-1 mb-1.5">
                    <div className="w-2.5 sm:w-3 h-6 sm:h-7 bg-white rounded-full shadow-xs" />
                    <div className="w-2.5 sm:w-3 h-6 sm:h-7 bg-white rounded-full shadow-xs" />
                  </div>

                  {/* Two Teal / Cyan Blush Cheeks & Curved White Smile */}
                  <div className="relative flex items-center justify-center w-full px-4">
                    {/* Left Cheek */}
                    <div className="w-3.5 h-3.5 rounded-full bg-[#0D9488] shrink-0" />
                    
                    {/* Curved Smile SVG */}
                    <svg className="w-12 h-6 text-white mx-1" viewBox="0 0 48 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
                      <path d="M 6 4 C 12 20 36 20 42 4" />
                    </svg>

                    {/* Right Cheek */}
                    <div className="w-3.5 h-3.5 rounded-full bg-[#0D9488] shrink-0" />
                  </div>

                </div>

              </div>

              {/* Giant Pixelated "LET'S TALK" Headline */}
              <h3 className="font-block-display text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-black text-[#121110] dark:text-[#FAF8F5] tracking-widest uppercase mt-6 sm:mt-8 mb-4 leading-none select-none">
                LET'S TALK
              </h3>

              <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196] max-w-md mx-auto mb-6 sm:mb-8 font-sans">
                Have an heirloom portrait, bespoke fine art commission, or collaboration in mind? We'd love to hear from you.
              </p>

              {/* Quick Action Badges */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <Link
                  href="/request-a-quote"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[#121110] bg-[#FACC15] text-[#121110] font-mono text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_#121110] hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#121110] transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Request a Quote</span>
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[#121110] bg-[#BBF7D0] text-[#14532D] font-mono text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_#121110] hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#121110] transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>

                <Link
                  href="/commissions/portrait-artists"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[#121110] bg-white dark:bg-[#1E1C1A] text-[#121110] dark:text-[#FAF8F5] font-mono text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_#121110] hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#121110] transition-all"
                >
                  <span>Explore Styles</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

            </section>

          </main>

        </div>

      </div>
    </section>
  );
}
