"use client";
import React, { useState, useEffect } from "react";
import { Palette, Sparkles, ShieldCheck } from "lucide-react";

export default function OpeningSplash({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setFadeOut(true);
            setTimeout(() => {
              onComplete();
            }, 600);
          }, 300);
          return 100;
        }
        return prev + 4;
      });
    }, 40);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#0b0b0f] flex flex-col items-center justify-center p-6 text-center select-none transition-opacity duration-600 ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-600/15 rounded-full blur-[130px] pointer-events-none" />

      <div className="relative space-y-8 max-w-lg mx-auto">
        {/* Animated Gold Palette Icon */}
        <div className="relative w-24 h-24 mx-auto animate-float">
          <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-amber-400 via-amber-600 to-amber-800 blur-xl opacity-75 animate-pulse-glow" />
          <div className="relative w-full h-full rounded-2xl bg-[#0b0b0f] border-2 border-amber-500/40 flex items-center justify-center text-amber-400 shadow-2xl">
            <Palette className="w-12 h-12" />
          </div>
        </div>

        {/* Brand Name Animation */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold tracking-wider uppercase">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>100% Genuine Hand-Painted Art • No AI</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white tracking-tight">
            ARTISTE <span className="gold-gradient-text italic font-normal">VIVA</span>
          </h1>
          <p className="text-amber-400/90 text-xs font-semibold uppercase tracking-widest">
            Custom Portraits by Indian Artists
          </p>
        </div>

        {/* Emotional Quote */}
        <p className="text-neutral-300 text-sm italic font-serif max-w-md mx-auto">
          "Turning your most cherished photographs into museum-quality heirloom canvases."
        </p>

        {/* Progress Bar */}
        <div className="space-y-2 max-w-xs mx-auto pt-4">
          <div className="h-1.5 w-full bg-neutral-900 rounded-full overflow-hidden border border-neutral-800 p-0.5">
            <div
              className="h-full gold-gradient-bg rounded-full transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-neutral-400 font-mono">
            <span>Preparing Artist Studio...</span>
            <span className="text-amber-400 font-bold">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
