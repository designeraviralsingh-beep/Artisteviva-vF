"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { X, RotateCcw, Sparkles, Sun, Moon, Frame, Eye, Sliders, Maximize2, Move } from "lucide-react";

/**
 * Interactive3DGalleryViewer
 * An interactive 3D framed canvas inspection modal where collectors can gesture
 * (click-and-drag or touch swipe) to view the physical depth, bevel, and texture of artworks.
 */
export default function Interactive3DGalleryViewer({
  isOpen,
  onClose,
  artwork = {
    title: "Handmade Masterwork",
    artist: "Independent Indian Artist",
    image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80",
    medium: "Oil on Linen Canvas",
    dimensions: '24" × 30"',
    price: "₹18,500",
  },
}) {
  const [rotation, setRotation] = useState({ x: -4, y: 12 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, rotX: 0, rotY: 0 });
  const [lighting, setLighting] = useState("spotlight"); // spotlight | natural | ambient
  const [frameStyle, setFrameStyle] = useState("gold"); // gold | walnut | canvas
  const [zoomLevel, setZoomLevel] = useState(1);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Mouse & Touch Drag Gesture Handlers
  const handlePointerDown = (clientX, clientY) => {
    setIsDragging(true);
    dragStart.current = {
      x: clientX,
      y: clientY,
      rotX: rotation.x,
      rotY: rotation.y,
    };
  };

  const handlePointerMove = useCallback(
    (clientX, clientY) => {
      if (!isDragging) return;
      const deltaX = clientX - dragStart.current.x;
      const deltaY = clientY - dragStart.current.y;

      // Sensitivity factor
      const factor = 0.35;
      const newRotY = dragStart.current.rotY + deltaX * factor;
      const newRotX = dragStart.current.rotX - deltaY * factor;

      setRotation({
        x: Math.max(-30, Math.min(30, newRotX)),
        y: Math.max(-55, Math.min(55, newRotY)),
      });
    },
    [isDragging]
  );

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  if (!isOpen) return null;

  // Frame Border & Edge Styling
  const getFrameClasses = () => {
    switch (frameStyle) {
      case "walnut":
        return "border-[16px] border-[#382618] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)]";
      case "canvas":
        return "border-[6px] border-[#E8E1D4] dark:border-[#2D2B26] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.5)]";
      case "gold":
      default:
        return "border-[14px] border-[#B99A5B] shadow-[0_30px_70px_-15px_rgba(0,0,0,0.65)]";
    }
  };

  // Lighting overlay gradients
  const getLightingFilter = () => {
    switch (lighting) {
      case "natural":
        return "radial-gradient(circle at 75% 20%, rgba(255,255,255,0.4) 0%, rgba(0,0,0,0.2) 80%)";
      case "ambient":
        return "radial-gradient(circle at 50% 50%, rgba(255,235,190,0.25) 0%, rgba(0,0,0,0.3) 100%)";
      case "spotlight":
      default:
        return `radial-gradient(circle at ${50 + rotation.y * 0.8}% ${40 - rotation.x * 0.8}%, rgba(255,255,255,0.55) 0%, rgba(0,0,0,0.35) 75%)`;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-5xl bg-[#FAF8F2] dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm shadow-2xl overflow-hidden flex flex-col max-h-[96vh] sm:max-h-[92vh]">
        {/* Top Exhibition Bar */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 bg-[#F4EFE6] dark:bg-[#1C1C19] border-b border-[#E8E1D4] dark:border-[#2D2B26] flex items-center justify-between text-left shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] uppercase tracking-widest text-[#8C6D2B] dark:text-[#D8B772] font-bold">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#B99A5B]" />
              <span>3D GALLERY VIEWING SALON • INTERACTIVE PERSPECTIVE</span>
            </div>
            <h3 className="font-serif text-base sm:text-xl text-[#121110] dark:text-[#FAF8F2] font-medium truncate max-w-[220px] sm:max-w-lg">
              {artwork.title}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setRotation({ x: 0, y: 0 })}
              className="px-2.5 sm:px-3 py-1.5 rounded-sm border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FFFFFF] dark:bg-[#181816] text-[#121110] dark:text-[#FAF8F2] hover:text-[#B99A5B] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer active:scale-95"
              title="Reset 3D Angle"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Angle</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-sm border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FFFFFF] dark:bg-[#181816] text-[#121110] dark:text-[#FAF8F2] hover:text-[#B99A5B] transition-colors shadow-2xs cursor-pointer active:scale-95"
              aria-label="Close 3D Visualizer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Middle: 3D Canvas Stage */}
        <div
          className="relative flex-1 min-h-[300px] sm:min-h-[460px] overflow-hidden flex items-center justify-center select-none cursor-grab active:cursor-grabbing bg-radial from-[#F4EFE6] via-[#FAF8F2] to-[#E8E1D4] dark:from-[#1C1C19] dark:via-[#141412] dark:to-[#0A0A09]"
          style={{ perspective: "1200px", touchAction: "none" }}
          onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY)}
          onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={(e) => e.touches[0] && handlePointerDown(e.touches[0].clientX, e.touches[0].clientY)}
          onTouchMove={(e) => e.touches[0] && handlePointerMove(e.touches[0].clientX, e.touches[0].clientY)}
          onTouchEnd={handlePointerUp}
        >
          {/* Subtle Wall Plaster Texture Background */}
          <div className="absolute inset-0 opacity-20 pointer-events-none paper-grain" />

          {/* Dynamic 3D Cast Shadow on Wall */}
          <div
            style={{
              width: "360px",
              height: "440px",
              transform: `translate3d(${rotation.y * 1.4}px, ${-rotation.x * 1.4}px, -60px) scale(${zoomLevel})`,
              filter: `blur(${16 + Math.abs(rotation.y) * 0.4}px)`,
              opacity: 0.45,
              transition: isDragging ? "none" : "transform 0.4s ease-out, filter 0.4s ease",
            }}
            className="absolute rounded-md bg-black pointer-events-none"
          />

          {/* 3D Framed Canvas (Rotatable) */}
          <div
            style={{
              transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale3d(${zoomLevel}, ${zoomLevel}, 1)`,
              transformStyle: "preserve-3d",
              transition: isDragging ? "none" : "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
              willChange: "transform",
            }}
            className={`relative max-w-[85vw] sm:max-w-[420px] max-h-[55vh] sm:max-h-[480px] aspect-[4/5] bg-white rounded-xs ${getFrameClasses()}`}
          >
            {/* Gallery Matting Layer */}
            <div className="w-full h-full p-3 sm:p-4 bg-[#FAF8F2] dark:bg-[#0F0F0D] flex items-center justify-center relative overflow-hidden">
              {/* Artwork Canvas */}
              <div className="w-full h-full relative overflow-hidden shadow-inner">
                <img
                  src={artwork.image}
                  alt={artwork.title}
                  className="w-full h-full object-cover"
                  draggable={false}
                />

                {/* Real-time Dynamic Light Reflection Sheen */}
                <div
                  style={{
                    background: getLightingFilter(),
                    mixBlendMode: "overlay",
                    pointerEvents: "none",
                  }}
                  className="absolute inset-0 transition-opacity duration-300"
                />
              </div>
            </div>

            {/* Simulated 3D Frame Side Depths */}
            {/* Top Bevel */}
            <div
              style={{
                transform: "rotateX(90deg) translateZ(12px)",
                transformOrigin: "top",
              }}
              className="absolute top-0 left-0 right-0 h-[14px] bg-[#8C6D2B] dark:bg-[#735A22] opacity-80 pointer-events-none"
            />
            {/* Right Bevel */}
            <div
              style={{
                transform: "rotateY(90deg) translateZ(12px)",
                transformOrigin: "right",
              }}
              className="absolute top-0 bottom-0 right-0 w-[14px] bg-[#6E541E] dark:bg-[#523E15] opacity-90 pointer-events-none"
            />
          </div>

          {/* Gesture Hint Pill */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-[#FAF8F2] text-xs font-medium flex items-center gap-2 pointer-events-none shadow-md">
            <Move className="w-3.5 h-3.5 text-[#B99A5B]" />
            <span>Click &amp; Drag (or Swipe) to Rotate in 3D</span>
          </div>

          {/* Rotation readout */}
          <div className="absolute top-4 left-4 px-2.5 py-1 rounded bg-[#FFFFFF]/80 dark:bg-[#181816]/80 backdrop-blur-sm border border-[#E8E1D4] dark:border-[#2D2B26] text-[10px] font-mono text-[#4A463E] dark:text-[#D1C9BD] pointer-events-none">
            Y: {rotation.y.toFixed(1)}° • X: {rotation.x.toFixed(1)}°
          </div>
        </div>

        {/* Bottom Controls Bar: Lighting & Framing Presets */}
        <div className="p-3 sm:p-5 bg-[#F4EFE6] dark:bg-[#1C1C19] border-t border-[#E8E1D4] dark:border-[#2D2B26] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-4 text-left shrink-0">
          {/* Frame Style Selector */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
            <span className="text-[10px] sm:text-[11px] text-[#4A463E] dark:text-[#D1C9BD] uppercase tracking-wider font-semibold shrink-0">
              Frame:
            </span>
            <div className="inline-flex rounded-sm p-0.5 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] shrink-0">
              <button
                onClick={() => setFrameStyle("gold")}
                className={`px-2 sm:px-2.5 py-1 text-xs rounded-xs font-semibold transition-all cursor-pointer ${
                  frameStyle === "gold"
                    ? "bg-[#B99A5B] text-[#121110]"
                    : "text-[#4A463E] dark:text-[#D1C9BD] hover:text-[#121110] dark:hover:text-[#FAF8F2]"
                }`}
              >
                Gilded Gold
              </button>
              <button
                onClick={() => setFrameStyle("walnut")}
                className={`px-2 sm:px-2.5 py-1 text-xs rounded-xs font-semibold transition-all cursor-pointer ${
                  frameStyle === "walnut"
                    ? "bg-[#382618] text-[#FAF8F2]"
                    : "text-[#4A463E] dark:text-[#D1C9BD] hover:text-[#121110] dark:hover:text-[#FAF8F2]"
                }`}
              >
                Walnut Wood
              </button>
              <button
                onClick={() => setFrameStyle("canvas")}
                className={`px-2 sm:px-2.5 py-1 text-xs rounded-xs font-semibold transition-all cursor-pointer ${
                  frameStyle === "canvas"
                    ? "bg-[#B99A5B] text-[#121110]"
                    : "text-[#4A463E] dark:text-[#D1C9BD] hover:text-[#121110] dark:hover:text-[#FAF8F2]"
                }`}
              >
                Gallery Wrap
              </button>
            </div>
          </div>

          {/* Lighting Environment Selector */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
            <span className="text-[10px] sm:text-[11px] text-[#4A463E] dark:text-[#D1C9BD] uppercase tracking-wider font-semibold shrink-0">
              Lighting:
            </span>
            <div className="inline-flex rounded-sm p-0.5 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] shrink-0">
              <button
                onClick={() => setLighting("spotlight")}
                className={`px-2 sm:px-2.5 py-1 text-xs rounded-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                  lighting === "spotlight"
                    ? "bg-[#B99A5B] text-[#121110]"
                    : "text-[#4A463E] dark:text-[#D1C9BD]"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Gallery Spot</span>
              </button>
              <button
                onClick={() => setLighting("natural")}
                className={`px-2 sm:px-2.5 py-1 text-xs rounded-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                  lighting === "natural"
                    ? "bg-[#B99A5B] text-[#121110]"
                    : "text-[#4A463E] dark:text-[#D1C9BD]"
                }`}
              >
                <Sun className="w-3 h-3" />
                <span>Skylight</span>
              </button>
              <button
                onClick={() => setLighting("ambient")}
                className={`px-2 sm:px-2.5 py-1 text-xs rounded-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                  lighting === "ambient"
                    ? "bg-[#B99A5B] text-[#121110]"
                    : "text-[#4A463E] dark:text-[#D1C9BD]"
                }`}
              >
                <Moon className="w-3 h-3" />
                <span>Warm Glow</span>
              </button>
            </div>
          </div>

          {/* Artwork Specs Pill */}
          <div className="text-xs text-[#4A463E] dark:text-[#D1C9BD] font-medium hidden md:block">
            <span>By <strong>{artwork.artist}</strong></span>
            {artwork.dimensions && <span> • {artwork.dimensions}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
