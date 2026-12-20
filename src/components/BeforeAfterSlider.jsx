"use client";
import React, { useState, useRef } from "react";
import { BEFORE_AFTER_SAMPLES } from "@/data/artistsData";
import { Sparkles, SlidersHorizontal, Quote, ArrowLeftRight } from "lucide-react";

export default function BeforeAfterSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  const sample = BEFORE_AFTER_SAMPLES[activeIndex];

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e) => {
    if (isDragging) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
  };

  return (
    <section id="transformation" className="py-20 bg-[#0d0d11] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Human Artistry vs Photo</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            See the Magic of <span className="gold-gradient-text italic font-normal">Handmade Transformation</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base">
            Drag the visual slider below to see how our master artists turn ordinary digital photographs into emotional, museum-quality physical oil & charcoal portraits.
          </p>
        </div>

        {/* Sample Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {BEFORE_AFTER_SAMPLES.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveIndex(idx);
                setSliderPosition(50);
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeIndex === idx
                  ? "gold-gradient-bg text-neutral-950 shadow-lg shadow-amber-600/20"
                  : "bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white"
              }`}
            >
              {item.title} ({item.medium})
            </button>
          ))}
        </div>

        {/* Interactive Comparison Widget Container */}
        <div className="max-w-4xl mx-auto">
          <div className="glass-panel p-4 rounded-3xl border border-amber-500/20 shadow-2xl space-y-6">
            <div
              ref={containerRef}
              onMouseDown={() => setIsDragging(true)}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
              onMouseMove={handleMouseMove}
              onTouchStart={() => setIsDragging(true)}
              onTouchEnd={() => setIsDragging(false)}
              onTouchMove={handleTouchMove}
              className="relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden select-none cursor-ew-resize bg-neutral-950"
            >
              {/* After Image (Right Side / Full Canvas) */}
              <img
                src={sample.afterImage}
                alt="Hand-painted final artwork"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 glass-panel px-3 py-1.5 rounded-lg border border-amber-500/40 text-amber-300 text-xs font-bold shadow-lg">
                🎨 Hand-Painted Canvas ({sample.medium})
              </div>

              {/* Before Image (Left Side / Clipped) */}
              <div
                style={{ width: `${sliderPosition}%` }}
                className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-amber-400 shadow-2xl"
              >
                <img
                  src={sample.beforeImage}
                  alt="Original customer photo"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ width: containerRef.current ? containerRef.current.clientWidth : "100%" }}
                />
                <div className="absolute top-4 left-4 bg-neutral-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-neutral-700 text-neutral-300 text-xs font-bold shadow-lg">
                  📷 Original Reference Photo
                </div>
              </div>

              {/* Slider Handle Divider Line */}
              <div
                style={{ left: `${sliderPosition}%` }}
                className="absolute inset-y-0 -translate-x-1/2 flex items-center justify-center pointer-events-none"
              >
                <div className="w-10 h-10 rounded-full gold-gradient-bg text-neutral-950 shadow-2xl border-2 border-white flex items-center justify-center font-bold text-xs">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Quote & Artist attribution below widget */}
            <div className="p-4 bg-neutral-950/70 rounded-2xl border border-neutral-800 text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-neutral-300 italic flex items-center gap-2">
                  <Quote className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>"{sample.quote}"</span>
                </p>
                <p className="text-[11px] text-amber-400/90 font-semibold">— {sample.client}</p>
              </div>

              <div className="shrink-0 text-right">
                <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">Created By</span>
                <span className="text-sm font-serif font-bold text-white">{sample.artist}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
