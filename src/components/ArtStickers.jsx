"use client";
import React from "react";

/**
 * Art-Inspired Decorative Stickers
 * Hand-drawn aesthetic: thin near-black outlines (#171717), ivory fills (#FAF8F2 / #FFFDF9),
 * and restrained warm gold accents (#B99A5B).
 * Designed for subtle placement in open whitespace, non-intrusive, pointer-events-none.
 */

// 1. Tiny Stars & Sparkles
export function SparkleSticker({ className = "", size = 42, animate = true }) {
  return (
    <div
      className={`pointer-events-none select-none inline-block ${animate ? "sticker-float" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_2px_4px_rgba(23,23,23,0.06)]"
      >
        {/* Main 4-point sparkle with ivory fill and near-black outline */}
        <path
          d="M24 4 C24 16 28 20 40 24 C28 28 24 32 24 44 C24 32 20 28 8 24 C20 20 24 16 24 4 Z"
          fill="#FFFDF9"
          stroke="#171717"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Warm gold radiant center */}
        <circle cx="24" cy="24" r="3.5" fill="#B99A5B" />
        <circle cx="24" cy="24" r="1.5" fill="#FFFDF9" />
        {/* Mini companion starlet */}
        <path
          d="M37 9 C37 12 38 13 41 14 C38 15 37 16 37 19 C37 16 36 15 33 14 C36 13 37 12 37 9 Z"
          fill="#B99A5B"
          stroke="#171717"
          strokeWidth="0.8"
        />
        {/* Tiny speck */}
        <circle cx="11" cy="35" r="1.5" fill="#B99A5B" />
      </svg>
    </div>
  );
}

// 2. Artisanal Painter's Palette
export function PaletteSticker({ className = "", size = 52, animate = true }) {
  return (
    <div
      className={`pointer-events-none select-none inline-block ${animate ? "sticker-float-delayed" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_3px_6px_rgba(23,23,23,0.07)]"
      >
        {/* Palette Board */}
        <path
          d="M32 8 C16 8 8 18 8 32 C8 46 18 56 32 56 C38 56 42 52 42 47 C42 44.5 40.5 43 40.5 40 C40.5 37 43 35 46 35 C53 35 56 26 56 20 C56 12 46 8 32 8 Z"
          fill="#FAF8F2"
          stroke="#171717"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Thumbhole */}
        <ellipse cx="20" cy="44" rx="4" ry="5" fill="#FAF8F2" stroke="#171717" strokeWidth="1.2" />
        {/* Paint Dabs */}
        <circle cx="20" cy="20" r="3.5" fill="#B99A5B" stroke="#171717" strokeWidth="1" />
        <circle cx="30" cy="16" r="3" fill="#E8E1D4" stroke="#171717" strokeWidth="1" />
        <circle cx="41" cy="20" r="3.5" fill="#171717" />
        <circle cx="47" cy="28" r="3" fill="#B99A5B" stroke="#171717" strokeWidth="1" />
        {/* Subtle palette detail lines */}
        <path d="M22 28 C24 30 28 30 30 28" stroke="#171717" strokeWidth="0.9" strokeLinecap="round" opacity="0.4" />
      </svg>
    </div>
  );
}

