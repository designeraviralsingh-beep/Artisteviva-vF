"use client";
import React, { useState } from "react";
import { ROOM_BACKGROUNDS, CANVAS_SIZES, ARTIST_MEDIUMS } from "@/data/artistsData";
import { Eye, Frame, Maximize2, Sparkles, Check, ArrowRight } from "lucide-react";

export default function RoomVisualizer({ onOpenCalculator }) {
  const [selectedRoom, setSelectedRoom] = useState(ROOM_BACKGROUNDS[0]);
  const [selectedSize, setSelectedSize] = useState(CANVAS_SIZES[2]); // 16x20
  const [selectedMedium, setSelectedMedium] = useState(ARTIST_MEDIUMS[0]); // Oil

  return (
    <section className="py-20 bg-[#09090c] relative overflow-hidden border-y border-neutral-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Interactive Decor Preview</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            Visualize Art on Your <span className="gold-gradient-text italic font-normal">Own Wall</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base">
            See how different canvas dimensions and art mediums scale against furniture and interior color palettes before you commission.
          </p>
        </div>

        {/* Visualizer Interactive Card */}
        <div className="glass-panel rounded-3xl border border-amber-500/20 overflow-hidden shadow-2xl p-4 sm:p-6 grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Room View Screen */}
          <div className="lg:col-span-8 relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-neutral-950 shadow-inner">
            {/* Background Room Image */}
            <img
              src={selectedRoom.image}
              alt={selectedRoom.name}
              className="w-full h-full object-cover transition-all duration-700 filter brightness-90"
            />
            <div className="absolute inset-0 bg-black/30 pointer-events-none" />

            {/* Canvas Artwork Hung on Wall (Scales according to selectedSize) */}
            <div
              style={{
                transform: `translate(-50%, -55%) scale(${selectedSize.roomScale})`,
                transition: "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-2xl rounded-sm overflow-hidden border-4 border-[#2d2215] max-w-[50%] max-h-[55%]"
            >
              <img
                src={selectedMedium.image}
                alt="Hung Canvas"
                className="w-full h-full object-cover shadow-2xl"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent pointer-events-none" />
            </div>

            {/* Live Size & Medium Overlay Badge */}
            <div className="absolute bottom-4 left-4 glass-panel px-3.5 py-2 rounded-xl border border-amber-500/30 text-xs text-amber-300 font-semibold flex items-center gap-2 backdrop-blur-md">
              <Maximize2 className="w-3.5 h-3.5" />
              <span>
                {selectedMedium.name} • Scale: {selectedSize.label} on Wall
              </span>
            </div>
          </div>

          {/* Right Column: Controls & Presets */}
          <div className="lg:col-span-4 space-y-6 text-left">
            {/* Room Environment Picker */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                1. Select Interior Scene
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ROOM_BACKGROUNDS.map((room) => (
                  <button
                    key={room.id}
                    onClick={() => setSelectedRoom(room)}
                    className={`p-2 rounded-xl text-left border transition-all text-xs ${
                      selectedRoom.id === room.id
                        ? "bg-amber-500/20 border-amber-500 text-amber-300 font-semibold"
                        : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white"
                    }`}
                  >
                    <p className="truncate font-medium">{room.name}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas Size Scale Picker */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                2. Canvas Wall Dimensions
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CANVAS_SIZES.map((size) => (
                  <button
                    key={size.id}
                    onClick={() => setSelectedSize(size)}
                    className={`p-2.5 rounded-xl text-left border transition-all text-xs ${
                      selectedSize.id === size.id
                        ? "bg-amber-500/20 border-amber-500 text-amber-300 font-semibold"
                        : "bg-neutral-900 border-neutral-800 text-neutral-300"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-serif font-bold text-white">{size.label}</span>
                      {size.popular && (
                        <span className="text-[9px] px-1 bg-amber-500/30 text-amber-300 rounded">Best Fit</span>
                      )}
                    </div>
                    <p className="text-[10px] text-neutral-400 truncate mt-0.5">{size.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Dominant Color Swatches */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Medium Color Harmony Palette:
              </label>
              <div className="flex items-center gap-2 bg-neutral-900 p-2.5 rounded-xl border border-neutral-800">
                {selectedMedium.colors.map((color, idx) => (
                  <div
                    key={idx}
                    className="w-6 h-6 rounded-full border border-white/20 shadow-inner"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
                <span className="text-[11px] text-neutral-400 ml-auto font-medium">Harmonized Tones</span>
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={onOpenCalculator}
              className="w-full py-3.5 rounded-xl gold-gradient-bg text-neutral-950 font-bold text-sm hover:brightness-110 shadow-xl flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 fill-neutral-950" />
              <span>Order {selectedSize.label} {selectedMedium.name}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
