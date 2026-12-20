"use client";
import React, { useState, useEffect, useMemo } from "react";
import { Sparkles, Search } from "lucide-react";
import { MARKETPLACE_ARTISTS } from "@/data/artistsMarketplaceData";
import MeetTheArtistCard from "@/components/MeetTheArtistCard";
import { subscribeLiveSync } from "@/lib/liveSync";

export default function MeetTheArtistsPage() {
  const [artists, setArtists] = useState(MARKETPLACE_ARTISTS);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMedium, setSelectedMedium] = useState("All");

  useEffect(() => {
    const loadArtists = () => {
      fetch("/api/public/artists", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.artists)) {
            setArtists(data.artists);
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    };

    loadArtists();
    return subscribeLiveSync(["artists", "homepage", "all"], loadArtists);
  }, []);

  const mediumFilters = [
    "All",
    "Oil",
    "Charcoal",
    "Watercolor",
    "Acrylic",
    "Pencil",
    "Unique",
  ];

  const filteredArtists = useMemo(() => {
    return artists.filter((artist) => {
      // Medium Filter
      if (selectedMedium !== "All") {
        const needle = selectedMedium.toLowerCase();
        const mediums = (artist.mediums || []).map((m) => m.toLowerCase());
        const styles = (artist.styles || []).map((s) => s.toLowerCase());
        const all = [...mediums, ...styles];
        if (needle === "charcoal") {
          if (!all.some((m) => m.includes("charcoal") || m.includes("graphite"))) return false;
        } else if (needle === "watercolor") {
          if (!all.some((m) => m.includes("watercol"))) return false;
        } else if (needle === "pencil") {
          if (!all.some((m) => m.includes("pencil") || m.includes("graphite") || m.includes("sketch"))) return false;
        } else if (needle === "unique") {
          if (!all.some((m) => ["mixed media", "supari", "pebble", "prick", "crochet", "wood", "ceramic", "ink", "sculpture", "digital", "paper", "canvas", "unique"].some((u) => m.includes(u)))) return false;
        } else {
          if (!all.some((m) => m.includes(needle))) return false;
        }
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = artist.name.toLowerCase().includes(q);
        const matchesCity = (artist.city || "").toLowerCase().includes(q);
        const matchesMedium = (artist.mediums || []).some((m) => m.toLowerCase().includes(q));
        const matchesStyle = (artist.styles || []).some((s) => s.toLowerCase().includes(q));
        if (!matchesName && !matchesCity && !matchesMedium && !matchesStyle) return false;
      }

      return true;
    });
  }, [artists, selectedMedium, searchQuery]);

  return (
    <div className="bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-notebook-ruled min-h-screen text-[#121110] dark:text-[#FAF8F5] pb-28 text-left">
      {/* 1. Editorial Header */}
      <section className="w-full px-4 sm:px-10 lg:px-16 pt-10 sm:pt-28 pb-6 sm:pb-14 border-b border-[#E8E1D4] dark:border-[#2D2B26] bg-[#F4EFE6] dark:bg-[#181816] relative overflow-hidden">
        {/* Atelier Index Stamp */}
        <div className="absolute top-12 right-12 hidden lg:flex flex-col items-end opacity-85 select-none pointer-events-none">
          <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
            ATELIER ARCHIVE // DIRECTORY
          </span>
          <span className="text-xs font-serif italic text-[#121110] dark:text-[#FAF8F5]">
            Curated Independent Artisans
          </span>
        </div>

        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6 sm:gap-8 relative z-10">
          <div className="max-w-3xl space-y-3 sm:space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#B99A5B] uppercase">
              <Sparkles className="w-4 h-4" />
              <span>MEET THE ARTISTS</span>
            </div>
            <h1 className="font-block-display text-xl sm:text-4xl lg:text-5xl text-[#171717] dark:text-[#FAF8F5] font-black tracking-wider uppercase">
              The Makers & Visionaries
            </h1>
            <p className="font-sans text-xs sm:text-lg text-[#6F6A60] dark:text-[#A8A29E] leading-relaxed">
              Discover independent fine artists, classical portrait masters, and heritage craftsmen across India. Learn about their journeys, artistic philosophies, and commission unique handmade heirlooms.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto">
            <div className="p-3 sm:p-4 bg-[#FFFFFF] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm text-left shadow-xs flex-1 sm:flex-initial">
              <span className="text-[10px] sm:text-[11px] text-[#6F6A60] dark:text-[#A8A29E] uppercase tracking-wider block">
                Registered Masters
              </span>
              <span className="font-serif text-lg sm:text-2xl text-[#B99A5B] font-semibold">
                {artists.length} Curated Artists
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Search & Medium Filters Bar */}
      <section className="md:sticky md:top-20 z-30 bg-[#FAF8F2]/95 dark:bg-[#141412]/95 backdrop-blur-md px-4 sm:px-10 lg:px-16 py-3 sm:py-4 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
          {/* Quick Medium Pills */}
          <div className="flex flex-wrap md:flex-nowrap items-center gap-1.5 sm:gap-2 md:overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {mediumFilters.map((medium) => (
              <button
                key={medium}
                onClick={() => setSelectedMedium(medium)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 min-h-[36px] text-xs font-medium uppercase tracking-wider rounded-sm transition-all whitespace-nowrap active:scale-95 ${
                  selectedMedium === medium
                    ? "bg-[#B99A5B] text-[#121110] font-semibold shadow-xs"
                    : "bg-[#FFFFFF] dark:bg-[#21201B] text-[#6F6A60] dark:text-[#A8A29E] hover:text-[#171717] dark:hover:text-[#FAF8F5] border border-[#E8E1D4] dark:border-[#2D2B26]"
                }`}
              >
                {medium}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#6F6A60] dark:text-[#A8A29E] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by artist, city, medium..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FFFFFF] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] text-xs text-[#171717] dark:text-[#FAF8F5] placeholder-[#6F6A60]/60 dark:placeholder-[#A8A29E]/60 pl-9 pr-3 py-2 rounded-sm focus:outline-none transition-colors"
            />
          </div>
        </div>
      </section>

      {/* 3. Artists Grid: Same Card Dimensions as Shop Items, Zero Card Animations */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 pt-6 sm:pt-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
          {filteredArtists.map((artist) => (
            <div key={artist.id || artist.slug} className="h-full">
              <MeetTheArtistCard artist={artist} imageAspectClass="aspect-[4/5] w-full" />
            </div>
          ))}
        </div>

        {filteredArtists.length === 0 && (
          <div className="py-20 text-center space-y-4 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-12 rounded-sm shadow-xs">
            <p className="text-lg text-[#6F6A60] dark:text-[#A8A29E] font-serif">
              No registered artists match your current search or medium filter.
            </p>
            <button
              onClick={() => { setSelectedMedium("All"); setSearchQuery(""); }}
              className="px-6 py-2 bg-[#B99A5B] text-[#121110] hover:bg-[#A38548] hover:text-[#FAF8F2] text-xs font-semibold uppercase tracking-wider rounded-sm shadow-xs cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