// 3. Hand-Drawn Slender Artist Brush
export function PaintbrushSticker({ className = "", size = 48, animate = true }) {
  return (
    <div
      className={`pointer-events-none select-none inline-block ${animate ? "sticker-float" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 54 54"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_2px_5px_rgba(23,23,23,0.06)]"
      >
        {/* Brush handle */}
        <path
          d="M12 44 L32 24"
          stroke="#171717"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M12 44 L32 24"
          stroke="#FAF8F2"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Ferrule (metal collar) */}
        <rect
          x="30"
          y="20"
          width="6"
          height="8"
          transform="rotate(-45 30 20)"
          fill="#E8E1D4"
          stroke="#171717"
          strokeWidth="1.2"
          rx="1"
        />
        {/* Brush bristles with warm gold paint tip */}
        <path
          d="M37 17 C39 15 44 10 46 8 C46 11 43 17 41 19 Z"
          fill="#B99A5B"
          stroke="#171717"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Tiny flying paint droplet */}
        <circle cx="48" cy="6" r="2" fill="#B99A5B" stroke="#171717" strokeWidth="0.8" />
        <circle cx="43" cy="4" r="1" fill="#B99A5B" />
      </svg>
    </div>
  );
}

// 4. Botanical Sprig / Leaf Sticker
export function BotanicalLeafSticker({ className = "", size = 46, animate = true }) {
  return (
    <div
      className={`pointer-events-none select-none inline-block ${animate ? "sticker-sway" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 52 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_2px_4px_rgba(23,23,23,0.06)]"
      >
        {/* Central stem */}
        <path
          d="M14 42 C18 32 26 22 38 12"
          stroke="#171717"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {/* Top leaf */}
        <path
          d="M38 12 C36 7 42 7 44 9 C44 14 39 14 38 12 Z"
          fill="#FAF8F2"
          stroke="#171717"
          strokeWidth="1.2"
        />
        {/* Side leaf 1 with gold accent */}
        <path
          d="M30 19 C35 15 40 18 37 22 C33 23 30 20 30 19 Z"
          fill="#B99A5B"
          stroke="#171717"
          strokeWidth="1.1"
        />
        {/* Side leaf 2 */}
        <path
          d="M24 26 C19 22 19 17 23 18 C26 21 25 25 24 26 Z"
          fill="#FAF8F2"
          stroke="#171717"
          strokeWidth="1.1"
        />
        {/* Side leaf 3 */}
        <path
          d="M23 32 C27 29 32 32 29 36 C25 36 23 33 23 32 Z"
          fill="#FAF8F2"
          stroke="#171717"
          strokeWidth="1.1"
        />
        {/* Gold seed berry */}
        <circle cx="21" cy="24" r="2" fill="#B99A5B" stroke="#171717" strokeWidth="0.8" />
      </svg>
    </div>
  );
}

// 5. Artisan Sun & Radiant Arc
export function ArtisanSunSticker({ className = "", size = 48, animate = true }) {
  return (
    <div
      className={`pointer-events-none select-none inline-block ${animate ? "sticker-float" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_2px_5px_rgba(23,23,23,0.06)]"
      >
        {/* Sun inner body */}
        <circle cx="28" cy="28" r="10" fill="#FAF8F2" stroke="#171717" strokeWidth="1.4" />
        <circle cx="28" cy="28" r="6" fill="#B99A5B" stroke="#171717" strokeWidth="1" />
        <circle cx="28" cy="28" r="2.5" fill="#FAF8F2" />
        {/* Hand-drawn rays */}
        <line x1="28" y1="9" x2="28" y2="14" stroke="#171717" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="28" y1="42" x2="28" y2="47" stroke="#171717" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="9" y1="28" x2="14" y2="28" stroke="#171717" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="42" y1="28" x2="47" y2="28" stroke="#171717" strokeWidth="1.3" strokeLinecap="round" />
        {/* Diagonal gold rays */}
        <line x1="15" y1="15" x2="18.5" y2="18.5" stroke="#B99A5B" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="37.5" y1="37.5" x2="41" y2="41" stroke="#B99A5B" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="15" y1="41" x2="18.5" y2="37.5" stroke="#B99A5B" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="37.5" y1="18.5" x2="41" y2="15" stroke="#B99A5B" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

// 6. Expressive Brush-Stroke & Paint Dab Swash
export function BrushStrokeSticker({ className = "", size = 50, animate = true }) {
  return (
    <div
      className={`pointer-events-none select-none inline-block ${animate ? "sticker-float-delayed" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={Math.round(size * 0.55)}
        viewBox="0 0 70 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_2px_4px_rgba(23,23,23,0.06)]"
      >
        {/* Textured curved paint stroke */}
        <path
          d="M8 24 C18 14 36 12 58 16 C62 17 64 20 60 22 C48 27 28 28 12 28 C7 28 5 26 8 24 Z"
          fill="#FAF8F2"
          stroke="#171717"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Warm gold inner accent stripe */}
        <path
          d="M16 23 C26 17 40 16 54 19"
          stroke="#B99A5B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Tiny gold splatter dots */}
        <circle cx="62" cy="11" r="1.5" fill="#B99A5B" stroke="#171717" strokeWidth="0.8" />
        <circle cx="66" cy="16" r="1" fill="#B99A5B" />
      </svg>
    </div>
  );
}

// 7. "One of One" Hand-Drawn Gallery Seal
export function OneOfOneSeal({ className = "", size = 64, animate = true }) {
  return (
    <div
      className={`pointer-events-none select-none inline-block ${animate ? "sticker-float" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_2px_6px_rgba(23,23,23,0.08)]"
      >
        {/* Outer scallop / stamp ring */}
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="#FAF8F2"
          stroke="#171717"
          strokeWidth="1.2"
        />
        {/* Inner dotted archival ring */}
        <circle
          cx="32"
          cy="32"
          r="25"
          fill="none"
          stroke="#B99A5B"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        {/* Central badge disc */}
        <circle cx="32" cy="32" r="18" fill="#FFFDF9" stroke="#171717" strokeWidth="1" />
        {/* "1 OF 1" Text & Star */}
        <text
          x="32"
          y="29"
          textAnchor="middle"
          fill="#171717"
          fontSize="9"
          fontWeight="bold"
          fontFamily="'Space Grotesk', 'Source Sans 3', sans-serif"
          letterSpacing="0.08em"
        >
          1 OF 1
        </text>
        <text
          x="32"
          y="38"
          textAnchor="middle"
          fill="#B99A5B"
          fontSize="5.5"
          fontWeight="bold"
          fontFamily="'Space Grotesk', 'Source Sans 3', sans-serif"
          letterSpacing="0.12em"
        >
          ORIGINAL
        </text>
        {/* Tiny starlet marks */}
        <circle cx="21" cy="32" r="1" fill="#B99A5B" />
        <circle cx="43" cy="32" r="1" fill="#B99A5B" />
      </svg>
    </div>
  );
}

// 8. Delicate Botanical Flower Sticker (Hand-drawn Indian floral bloom)
export function FlowerSticker({ className = "", size = 44, animate = true }) {
  return (
    <div
      className={`pointer-events-none select-none inline-block ${animate ? "sticker-sway" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_2px_4px_rgba(23,23,23,0.06)]"
      >
        {/* Petals */}
        <circle cx="24" cy="14" r="6" fill="#FAF8F2" stroke="#171717" strokeWidth="1.2" />
        <circle cx="34" cy="24" r="6" fill="#FAF8F2" stroke="#171717" strokeWidth="1.2" />
        <circle cx="24" cy="34" r="6" fill="#FAF8F2" stroke="#171717" strokeWidth="1.2" />
        <circle cx="14" cy="24" r="6" fill="#FAF8F2" stroke="#171717" strokeWidth="1.2" />
        {/* Diagonal Petals with gold tint */}
        <circle cx="17" cy="17" r="5" fill="#FFFDF9" stroke="#171717" strokeWidth="1" />
        <circle cx="31" cy="17" r="5" fill="#FFFDF9" stroke="#171717" strokeWidth="1" />
        <circle cx="31" cy="31" r="5" fill="#FFFDF9" stroke="#171717" strokeWidth="1" />
        <circle cx="17" cy="31" r="5" fill="#FFFDF9" stroke="#171717" strokeWidth="1" />
        {/* Center Stamen */}
        <circle cx="24" cy="24" r="5" fill="#B99A5B" stroke="#171717" strokeWidth="1.2" />
        <circle cx="24" cy="24" r="2" fill="#FAF8F2" />
      </svg>
    </div>
  );
}

// 9. Handcrafted Pigment Dab Sticker
export function PaintDabSticker({ className = "", size = 38, animate = true }) {
  return (
    <div
      className={`pointer-events-none select-none inline-block ${animate ? "sticker-float-delayed" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_2px_4px_rgba(23,23,23,0.06)]"
      >
        {/* Organic Paint Splat */}
        <path
          d="M18 8 C26 7 33 13 32 21 C31 29 25 33 17 32 C9 31 6 23 8 16 C10 10 13 9 18 8 Z"
          fill="#FAF8F2"
          stroke="#171717"
          strokeWidth="1.2"
        />
        <path
          d="M17 12 C23 11 27 15 27 20 C27 25 22 28 17 27 C12 26 11 20 12 16 C13 13 14 12 17 12 Z"
          fill="#B99A5B"
          opacity="0.85"
        />
        <circle cx="32" cy="12" r="1.5" fill="#B99A5B" />
        <circle cx="35" cy="18" r="1" fill="#171717" />
        <circle cx="8" cy="28" r="1.2" fill="#B99A5B" />
      </svg>
    </div>
  );
}

// 10. Hand-Drawn Fine Gallery Transition Divider
export function GalleryDivider({ className = "" }) {
  return (
    <div className={`w-full flex items-center justify-center my-8 pointer-events-none select-none ${className}`}>
      <div className="w-full max-w-4xl flex items-center gap-4 px-6 opacity-60">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#171717]/25 to-[#B99A5B]" />
        <div className="flex items-center gap-1.5 shrink-0 text-[#B99A5B]">
          <span className="w-1.5 h-1.5 rotate-45 border border-[#171717] bg-[#B99A5B]" />
          <svg width="24" height="12" viewBox="0 0 24 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 6 C6 2 12 10 18 6 C20 4.5 22 5 24 6" stroke="#B99A5B" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          <span className="w-1.5 h-1.5 rotate-45 border border-[#171717] bg-[#B99A5B]" />
        </div>
        <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#171717]/25 to-[#B99A5B]" />
      </div>
    </div>
  );
}

// Unified wrapper component (exported as both named and default for convenience)
export function ArtSticker({
  motif = "sparkle",
  type = "sparkle",
  className = "",
  size = 42,
  animate = true,
} = {}) {
  const chosen = type || motif || "sparkle";
  switch (chosen) {
    case "seal":
    case "one-of-one":
      return <OneOfOneSeal className={className} size={size || 60} animate={animate} />;
    case "flower":
    case "bloom":
      return <FlowerSticker className={className} size={size || 44} animate={animate} />;
    case "dab":
    case "paint-dab":
      return <PaintDabSticker className={className} size={size || 38} animate={animate} />;
    case "palette":
      return <PaletteSticker className={className} size={size || 52} animate={animate} />;
    case "brush":
    case "paintbrush":
      return <PaintbrushSticker className={className} size={size || 48} animate={animate} />;
    case "leaf":
    case "botanical":
    case "botanical-leaf":
      return <BotanicalLeafSticker className={className} size={size || 46} animate={animate} />;
    case "sun":
    case "artisan-sun":
      return <ArtisanSunSticker className={className} size={size || 48} animate={animate} />;
    case "stroke":
    case "brush-stroke":
      return <BrushStrokeSticker className={className} size={size || 50} animate={animate} />;
    case "sparkle":
    default:
      return <SparkleSticker className={className} size={size || 42} animate={animate} />;
  }
}

export default ArtSticker;
