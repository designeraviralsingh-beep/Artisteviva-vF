"use client";
import React, { useState } from "react";
import { ARTISTS } from "@/data/mockData";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";

import { useStore } from '@/app/StoreProvider';

export default function ArtistSection() {
  const { wishlist, handleToggleWishlist: onToggleWishlist, setSelectedProduct: onSelectProduct, handleAddToCart: onAddToCart, setCommissionOpen: onOpenCommission } = useStore();
  const onShopClick = () => {};

  const [selectedArtist, setSelectedArtist] = useState(null);

  return (
    <section id="artists" className="py-20 bg-[#FAF8F2] border-b border-[#E8E1D4] relative">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Section Intro (4 Cols) */}
          <div className="lg:col-span-4 text-left space-y-6">
            <p className="text-[11px] tracking-[0.2em] uppercase font-bold text-[#B99A5B]">
              MEET THE MAKERS
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] leading-[1.1]">
              The people behind <br />
              <span className="italic font-normal text-[#B99A5B]">the art.</span>
            </h2>
            <p className="text-sm text-[#6F6A60] leading-relaxed max-w-md">
              Real stories. Unique styles. Incredible talent. Discover the artists who bring these creations to life across India.
            </p>

            <div className="pt-2">
              <button
                onClick={onOpenCommission}
                className="btn-editorial-secondary inline-flex items-center gap-2"
              >
                <span>Meet All Artists</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Artist Profile Cards Grid (8 Cols) */}
          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-6 text-left">
            {ARTISTS.map((artist) => (
              <div
                key={artist.id}
                onClick={() => setSelectedArtist(artist)}
                className="group cursor-pointer overflow-hidden border border-[#E8E1D4] hover:border-[#B99A5B] transition-all duration-300 p-5 flex items-center gap-5 bg-[#FFFFFF] rounded-sm shadow-sm"
              >
                {/* Artist Portrait Image */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-sm overflow-hidden img-zoom-container shrink-0 border border-[#E8E1D4] bg-[#FAF8F2]">
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="w-full h-full object-cover filter brightness-95 contrast-105"
                  />
                </div>

                {/* Artist Meta */}
                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="text-xl font-serif font-bold text-[#171717] group-hover:text-[#B99A5B] transition-colors">
                    {artist.name}
                  </h3>
                  <p className="text-xs text-[#B99A5B] font-semibold tracking-wide">
                    {artist.specialty}
                  </p>
                  <p className="text-[11px] text-[#6F6A60] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#6F6A60]" />
                    <span>{artist.city}</span>
                  </p>

                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-[#B99A5B] hover:underline inline-flex items-center gap-1">
                      <span>View Profile</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Artist Profile Quick Modal */}
        {selectedArtist && (
          <div className="fixed inset-0 z-50 bg-[#171717]/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200 text-left">
            <div className="bg-[#FFFFFF] border border-[#E8E1D4] w-full max-w-xl rounded-sm p-6 sm:p-8 space-y-6 relative shadow-2xl">
              <button
                onClick={() => setSelectedArtist(null)}
                className="absolute top-4 right-4 text-[#6F6A60] hover:text-[#171717] text-sm font-semibold transition-colors"
              >
                ✕ Close
              </button>

              <div className="flex items-center gap-5">
                <img
                  src={selectedArtist.image}
                  alt={selectedArtist.name}
                  className="w-20 h-20 rounded-sm object-cover border border-[#E8E1D4]"
                />
                <div>
                  <h3 className="text-2xl font-serif font-bold text-[#171717]">{selectedArtist.name}</h3>
                  <p className="text-xs text-[#B99A5B] font-semibold">{selectedArtist.specialty}</p>
                  <p className="text-xs text-[#6F6A60]">{selectedArtist.city}</p>
                </div>
              </div>

              <div className="space-y-2 border-t border-[#E8E1D4] pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B99A5B]">About the Maker</p>
                <p className="text-xs sm:text-sm text-[#6F6A60] leading-relaxed">{selectedArtist.bio}</p>
              </div>

              <div className="border-t border-[#E8E1D4] pt-4 flex items-center justify-between">
                <span className="text-xs text-[#6F6A60]">Accepting Custom Commissions</span>
                <button
                  onClick={() => {
                    setSelectedArtist(null);
                    onOpenCommission();
                  }}
                  className="btn-editorial-primary py-2.5 px-4 text-xs font-bold"
                >
                  Commission {selectedArtist.name} →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
