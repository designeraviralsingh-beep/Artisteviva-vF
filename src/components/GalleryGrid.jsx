"use client";
import React, { useState } from "react";
import { GALLERY_WALL_ITEMS } from "@/data/artistsData";
import { Eye, Heart, Sparkles, X, Maximize2, Tag, CheckCircle2 } from "lucide-react";

export default function GalleryGrid({ onOpenCalculator }) {
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [likes, setLikes] = useState({});

  const handleLike = (id, e) => {
    e.stopPropagation();
    setLikes((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  return (
    <section className="py-20 bg-[#0b0b0f] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Curated Showcase</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            The Masterpiece <span className="gold-gradient-text italic font-normal">Gallery Wall</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base">
            Explore authentic hand-painted portraits completed for families, couples, and art collectors across India. Click any artwork to inspect brushstrokes up close.
          </p>
        </div>

        {/* Gallery Masonry/Grid Showcase */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {GALLERY_WALL_ITEMS.map((item) => {
            const currentLikes = item.likes + (likes[item.id] || 0);
            return (
              <div
                key={item.id}
                onClick={() => setSelectedArtwork(item)}
                className="group glass-panel rounded-2xl overflow-hidden border border-neutral-800 hover:border-amber-500/40 transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between"
              >
                {/* Artwork Container */}
                <div className="relative aspect-[4/3] bg-neutral-950 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0f] via-transparent to-transparent opacity-80" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-semibold backdrop-blur-md">
                    {item.tag}
                  </div>

                  <button
                    onClick={(e) => handleLike(item.id, e)}
                    className="absolute top-3 right-3 glass-panel px-2.5 py-1 rounded-lg border border-neutral-700 text-neutral-300 hover:text-red-400 text-xs font-medium flex items-center gap-1 backdrop-blur-md transition-colors"
                  >
                    <Heart className={`w-3.5 h-3.5 ${likes[item.id] ? "fill-red-500 text-red-500" : ""}`} />
                    <span>{currentLikes}</span>
                  </button>

                  {/* Hover Eye Trigger */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-amber-300">
                    <div className="glass-panel px-4 py-2 rounded-xl border border-amber-500/30 text-xs font-bold flex items-center gap-2">
                      <Eye className="w-4 h-4" /> Inspect Artwork
                    </div>
                  </div>
                </div>

                {/* Details Footer */}
                <div className="p-4 text-left space-y-2">
                  <h3 className="text-sm font-serif font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>By <strong className="text-white">{item.artist}</strong></span>
                    <span className="text-amber-400 font-semibold">{item.size}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Artwork Lightbox Inspection Modal */}
        {selectedArtwork && (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="glass-panel w-full max-w-4xl rounded-3xl border border-amber-500/30 overflow-hidden shadow-2xl text-left flex flex-col md:flex-row max-h-[90vh]">
              {/* Left Column: Full Artwork View */}
              <div className="md:w-3/5 relative bg-neutral-950 flex items-center justify-center p-4">
                <img
                  src={selectedArtwork.image}
                  alt={selectedArtwork.title}
                  className="max-h-[70vh] w-full object-contain rounded-xl shadow-2xl border border-neutral-800"
                />
                <button
                  onClick={() => setSelectedArtwork(null)}
                  className="md:hidden absolute top-4 right-4 p-2 rounded-xl bg-neutral-900 text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Right Column: Metadata & Booking */}
              <div className="md:w-2/5 p-6 flex flex-col justify-between space-y-6 bg-neutral-950/90 text-left">
                <div className="space-y-4">
                  <div className="hidden md:flex justify-end">
                    <button
                      onClick={() => setSelectedArtwork(null)}
                      className="p-1.5 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                      {selectedArtwork.medium}
                    </span>
                    <h3 className="text-xl font-serif font-bold text-white mt-1">{selectedArtwork.title}</h3>
                    <p className="text-xs text-neutral-400 mt-1">Created for {selectedArtwork.client}</p>
                  </div>

                  <div className="glass-panel p-4 rounded-2xl border border-neutral-800 space-y-2 text-xs text-neutral-300">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Artist:</span>
                      <span className="font-semibold text-white">{selectedArtwork.artist}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Canvas Size:</span>
                      <span className="font-semibold text-white">{selectedArtwork.size}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Authenticity:</span>
                      <span className="font-semibold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 100% Hand-Painted
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const artwork = selectedArtwork;
                    setSelectedArtwork(null);
                    onOpenCalculator(null);
                  }}
                  className="w-full py-3.5 rounded-xl gold-gradient-bg text-neutral-950 font-bold text-sm hover:brightness-110 shadow-xl flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 fill-neutral-950" />
                  <span>Order Similar {selectedArtwork.medium}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
