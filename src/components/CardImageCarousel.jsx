"use client";
import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function CardImageCarousel({
  images = [],
  alt = "Artwork",
  intervalMs = 3500,
  aspectRatioClass = "h-72 w-full",
  className = "",
  children
}) {
  // Extract unique valid image strings
  const validImages = Array.isArray(images)
    ? Array.from(new Set(images.filter((img) => typeof img === "string" && img.trim().length > 0)))
    : [];

  const displayList = validImages.length > 0 ? validImages : ["/logo.png"];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);

  useEffect(() => {
    if (displayList.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displayList.length);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [displayList.length, intervalMs, isPaused]);

  const prevImage = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCurrentIndex((prev) => (prev === 0 ? displayList.length - 1 : prev - 1));
  };

  const nextImage = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCurrentIndex((prev) => (prev + 1) % displayList.length);
  };

  // Touch swipe support on mobile
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        nextImage();
      } else {
        prevImage();
      }
    }
  };

  return (
    <div
      className={`relative overflow-hidden bg-[#FAF8F2] select-none ${aspectRatioClass} ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Images with smooth crossfade */}
      {displayList.map((imgSrc, idx) => {
        const isActive = idx === currentIndex;
        return (
          <img
            key={`${imgSrc}-${idx}`}
            src={imgSrc}
            alt={`${alt} - image ${idx + 1}`}
            onError={(e) => {
              if (!e.currentTarget.dataset.fallback) {
                e.currentTarget.dataset.fallback = "1";
                e.currentTarget.src = "/logo.png";
              }
            }}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
              isActive ? "opacity-100 z-10 scale-100" : "opacity-0 z-0 pointer-events-none"
            }`}
          />
        );
      })}

      {/* Subtle bottom shadow vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/40 via-transparent to-transparent pointer-events-none z-10" />

      {/* Manual Arrow Controls (Hidden on mobile touchscreens where swipe is used; hover-visible on desktop) */}
      {displayList.length > 1 && (
        <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 hidden sm:flex justify-between items-center z-20 pointer-events-none">
          <button
            onClick={prevImage}
            aria-label="Previous photo"
            className="w-7 h-7 rounded-full bg-[#FAF8F2]/90 backdrop-blur-md text-[#171717] hover:text-[#B99A5B] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto border border-[#E8E1D4] shadow-sm cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={nextImage}
            aria-label="Next photo"
            className="w-7 h-7 rounded-full bg-[#FAF8F2]/90 backdrop-blur-md text-[#171717] hover:text-[#B99A5B] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto border border-[#E8E1D4] shadow-sm cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bottom Dot Progress Indicators */}
      {displayList.length > 1 && (
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20 px-2 py-0.5 rounded-full bg-[#FAF8F2]/90 backdrop-blur-sm border border-[#E8E1D4] shadow-xs">
          {displayList.map((_, idx) => (
            <button
              key={idx}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentIndex === idx ? "w-4 bg-[#B99A5B]" : "w-1.5 bg-[#171717]/30 hover:bg-[#171717]/70"
              }`}
            />
          ))}
        </div>
      )}

      {/* Optional Children/Badges rendered on top */}
      {children && <div className="relative z-30 w-full h-full pointer-events-none [&>*]:pointer-events-auto">{children}</div>}
    </div>
  );
}
