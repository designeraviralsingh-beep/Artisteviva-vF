import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';

export default function ServiceCityMarketplacePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled text-[#171717] pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
        <div className="inline-flex items-center gap-2 mb-3">
          <span className="tag-mustard">CURATED COMMISSION SALON</span>
          <span className="tag-mint">REGIONAL ATELIER</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal mb-4 text-[#171717] uppercase tracking-tight">
          Regional Artist Directory
        </h1>
        <p className="text-sm text-[#6F6A60] max-w-xl mx-auto font-sans mb-8">
          Discover independent Indian artists available for bespoke commissions in your city with safe pan-India escrow protection.
        </p>

        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/commissions/portrait-artists"
            className="px-6 py-3 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] font-bold text-xs uppercase tracking-widest rounded-lg transition-colors inline-flex items-center gap-2 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Explore All Portrait Artists</span>
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 bg-[#FAF8F5] border border-[#E8E1D4] hover:border-[#B99A5B] text-[#171717] font-semibold text-xs uppercase tracking-widest rounded-lg transition-colors inline-flex items-center gap-2"
          >
            <span>Browse Shop Gallery</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
