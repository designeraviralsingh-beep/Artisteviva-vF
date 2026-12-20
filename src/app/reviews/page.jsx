import React from "react";
import { Star } from "lucide-react";
import { REVIEWS } from "@/data/artistsMarketplaceData";
import ReviewsPageSlider from "@/components/ReviewsPageSlider";

export default function ReviewsPage() {
  const categoryScores = [
    { label: "Artwork Quality & Detail", score: 4.99, max: 5.0 },
    { label: "Artist Communication", score: 4.98, max: 5.0 },
    { label: "Overall Experience", score: 4.97, max: 5.0 },
    { label: "On-Time Completion & Delivery", score: 4.95, max: 5.0 },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F2] text-[#171717] pb-20 text-left">
      {/* Header */}
      <div className="relative bg-[#FAF8F5] dark:bg-[#121110] border-b border-[#E8E1D4] dark:border-[#262420] py-16 text-center overflow-hidden transition-colors">
        {/* Editorial Index Coordinate */}
        <div className="absolute top-8 right-12 pointer-events-none select-none opacity-85 hidden sm:flex flex-col items-end">
          <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
            PROVENANCE &amp; VERIFIED REVIEWS
          </span>
          <span className="text-xs font-serif italic text-[#121110] dark:text-[#FAF8F5]">
            Collector Experiences Across India
          </span>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 relative z-10">
          <span className="text-xs uppercase tracking-widest text-[#B99A5B] font-semibold">
            100% Verified Buyer Stories
          </span>
          <h1 className="font-block-display text-2xl sm:text-3xl md:text-4xl font-black text-[#171717] tracking-wider uppercase">
            Artiste Viva Customer Reviews
          </h1>
          <p className="text-xs sm:text-sm text-[#6F6A60]">
            Real feedback from clients who commissioned custom portraits and fine art from our independent Indian artists.
          </p>
        </div>
      </div>

      {/* Main Review Scores breakdown */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center mb-10 sm:mb-12 rounded-sm shadow-sm">
          {/* Overall Rating Score (4 cols) */}
          <div className="md:col-span-4 text-center md:border-r border-[#E8E1D4] md:pr-8">
            <span className="font-serif text-6xl font-bold text-[#B99A5B]">4.97</span>
            <div className="flex justify-center gap-1 text-[#B99A5B] my-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-[#B99A5B]" />
              ))}
            </div>
            <p className="text-xs text-[#6F6A60]">Based on 340+ verified commission reviews across India</p>
          </div>

          {/* Structured Category Scores (8 cols) */}
          <div className="md:col-span-8 space-y-3">
            <h3 className="font-serif text-lg text-[#171717] mb-2 font-medium">
              Structured Rating Scores
            </h3>
            {categoryScores.map((cat, i) => (
              <div key={i} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6F6A60] font-medium">{cat.label}</span>
                  <span className="text-[#B99A5B] font-bold">{cat.score} / 5.0</span>
                </div>
                <div className="w-full h-1.5 bg-[#FAF8F2] overflow-hidden rounded-full border border-[#E8E1D4]">
                  <div
                    className="h-full bg-[#B99A5B]"
                    style={{ width: `${(cat.score / cat.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Reviews Slider */}
        <ReviewsPageSlider reviews={REVIEWS} />
      </div>
    </div>
  );
}
