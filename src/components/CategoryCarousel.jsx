"use client";
import { useRouter } from 'next/navigation';
import React, { useRef } from "react";
import Link from 'next/link';
import { CATEGORIES } from "@/data/mockData";
import { ChevronLeft, ChevronRight, ArrowUpRight, ArrowRight } from "lucide-react";

export default function CategoryCarousel() {
  const scrollRef = useRef(null);
  const navigate = useRouter();

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.75;
      scrollRef.current.scrollTo({
        left: direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <section id="categories" className="py-20 bg-[#FAF8F2] border-b border-[#E8E1D4]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 text-left">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] tracking-[0.2em] uppercase font-bold text-[#B99A5B]">
              ART YOU’LL LOVE
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#171717] tracking-tight">
              You probably haven’t seen art like this before.
            </h2>
          </div>

          <div className="flex items-center gap-4 self-start md:self-auto">
            <Link href="/shop" className="text-xs font-bold text-[#B99A5B] hover:underline hidden sm:inline-flex items-center gap-1.5">
              <span>Explore More</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {/* Prev/Next Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => scroll("left")}
                className="w-10 h-10 rounded-full border border-[#E8E1D4] hover:border-[#B99A5B] text-[#171717] hover:text-[#B99A5B] flex items-center justify-center transition-all bg-[#FFFFFF] shadow-xs"
                aria-label="Previous category"
              >
                <ChevronLeft className="w-5 h-5 stroke-[1.5]" />
              </button>
              <button
                onClick={() => scroll("right")}
                className="w-10 h-10 rounded-full border border-[#E8E1D4] hover:border-[#B99A5B] text-[#171717] hover:text-[#B99A5B] flex items-center justify-center transition-all bg-[#FFFFFF] shadow-xs"
                aria-label="Next category"
              >
                <ChevronRight className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Category Cards Carousel */}
        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto scrollbar-none snap-x snap-mandatory py-2 text-left"
          style={{ scrollbarWidth: "none" }}
        >
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              onClick={() => navigate.push("/shop")}
              className="snap-start shrink-0 w-[240px] sm:w-[280px] lg:w-[300px] bg-[#FFFFFF] group cursor-pointer overflow-hidden border border-[#E8E1D4] hover:border-[#B99A5B] transition-all duration-300 rounded-sm shadow-sm"
            >
              {/* Image Container */}
              <div className="aspect-[4/5] img-zoom-container relative bg-[#FAF8F2]">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover filter brightness-95 contrast-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/50 via-transparent to-transparent opacity-60" />

                <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FFFFFF]/90 border border-[#E8E1D4] group-hover:border-[#B99A5B] text-[#B99A5B] flex items-center justify-center transition-all shadow-xs">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card Meta */}
              <div className="p-5 space-y-1">
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#B99A5B] block">
                  {cat.categoryName}
                </span>
                <p className="text-sm font-serif font-semibold text-[#171717] group-hover:text-[#B99A5B] transition-colors truncate">
                  {cat.title}
                </p>
                <p className="text-xs text-[#6F6A60] font-medium flex items-center justify-between pt-2 border-t border-[#E8E1D4] mt-2">
                  <span>By {cat.creator}</span>
                  <span className="text-[#B99A5B] font-bold">{cat.price}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
