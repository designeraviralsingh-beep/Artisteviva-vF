"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const VARIANT_STYLES = {
  brutalist: {
    btn: "w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-[#1A1917] border-2 border-[#121110] text-[#121110] dark:text-[#FAF8F5] hover:bg-[#FACC15] hover:text-[#121110] shadow-[2px_2px_0px_#121110] flex items-center justify-center transition-all cursor-pointer active:translate-y-0.5",
    dotActive: "w-6 h-2.5 bg-[#121110] dark:bg-[#FACC15] border border-[#121110]",
    dotIdle: "w-2.5 h-2.5 bg-white/90 dark:bg-[#2A2824] border border-[#121110]/50 hover:bg-[#ECC440]",
    counter: "text-[11px] font-mono font-bold text-[#121110] dark:text-[#FAF8F5]",
  },
  editorial: {
    btn: "w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FFFFFF] border border-[#E8E1D4] hover:border-[#B99A5B] text-[#171717] hover:text-[#B99A5B] shadow-xs flex items-center justify-center transition-all cursor-pointer",
    dotActive: "w-6 h-2 bg-[#B99A5B]",
    dotIdle: "w-2 h-2 bg-[#E8E1D4] hover:bg-[#B99A5B]/60",
    counter: "text-[11px] font-mono font-semibold text-[#6F6A60]",
  },
  dark: {
    btn: "w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-neutral-900 border border-neutral-700 hover:border-amber-400 text-neutral-200 hover:text-amber-300 shadow-xs flex items-center justify-center transition-all cursor-pointer",
    dotActive: "w-6 h-2 bg-amber-400",
    dotIdle: "w-2 h-2 bg-neutral-700 hover:bg-neutral-500",
    counter: "text-[11px] font-mono text-neutral-400",
  },
};

export default function ReviewSlideTrack({
  items = [],
  renderItem,
  slideClassName = "w-[86%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 snap-start",
  autoPlayMs = 4500,
  ariaLabel = "Customer reviews carousel",
  variant = "brutalist",
  className = "",
}) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const count = Array.isArray(items) ? items.length : 0;
  const safeActiveIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.brutalist;

  const scrollToSlide = useCallback(
    (index) => {
      const container = trackRef.current;
      if (!container || count === 0) return;

      const boundedIndex = ((index % count) + count) % count;
      const children = container.children;
      const targetEl = children[boundedIndex];
      if (!targetEl) return;

      // Scroll container horizontally without shifting vertical viewport
      const targetLeft = targetEl.offsetLeft - container.offsetLeft;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: "smooth",
      });
      setActiveIndex(boundedIndex);
    },
    [count]
  );

  const handleNext = useCallback(() => {
    const container = trackRef.current;
    if (!container || count <= 1) return;

    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    // Loop back to start if already near the end of the track
    if (container.scrollLeft >= maxScrollLeft - 12) {
      scrollToSlide(0);
    } else {
      scrollToSlide(safeActiveIndex + 1);
    }
  }, [safeActiveIndex, count, scrollToSlide]);

  const handlePrev = useCallback(() => {
    const container = trackRef.current;
    if (!container || count <= 1) return;

    if (container.scrollLeft <= 12) {
      scrollToSlide(count - 1);
    } else {
      scrollToSlide(safeActiveIndex - 1);
    }
  }, [safeActiveIndex, count, scrollToSlide]);

  // Keep activeIndex in sync when user swipes or scrolls manually
  const handleTrackScroll = useCallback(() => {
    const container = trackRef.current;
    if (!container || count <= 1) return;

    const currentLeft = container.scrollLeft + container.offsetLeft;
    let closestIndex = 0;
    let minDiff = Infinity;

    for (let i = 0; i < container.children.length; i++) {
      const child = container.children[i];
      const diff = Math.abs(child.offsetLeft - currentLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = i;
      }
    }
    setActiveIndex(closestIndex);
  }, [count]);

  // Smooth auto-slide that pauses on hover/focus/manual toggle
  useEffect(() => {
    if (count <= 1 || isHovered || !isAutoPlaying || autoPlayMs <= 0) return;

    const timer = setInterval(() => {
      handleNext();
    }, autoPlayMs);

    return () => clearInterval(timer);
  }, [count, isHovered, isAutoPlaying, autoPlayMs, handleNext]);

  if (count === 0) return null;

  return (
    <div
      className={`w-full relative ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setIsHovered(false)}
    >
      {/* Top Controls Bar */}
      {count > 1 && (
        <div className="flex items-center justify-between gap-4 mb-3 px-1">
          <div className="flex items-center gap-2">
            <span className={styles.counter}>
              {safeActiveIndex + 1} / {count}
            </span>
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border border-current/20 opacity-75 hover:opacity-100 cursor-pointer"
              aria-label={isAutoPlaying ? "Pause review slideshow" : "Play review slideshow"}
              title={isAutoPlaying ? "Pause auto-slide" : "Resume auto-slide"}
            >
              {isAutoPlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
              <span>{isAutoPlaying ? "Auto" : "Paused"}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className={styles.btn}
              aria-label="Previous review"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className={styles.btn}
              aria-label="Next review"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Horizontal Sliding Track */}
      <div
        ref={trackRef}
        onScroll={handleTrackScroll}
        className={`flex gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none pt-4 pb-4 px-1 ${
          count === 1 ? "justify-center" : ""
        }`}
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((item, idx) => (
          <div
            key={item?.id ?? idx}
            className={`${slideClassName} flex`}
          >
            {renderItem(item, idx)}
          </div>
        ))}
      </div>

      {/* Bottom Slide Dot Indicators */}
      {count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5 flex-wrap">
          {items.map((item, idx) => {
            const isActive = idx === safeActiveIndex;
            return (
              <button
                key={item?.id ?? idx}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Go to review ${idx + 1}`}
                aria-current={isActive ? "true" : "false"}
                className={`rounded-full transition-all duration-300 cursor-pointer ${
                  isActive ? styles.dotActive : styles.dotIdle
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
