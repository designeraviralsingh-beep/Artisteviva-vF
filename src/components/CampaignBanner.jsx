"use client";
import React from "react";
import Link from 'next/link';
import { CAMPAIGN_BANNER } from "@/data/mockData";
import { ArrowRight, Heart } from "lucide-react";

import { useStore } from '@/app/StoreProvider';

export default function CampaignBanner() {
  const { wishlist, handleToggleWishlist: onToggleWishlist, setSelectedProduct: onSelectProduct, handleAddToCart: onAddToCart, setCommissionOpen: onOpenCommission } = useStore();
  const onShopClick = () => {};

  return (
    <section className="relative bg-[#171717] border-b border-[#2A2A2A] overflow-hidden py-16 lg:py-24">
      {/* Background Image Overlay with Near-Black Tones */}
      <div className="absolute inset-0 z-0">
        <img
          src={CAMPAIGN_BANNER.bgImage}
          alt="Valentine's Collection Handmade Gifts"
          className="w-full h-full object-cover object-center filter brightness-40 contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/95 via-[#171717]/85 to-[#171717]/95" />
      </div>

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Left / Center Banner Content (8 Cols) */}
          <div className="lg:col-span-8 text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#B99A5B]/15 border border-[#B99A5B]/40 text-[#B99A5B] text-[11px] font-bold tracking-[0.2em] uppercase">
              <Heart className="w-3.5 h-3.5 fill-[#B99A5B] text-[#B99A5B]" />
              <span>{CAMPAIGN_BANNER.eyebrow}</span>
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#FAF8F2] leading-[1.08] tracking-tight">
              {CAMPAIGN_BANNER.heading}
            </h2>

            <p className="text-base sm:text-lg text-[#E8E1D4]/80 max-w-xl leading-relaxed">
              {CAMPAIGN_BANNER.description}
            </p>

            <div className="pt-2">
              <Link
                href="/shop"
                className="btn-editorial-primary px-8 py-4 text-sm inline-flex items-center gap-2"
              >
                <span>{CAMPAIGN_BANNER.buttonText}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right-Side Editorial Message Rail (4 Cols) */}
          <div className="lg:col-span-4 hidden lg:flex flex-col justify-center text-left border-l border-[#B99A5B]/30 pl-10 py-4 space-y-6">
            {CAMPAIGN_BANNER.rightMessage.map((msg, idx) => (
              <div key={idx} className="space-y-1">
                <p className="text-2xl font-serif italic text-[#FAF8F2]">
                  "{msg}"
                </p>
                <div className="w-8 h-[1px] bg-[#B99A5B]/50" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
