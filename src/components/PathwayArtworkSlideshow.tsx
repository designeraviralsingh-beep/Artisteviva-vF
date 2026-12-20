"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, Play, Pause, Sparkles } from "lucide-react";

export interface PathwayArtworkSlideshowProps {
  images: string[];
  altPrefix: string;
  title: string;
  theme?: "dark" | "yellow" | "red";
}

const PORTRAIT_FALLBACK_SPECIMENS = [
  "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80",
];

const SHOP_FALLBACK_SPECIMENS = [
  "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1578925518470-4def7a0f08bb?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=600&q=80",
];

export default function PathwayArtworkSlideshow({
  images,
  altPrefix,
  title,
  theme = "dark",
}: PathwayArtworkSlideshowProps) {
  const isDark = theme === "dark";
  const isRed = theme === "red";
  const isDarkSurface = isDark || isRed;
  const fallbackList = altPrefix.toLowerCase().includes("portrait")
    ? PORTRAIT_FALLBACK_SPECIMENS
    : SHOP_FALLBACK_SPECIMENS;

  // Build a distinct, verified list with at least 8 unique specimens
  const uniqueImages = Array.from(new Set((images || []).filter(Boolean)));
  const baseList = uniqueImages.length >= 6
    ? uniqueImages.slice(0, 8)
    : Array.from(new Set([...uniqueImages, ...fallbackList])).slice(0, 8);

  // Duplicate for infinite wrapping
  const duplicatedList = [...baseList, ...baseList];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const getStepSize = useCallback(() => {
    if (trackRef.current && trackRef.current.children.length > 0) {
      const firstChild = trackRef.current.children[0] as HTMLElement;
      return firstChild.offsetWidth + 12; // card width + gap
    }
    return 156;
  }, []);

  const handleNext = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (!containerRef.current) return;
    const step = getStepSize();
    const halfWidth = baseList.length * step;

    if (containerRef.current.scrollLeft >= halfWidth - step) {
      containerRef.current.scrollLeft -= halfWidth;
    }
    containerRef.current.scrollBy({ left: step, behavior: "smooth" });
  }, [baseList.length, getStepSize]);

  const handlePrev = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (!containerRef.current) return;
    const step = getStepSize();
    const halfWidth = baseList.length * step;

    if (containerRef.current.scrollLeft <= 0) {
      containerRef.current.scrollLeft += halfWidth;
    }
    containerRef.current.scrollBy({ left: -step, behavior: "smooth" });
  }, [baseList.length, getStepSize]);

  // Synchronize active dot indicator with live scroll position
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const step = getStepSize();
    const raw = Math.round(containerRef.current.scrollLeft / step);
    const normalized = (raw % baseList.length + baseList.length) % baseList.length;
    setCurrentIndex(normalized);
  }, [baseList.length, getStepSize]);

  // Handle dot click navigation
  const handleDotClick = (idx: number) => {
    if (!containerRef.current) return;
    const step = getStepSize();
    containerRef.current.scrollTo({
      left: idx * step,
      behavior: "smooth",
    });
    setCurrentIndex(idx);
  };

  // Moving Slide Show auto-slide interval (advances every 2.6 seconds)
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      handleNext();
    }, 2600);

    return () => clearInterval(timer);
  }, [isPaused, handleNext]);

  return (
    <div
      role="region"
      aria-label={`${title} moving slide show`}
      className="relative w-full select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Slideshow Header: Title, Live Status Indicator, Slide Counter & Controls */}
      <div className="flex items-center justify-between mb-2 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`text-[10px] font-mono uppercase tracking-wider font-bold truncate ${
              isRed ? "text-[#FEE2E2]" : isDark ? "text-[#A8A196]" : "text-[#713F12]"
            }`}
          >
            {title}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full transition-colors ${
              isRed
                ? isPaused
                  ? "bg-black/30 text-[#FAF8F5] border border-white/25"
                  : "bg-black/35 text-emerald-300 border border-emerald-400/40"
                : isDark
                ? isPaused
                  ? "bg-white/10 text-[#FAF8F5] border border-white/20"
                  : "bg-emerald-950/70 text-emerald-400 border border-emerald-500/30"
                : isPaused
                ? "bg-[#713F12]/15 text-[#713F12] border border-[#713F12]/30"
                : "bg-emerald-900/15 text-emerald-800 border border-emerald-600/30 font-semibold"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isPaused ? "bg-amber-400" : "bg-emerald-500 animate-pulse"
              }`}
            />
            {isPaused ? "Paused" : "Moving Slide Show"}
          </span>
        </div>

        {/* Manual Slideshow Step Controls & Counter */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`text-[9px] font-mono tracking-widest mr-1 ${
              isRed ? "text-[#FEE2E2]" : isDark ? "text-[#A8A196]" : "text-[#713F12]/80"
            }`}
          >
            {String(currentIndex + 1).padStart(2, "0")}/{String(baseList.length).padStart(2, "0")}
          </span>

          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous artwork slide"
            className={`w-6 h-6 rounded-md flex items-center justify-center transition-all cursor-pointer ${
              isDarkSurface
                ? "bg-black/25 hover:bg-[#FACC15] hover:text-[#141312] text-[#FAF8F5] border border-white/25 active:scale-95"
                : "bg-black/10 hover:bg-[#121110] hover:text-[#FACC15] text-[#713F12] border border-[#713F12]/30 active:scale-95"
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next artwork slide"
            className={`w-6 h-6 rounded-md flex items-center justify-center transition-all cursor-pointer ${
              isDarkSurface
                ? "bg-black/25 hover:bg-[#FACC15] hover:text-[#141312] text-[#FAF8F5] border border-white/25 active:scale-95"
                : "bg-black/10 hover:bg-[#121110] hover:text-[#FACC15] text-[#713F12] border border-[#713F12]/30 active:scale-95"
            }`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Slideshow Stage */}
      <div className="relative w-full rounded-lg overflow-hidden py-1 group/stage">
        {/* Left & Right Subtle Fade Masks matching the card's background */}
        <div
          className={`pointer-events-none absolute left-0 top-0 bottom-0 w-6 z-10 bg-gradient-to-r ${
            isRed
              ? "from-[#B91C1C] to-transparent"
              : isDark
              ? "from-[#141312] to-transparent"
              : "from-[#F4C430] to-transparent"
          }`}
        />
        <div
          className={`pointer-events-none absolute right-0 top-0 bottom-0 w-6 z-10 bg-gradient-to-l ${
            isRed
              ? "from-[#B91C1C] to-transparent"
              : isDark
              ? "from-[#141312] to-transparent"
              : "from-[#F4C430] to-transparent"
          }`}
        />

        {/* Scrollable Slide Track */}
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto scrollbar-none scroll-smooth snap-x snap-mandatory py-1 select-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <div ref={trackRef} className="flex gap-3 shrink-0">
            {duplicatedList.map((img, idx) => {
              const specimenNum = (idx % baseList.length) + 1;
              const isLead = (idx % baseList.length) === currentIndex;
              return (
                <div
                  key={idx}
                  className={`relative w-28 sm:w-36 aspect-4/3 rounded-md overflow-hidden shrink-0 snap-start transition-all duration-300 group/slide ${
                    isDarkSurface
                      ? isLead
                        ? "border-2 border-[#FACC15] shadow-md shadow-black/50 scale-[1.02]"
                        : "border border-[#E8E1D4]/35 hover:border-[#FACC15] bg-black/30"
                      : isLead
                      ? "border-2 border-[#121110] shadow-md shadow-[#713F12]/20 scale-[1.02]"
                      : "border border-[#713F12]/35 hover:border-[#121110] bg-black/10"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${altPrefix} slide ${specimenNum}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover/slide:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.src = fallbackList[idx % fallbackList.length];
                    }}
                  />
                  {/* Subtle specimen tag */}
                  <div
                    className={`absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider backdrop-blur-xs ${
                      isDarkSurface
                        ? "bg-black/70 text-[#FAF8F5] border border-white/10"
                        : "bg-white/80 text-[#121110] border border-black/10 font-bold"
                    }`}
                  >
                    #{String(specimenNum).padStart(2, "0")}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="flex items-center justify-center gap-1.5 mt-2">
        {baseList.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleDotClick(idx)}
            aria-label={`Jump to slide ${idx + 1}`}
            className={`transition-all duration-300 rounded-full cursor-pointer ${
              idx === currentIndex
                ? isDarkSurface
                  ? "w-4 h-1.5 bg-[#FACC15]"
                  : "w-4 h-1.5 bg-[#121110]"
                : isDarkSurface
                ? "w-1.5 h-1.5 bg-white/35 hover:bg-white/65"
                : "w-1.5 h-1.5 bg-[#713F12]/30 hover:bg-[#713F12]/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
