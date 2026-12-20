"use client";
import React from "react";
import { TRENDING_PRODUCTS } from "@/data/mockData";
import { Heart, ArrowRight, Eye, ShoppingBag } from "lucide-react";
import Link from "next/link";

import { useStore } from '@/app/StoreProvider';

export default function TrendingProducts() {
  const { wishlist, handleToggleWishlist: onToggleWishlist, setSelectedProduct: onSelectProduct, handleAddToCart: onAddToCart, setCommissionOpen: onOpenCommission } = useStore();
  const onShopClick = () => {};

  return (
    <section id="shop" className="py-20 bg-[#FAF8F2] border-b border-[#E8E1D4]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 text-left">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] tracking-[0.2em] uppercase font-bold text-[#B99A5B]">
              TRENDING ON ARTISTE VIVA
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#171717] tracking-tight">
              Handpicked. Loved. Trending.
            </h2>
          </div>

          <div>
            <Link href="/shop" className="text-xs font-bold text-[#B99A5B] hover:underline inline-flex items-center gap-1.5">
              <span>View All Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* 6-Item Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 sm:gap-6 text-left">
          {TRENDING_PRODUCTS.map((prod) => {
            const isWishlisted = wishlist.some((item) => item.id === prod.id);
            return (
              <div
                key={prod.id}
                onClick={() => onSelectProduct(prod)}
                className="group cursor-pointer overflow-hidden border border-[#E8E1D4] hover:border-[#B99A5B] transition-all duration-300 flex flex-col justify-between bg-[#FFFFFF] rounded-sm shadow-sm"
              >
                {/* Product Image & Wishlist Button Container */}
                <div className="aspect-square img-zoom-container relative bg-[#FAF8F2]">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover filter brightness-95 contrast-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/40 via-transparent to-transparent opacity-60" />

                  {/* Upper-Right Wishlist Heart Toggle */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(prod);
                    }}
                    className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full border flex items-center justify-center transition-all shadow-xs ${
                      isWishlisted
                        ? "bg-[#B99A5B] border-[#B99A5B] text-[#171717]"
                        : "bg-[#FFFFFF]/90 border-[#E8E1D4] text-[#6F6A60] hover:text-[#B99A5B] hover:border-[#B99A5B]"
                    }`}
                    aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? "fill-[#171717]" : ""}`} />
                  </button>

                  {/* Hover Quick View Badge */}
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[#171717]">
                    <span className="bg-[#FAF8F2]/95 px-3 py-1.5 rounded-sm border border-[#E8E1D4] text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                      <Eye className="w-3.5 h-3.5 text-[#B99A5B]" /> View Details
                    </span>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-serif font-bold text-[#171717] group-hover:text-[#B99A5B] transition-colors truncate">
                      {prod.name}
                    </h3>
                    <p className="text-[11px] text-[#6F6A60] truncate">
                      {prod.artist}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#E8E1D4] flex items-center justify-between">
                    <span className="text-sm font-serif font-bold text-[#B99A5B]">
                      {prod.formattedPrice}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(prod);
                      }}
                      className="p-1.5 rounded-sm text-[#171717] hover:text-[#B99A5B] hover:bg-[#FAF8F2] transition-colors"
                      title="Add to Bag"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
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
