"use client";
import { useRouter } from 'next/navigation';
import React, { useState } from "react";
import Link from 'next/link';
import {
  Search,
  ArrowRight,
  MapPin,
  Palette,
  Sparkles,
  ChevronDown,
  UserCheck,
  CheckCircle,
  ArrowDown,
  SlidersHorizontal,
} from "lucide-react";
import { CITIES, PORTRAIT_TYPES, ART_MEDIUMS } from "@/data/artistsMarketplaceData";
// Hero


import { useStore } from '@/app/StoreProvider';

export default function Hero() {
  const { wishlist, handleToggleWishlist: onToggleWishlist, setSelectedProduct: onSelectProduct, handleAddToCart: onAddToCart, setCommissionOpen: onOpenCommission } = useStore();
  const onShopClick = () => {};

  const navigate = useRouter();

  // Search Panel State
  const [artworkType, setArtworkType] = useState("");
  const [location, setLocation] = useState("");
  const [styleOrMedium, setStyleOrMedium] = useState("");

  // Dropdown toggles
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showMediumDropdown, setShowMediumDropdown] = useState(false);

  // Quick suggestion lists
  const artworkTypeSuggestions = [
    "Family Portrait",
    "Couple Portrait",
    "Pet Portrait",
    "Wedding Portrait",
    "Handmade Art",
    "Supari Art",
    "Pebble Art",
    "Miniature Art",
    "Sculptures",
  ];

  const styleMediumSuggestions = [
    "Pencil Sketch",
    "Willow Charcoal",
    "Watercolor",
    "Acrylic Painting",
    "Oil Paint",
    "Realistic",
    "Traditional Indian",
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (artworkType.trim()) params.set("type", artworkType.trim());
    if (location.trim()) params.set("city", location.trim());
    if (styleOrMedium.trim()) params.set("medium", styleOrMedium.trim());

    const queryString = params.toString();
    if (queryString) {
      navigate.push(`/artists?${queryString}`);
    } else {
      navigate.push("/artists");
    }
  };

  const scrollToNextSection = () => {
    const el = document.querySelector("#experience");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="hero" className="relative bg-[#FAF8F2] border-b border-[#E8E1D4] overflow-hidden text-left">
      {/* Background Subtle Warm Lighting Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#B99A5B]/10 rounded-full filter blur-3xl pointer-events-none" />

      {/* Decorative tag badges */}
      <div className="absolute top-8 right-16 pointer-events-none select-none hidden xl:block">
        <span className="tag-mustard font-mono text-[10px]">VERIFIED ATELIER</span>
      </div>
      <div className="absolute bottom-6 left-12 pointer-events-none select-none hidden lg:block">
        <span className="tag-mint font-mono text-[10px]">100% HANDMADE</span>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-12 lg:py-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Column: Copy, CTAs, and Integrated Search Panel (7 Cols) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Header Text Group */}
            <div className="space-y-4 max-w-2xl">
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase font-bold text-[#B99A5B]">
                <Sparkles className="w-3.5 h-3.5" />
                FIND YOUR ARTIST / COMMISSION ORIGINAL ART
              </div>

              {/* Main Heading */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light text-[#171717] leading-[1.08] tracking-wide">
                Art × <span className="italic text-[#B99A5B] font-normal">Artists</span> × You
              </h1>

              {/* Supporting Copy */}
              <p className="text-sm sm:text-base text-[#6F6A60] leading-relaxed max-w-xl">
                Discover independent Indian artists for portraits, handmade artwork, meaningful gifts, and commissions created especially for you.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/shop"
                  className="btn-editorial-primary px-6 py-3.5 text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 rounded-sm shadow-sm"
                >
                  <span>Explore Artwork</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/post-a-commission"
                  className="btn-editorial-secondary px-6 py-3.5 text-xs font-bold uppercase tracking-widest inline-flex items-center justify-center rounded-sm"
                >
                  <span>Post a Commission</span>
                </Link>
              </div>
            </div>

            {/* Refined Integrated Artist Search Panel */}
            <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 sm:p-6 shadow-sm relative space-y-4 rounded-sm">
              <h3 className="font-serif text-lg text-[#171717] flex items-center gap-2 font-medium">
                <Search className="w-4 h-4 text-[#B99A5B]" />
                What would you like to create?
              </h3>

              <form onSubmit={handleSearchSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  
                  {/* Field 1: Artwork Type */}
                  <div className="relative">
                    <label className="block text-[10px] uppercase tracking-wider text-[#6F6A60] mb-1 font-semibold">
                      1. Artwork Type
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={artworkType}
                        onChange={(e) => setArtworkType(e.target.value)}
                        onFocus={() => setShowTypeDropdown(true)}
                        placeholder="Portraits, paintings, handmade art…"
                        className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] placeholder-[#6F6A60]/60 px-3 py-2.5 text-xs focus:outline-none transition-colors pr-7 rounded-sm"
                      />
                      <ChevronDown
                        onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                        className="w-3.5 h-3.5 text-[#6F6A60] absolute right-2.5 top-3 cursor-pointer"
                      />
                    </div>

                    {/* Dropdown Suggestions */}
                    {showTypeDropdown && (
                      <div className="absolute top-full left-0 right-0 z-30 mt-1 bg-[#FFFFFF] border border-[#E8E1D4] max-h-44 overflow-y-auto shadow-md rounded-sm">
                        {artworkTypeSuggestions.map((item) => (
                          <div
                            key={item}
                            onClick={() => {
                              setArtworkType(item);
                              setShowTypeDropdown(false);
                            }}
                            className="px-3 py-2 text-xs text-[#171717] hover:bg-[#FAF8F2] hover:text-[#B99A5B] cursor-pointer"
                          >
                            {item}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Field 2: Location */}
                  <div className="relative">
                    <label className="block text-[10px] uppercase tracking-wider text-[#6F6A60] mb-1 font-semibold">
                      2. Location
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        onFocus={() => setShowLocationDropdown(true)}
                        placeholder="Search by city or state"
                        className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] placeholder-[#6F6A60]/60 px-3 py-2.5 text-xs focus:outline-none transition-colors pr-7 rounded-sm"
                      />
                      <MapPin
                        onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                        className="w-3.5 h-3.5 text-[#6F6A60] absolute right-2.5 top-3 cursor-pointer"
                      />
                    </div>

                    {/* Dropdown Suggestions */}
                    {showLocationDropdown && (
                      <div className="absolute top-full left-0 right-0 z-30 mt-1 bg-[#FFFFFF] border border-[#E8E1D4] max-h-44 overflow-y-auto shadow-md rounded-sm">
                        {CITIES.map((c) => (
                          <div
                            key={c}
                            onClick={() => {
                              setLocation(c);
                              setShowLocationDropdown(false);
                            }}
                            className="px-3 py-2 text-xs text-[#171717] hover:bg-[#FAF8F2] hover:text-[#B99A5B] cursor-pointer"
                          >
                            {c}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Field 3: Style or Medium */}
                  <div className="relative">
                    <label className="block text-[10px] uppercase tracking-wider text-[#6F6A60] mb-1 font-semibold">
                      3. Style or Medium
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={styleOrMedium}
                        onChange={(e) => setStyleOrMedium(e.target.value)}
                        onFocus={() => setShowMediumDropdown(true)}
                        placeholder="Pencil, watercolor, realistic…"
                        className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] placeholder-[#6F6A60]/60 px-3 py-2.5 text-xs focus:outline-none transition-colors pr-7 rounded-sm"
                      />
                      <Palette
                        onClick={() => setShowMediumDropdown(!showMediumDropdown)}
                        className="w-3.5 h-3.5 text-[#6F6A60] absolute right-2.5 top-3 cursor-pointer"
                      />
                    </div>

                    {/* Dropdown Suggestions */}
                    {showMediumDropdown && (
                      <div className="absolute top-full left-0 right-0 z-30 mt-1 bg-[#FFFFFF] border border-[#E8E1D4] max-h-44 overflow-y-auto shadow-md rounded-sm">
                        {styleMediumSuggestions.map((item) => (
                          <div
                            key={item}
                            onClick={() => {
                              setStyleOrMedium(item);
                              setShowMediumDropdown(false);
                            }}
                            className="px-3 py-2 text-xs text-[#171717] hover:bg-[#FAF8F2] hover:text-[#B99A5B] cursor-pointer"
                          >
                            {item}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                {/* Submit Search Button */}
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] font-bold text-xs uppercase tracking-widest transition-colors rounded-sm flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search Artists</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Trust Line */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#6F6A60] pt-1">
              <span className="flex items-center gap-1.5 font-medium text-[#171717]">
                <UserCheck className="w-4 h-4 text-[#B99A5B]" />
                100+ independent artists
              </span>
              <span className="text-[#E8E1D4]">·</span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-[#B99A5B]" />
                Verified reviews
              </span>
              <span className="text-[#E8E1D4]">·</span>
              <span>Made to order</span>
            </div>

          </div>

          {/* Right Column: Large Cinematic Artist Studio Image (4 Cols) */}
          <div className="lg:col-span-4 relative group">
            <div className="relative h-[420px] sm:h-[480px] lg:h-[520px] border border-[#E8E1D4] overflow-hidden bg-[#FAF8F2] rounded-sm shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1200&q=80"
                alt="Indian artist sketching custom portrait in warm low-light studio"
                className="w-full h-full object-cover filter brightness-95 contrast-105 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/60 via-transparent to-transparent opacity-60" />

              {/* Caption Overlay */}
              <div className="absolute bottom-4 left-4 right-4 bg-[#171717]/90 border border-[#B99A5B]/40 p-3 text-left backdrop-blur-sm rounded-sm">
                <span className="text-[10px] uppercase text-[#B99A5B] font-bold tracking-wider block">
                  Studio Spotlight
                </span>
                <p className="text-xs text-[#FAF8F2] font-serif">
                  Master Portraitist Ananya Sharma layering graphite tones in Delhi studio
                </p>
              </div>
            </div>
          </div>

          {/* Far Right: Small Vertical Message Rail & Scroll Indicator (1 Col) */}
          <div className="lg:col-span-1 hidden lg:flex flex-col items-center justify-between h-[520px] border-l border-[#E8E1D4] pl-4 text-center">
            {/* Vertical Message */}
            <div className="flex-1 flex flex-col justify-center space-y-4 text-xs font-serif text-[#6F6A60] tracking-widest uppercase">
              <span className="text-[#171717] font-semibold">Real people.</span>
              <span className="text-[#B99A5B] font-bold">Real craft.</span>
              <span>Made for you.</span>
            </div>

            {/* Circular Scroll Indicator */}
            <button
              onClick={scrollToNextSection}
              className="w-10 h-10 rounded-full border border-[#E8E1D4] hover:border-[#B99A5B] text-[#171717] hover:text-[#B99A5B] flex items-center justify-center transition-all bg-[#FFFFFF] group shadow-xs"
              title="Scroll down"
              aria-label="Scroll down to explore"
            >
              <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
            </button>
          </div>

        </div>

        {/* Mobile Scroll Indicator below image */}
        <div className="flex lg:hidden justify-center pt-6">
          <button
            onClick={scrollToNextSection}
            className="w-10 h-10 rounded-full border border-[#E8E1D4] text-[#B99A5B] flex items-center justify-center bg-[#FFFFFF] shadow-xs"
            aria-label="Scroll down"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
