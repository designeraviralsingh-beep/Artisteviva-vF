"use client";
import React from "react";
import Link from 'next/link';
import { EXPERIENCE_CARDS } from "@/data/mockData";
import { ArrowRight } from "lucide-react";

import { useStore } from '@/app/StoreProvider';

export default function ExperienceSection() {
  const { wishlist, handleToggleWishlist: onToggleWishlist, setSelectedProduct: onSelectProduct, handleAddToCart: onAddToCart, setCommissionOpen: onOpenCommission } = useStore();
  const onShopClick = () => {};

  return (
    <section id="experience" className="py-20 bg-[#FAF8F2] border-b border-[#E8E1D4]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-12">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-[11px] tracking-[0.2em] uppercase font-bold text-[#B99A5B]">
            TWO WAYS TO EXPERIENCE ARTISTE VIVA
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#171717] tracking-tight">
            Commission Custom Art or Shop Ready Pieces
          </h2>
        </div>

        {/* 2-Column Split Cards */}
        <div className="grid md:grid-cols-2 gap-8">
          {EXPERIENCE_CARDS.map((card) => {
            const isCommission = card.id === "commission";
            return (
              <div
                key={card.id}
                className="group border border-[#E8E1D4] hover:border-[#B99A5B] transition-all duration-300 grid sm:grid-cols-12 overflow-hidden bg-[#FFFFFF] rounded-sm shadow-sm"
              >
                {/* Image Container (Left: 5 cols) */}
                <div className="sm:col-span-5 img-zoom-container relative min-h-[220px] bg-[#FAF8F2]">
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    className="w-full h-full object-cover filter brightness-95 contrast-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#FFFFFF]/60 hidden sm:block" />
                </div>

                {/* Text Content (Right: 7 cols) */}
                <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6 text-left">
                  <div className="space-y-3">
                    <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#B99A5B] block">
                      {card.label}
                    </span>
                    <h3 className="text-2xl font-serif font-bold text-[#171717]">
                      {card.heading}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6F6A60] leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div>
                    {isCommission ? (
                      <button
                        onClick={onOpenCommission}
                        className="text-xs font-bold text-[#B99A5B] hover:underline inline-flex items-center gap-1.5"
                      >
                        <span>{card.linkText}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <Link
                        href="/shop"
                        className="text-xs font-bold text-[#B99A5B] hover:underline inline-flex items-center gap-1.5"
                      >
                        <span>{card.linkText}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
