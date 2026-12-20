"use client";

import React from "react";
import { Star } from "lucide-react";
import ReviewSlideTrack from "@/components/ReviewSlideTrack";

export default function ReviewsPageSlider({ reviews = [] }) {
  return (
    <ReviewSlideTrack
      items={reviews}
      variant="editorial"
      ariaLabel="Artiste Viva customer reviews slider"
      renderItem={(rev) => (
        <div className="w-full bg-[#FFFFFF] border border-[#E8E1D4] p-6 flex flex-col justify-between rounded-sm shadow-sm text-left">
          <div>
            <div className="flex items-center gap-1 text-[#B99A5B] mb-3">
              {[...Array(rev.rating)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-[#B99A5B]" />
              ))}
            </div>
            <p className="text-xs text-[#6F6A60] italic leading-relaxed mb-4">
              &ldquo;{rev.reviewText}&rdquo;
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-[#E8E1D4] pt-4 mt-2 gap-3">
            <div>
              <span className="block text-xs font-semibold text-[#171717]">
                {rev.name}
              </span>
              <span className="text-[10px] text-[#6F6A60]">
                Commissioned {rev.artistName} ({rev.city})
              </span>
            </div>
            <img
              src={rev.artworkThumb}
              alt="Commission artwork"
              className="w-12 h-12 object-cover border border-[#E8E1D4] rounded-sm shrink-0"
            />
          </div>
        </div>
      )}
    />
  );
}
