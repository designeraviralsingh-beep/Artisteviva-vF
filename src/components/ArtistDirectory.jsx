"use client";
import React, { useState } from "react";
import { ARTISTS } from "@/data/artistsData";
import { Star, MapPin, Award, CheckCircle2, Clock, Eye, Sparkles, X, ChevronRight } from "lucide-react";

export default function ArtistDirectory({ onOpenCalculator, searchQuery }) {
  const [selectedArtist, setSelectedArtist] = useState(null);

  const filteredArtists = ARTISTS.filter((artist) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      artist.name.toLowerCase().includes(q) ||
      artist.city.toLowerCase().includes(q) ||
      artist.specialities.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <section id="artists" className="py-20 bg-[#0a0a0e] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3 text-left">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Verified Master Painters</p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
              Meet Our Featured <span className="gold-gradient-text italic font-normal">Portrait Artists</span>
            </h2>
            <p className="text-neutral-400 text-sm max-w-xl">
              Every artist on Artiste Viva is individually vetted for exquisite craft, human emotional depth, and consistent museum quality.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-neutral-400">Showing {filteredArtists.length} Verified Artists across India</span>
          </div>
        </div>

        {/* Artist Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredArtists.map((artist) => (
            <div
              key={artist.id}
              className="glass-panel rounded-2xl p-6 border border-neutral-800 hover:border-amber-500/30 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between space-y-6 text-left group"
            >
              {/* Header Profile Info */}
              <div className="flex items-start gap-4">
                <div className="relative">
                  <img
                    src={artist.avatar}
                    alt={artist.name}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-500/30 shadow-lg"
                  />
                  <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center text-[10px]">
                    ✓
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-serif font-bold text-white group-hover:text-amber-300 transition-colors truncate">
                      {artist.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{artist.city}</span>
                  </div>

                  <div className="flex items-center gap-3 mt-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {artist.rating} ({artist.reviewsCount})
                    </span>
                    <span className="text-neutral-400 font-medium">{artist.completedOrders}+ Orders</span>
                  </div>
                </div>
              </div>

              {/* Bio & Specialities */}
              <div className="space-y-3">
                <p className="text-xs text-neutral-300 leading-relaxed line-clamp-2">{artist.bio}</p>
                <div className="flex flex-wrap gap-1.5">
                  {artist.specialities.map((spec, i) => (
                    <span
                      key={i}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {/* Mini Gallery Preview Thumbnails */}
              <div className="space-y-1.5">
                <p className="text-[11px] text-neutral-400 uppercase tracking-wider font-semibold">Portfolio Sample</p>
                <div className="grid grid-cols-3 gap-2">
                  {artist.gallery.slice(0, 3).map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedArtist(artist)}
                      className="aspect-square rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 cursor-pointer group/thumb relative"
                    >
                      <img
                        src={item.url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover/thumb:scale-110 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center text-amber-300">
                        <Eye className="w-4 h-4" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing & Booking Bar */}
              <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-neutral-400 uppercase tracking-wider">Starts From</p>
                  <p className="text-lg font-serif font-bold text-amber-400">₹{artist.startingPrice.toLocaleString("en-IN")}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedArtist(artist)}
                    className="px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white text-xs font-medium"
                  >
                    Gallery
                  </button>

                  <button
                    onClick={() => onOpenCalculator(artist)}
                    className="px-4 py-2 rounded-xl gold-gradient-bg text-neutral-950 font-bold text-xs hover:brightness-110 transition-all flex items-center gap-1 shadow-md"
                  >
                    <span>Book Artist</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Artist Portfolio Modal Drawer */}
        {selectedArtist && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="glass-panel w-full max-w-3xl rounded-3xl border border-amber-500/30 overflow-hidden shadow-2xl text-left max-h-[90vh] flex flex-col">
              {/* Modal Header */}
              <div className="p-6 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/80">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedArtist.avatar}
                    alt={selectedArtist.name}
                    className="w-12 h-12 rounded-xl object-cover border border-amber-500/30"
                  />
                  <div>
                    <h3 className="text-xl font-serif font-bold text-white">{selectedArtist.name}</h3>
                    <p className="text-xs text-neutral-400">{selectedArtist.city} • {selectedArtist.experience} Experience</p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedArtist(null)}
                  className="p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-2">About the Artist</h4>
                  <p className="text-sm text-neutral-300 leading-relaxed">{selectedArtist.bio}</p>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-3">Portfolio Artwork Gallery</h4>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {selectedArtist.gallery.map((item, i) => (
                      <div key={i} className="glass-panel rounded-xl overflow-hidden border border-neutral-800">
                        <div className="aspect-[4/3] bg-neutral-950">
                          <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="p-3">
                          <p className="text-sm font-serif font-bold text-white">{item.title}</p>
                          <p className="text-xs text-amber-400">{item.medium}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-neutral-800 bg-neutral-950/80 flex items-center justify-between">
                <div>
                  <span className="text-xs text-neutral-400">Turnaround: </span>
                  <span className="text-xs font-semibold text-white">{selectedArtist.turnaround}</span>
                </div>
                <button
                  onClick={() => {
                    const a = selectedArtist;
                    setSelectedArtist(null);
                    onOpenCalculator(a);
                  }}
                  className="px-6 py-2.5 rounded-xl gold-gradient-bg text-neutral-950 font-bold text-sm hover:brightness-110"
                >
                  Commission Artwork with {selectedArtist.name}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
