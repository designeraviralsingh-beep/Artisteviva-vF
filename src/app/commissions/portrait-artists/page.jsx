"use client";
import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Sparkles, ArrowLeft, ArrowRight } from "lucide-react";
import { MARKETPLACE_ARTISTS } from "@/data/artistsMarketplaceData";
import ArtistSalonCard from "@/components/ArtistSalonCard";
import { subscribeLiveSync } from "@/lib/liveSync";

// The 6 Curated Art Styles requested for Artiste Viva Custom Commissions
export const ART_STYLES = [
  {
    id: "watercolour",
    name: "Watercolour",
    tagline: "Fluid, luminous pigments with delicate transparent washes",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("watercol"));
    },
  },
  {
    id: "acrylic",
    name: "Acrylic",
    tagline: "Vibrant hues, modern textures, and bold layered brushwork",
    image: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("acrylic"));
    },
  },
  {
    id: "oil",
    name: "Oil",
    tagline: "Timeless rich impasto, museum depth, and heirloom longevity",
    image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("oil"));
    },
  },
  {
    id: "pencil",
    name: "Pencil",
    tagline: "Hyper-detailed graphite sketches, fine cross-hatching and subtle shading",
    image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("pencil") || m.includes("graphite") || m.includes("sketch"));
    },
  },
  {
    id: "charcoal",
    name: "Charcoal",
    tagline: "Dramatic monochromatic contrast, rich darks, and velvety legacy textures",
    image: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("charcoal"));
    },
  },
  {
    id: "unique",
    name: "Unique",
    tagline: "Supari carving, prick relief, crochet miniatures, and mixed tactile media",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) =>
        ["mixed media", "supari", "pebble", "prick", "crochet", "ceramic", "wood", "sculpture", "ink", "unique"].some((k) =>
          m.includes(k)
        )
      );
    },
  },
];

export function matchArtistToStyle(styleConfig, artist) {
  if (!styleConfig || !artist) return true;
  if (typeof styleConfig.match === "function") {
    return styleConfig.match(artist);
  }
  const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => String(x || "").toLowerCase());
  const keywords = Array.isArray(styleConfig.keywords) && styleConfig.keywords.length > 0
    ? styleConfig.keywords.map((k) => String(k || "").toLowerCase()).filter(Boolean)
    : [String(styleConfig.name || styleConfig.id || "").toLowerCase()].filter(Boolean);
  return all.some((m) => keywords.some((kw) => m.includes(kw)));
}

function PortraitMarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const styleQuery = searchParams.get("style");

  const [artistsList, setArtistsList] = useState(MARKETPLACE_ARTISTS);
  const [artStylesList, setArtStylesList] = useState(ART_STYLES);
  const [selectedStyle, setSelectedStyle] = useState(styleQuery || null);

  useEffect(() => {
    if (styleQuery) {
      setSelectedStyle(styleQuery);
    }
  }, [styleQuery]);

  useEffect(() => {
    const loadArtists = () => {
      fetch("/api/public/artists", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.artists)) {
            setArtistsList(data.artists);
          }
        })
        .catch(() => {});
    };

    const loadArtStyles = () => {
      fetch("/api/public/homepage-content", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.content?.artStyles) && data.content.artStyles.length > 0) {
            setArtStylesList(data.content.artStyles);
          }
        })
        .catch(() => {});
    };

    loadArtists();
    loadArtStyles();
    const unsubArtists = subscribeLiveSync(["artists", "all"], loadArtists);
    const unsubHomepage = subscribeLiveSync(["homepage", "all"], loadArtStyles);
    return () => {
      unsubArtists();
      unsubHomepage();
    };
  }, []);

  const activeStyleConfig = useMemo(() => {
    if (!selectedStyle) return null;
    return artStylesList.find((s) => s.name.toLowerCase() === selectedStyle.toLowerCase()) || null;
  }, [selectedStyle, artStylesList]);

  const filteredArtists = useMemo(() => {
    const commissionArtists = artistsList.filter((artist) => artist.acceptsCommissions !== false);
    if (!activeStyleConfig) return commissionArtists;
    return commissionArtists.filter((artist) => matchArtistToStyle(activeStyleConfig, artist));
  }, [artistsList, activeStyleConfig]);

  const handleSelectStyle = (styleName) => {
    setSelectedStyle(styleName);
    router.push(`/commissions/portrait-artists?style=${encodeURIComponent(styleName)}`);
    setTimeout(() => {
      const el = document.getElementById("artists-results");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const handleClearStyle = () => {
    setSelectedStyle(null);
    router.push("/commissions/portrait-artists");
  };

  return (
    <div className="bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-notebook-ruled min-h-screen text-[#121110] dark:text-[#FAF8F5] pb-24 text-left">
      {/* 1. Header & Editorial Introduction */}
      <section className="w-full px-4 sm:px-10 lg:px-16 pt-10 sm:pt-28 pb-6 sm:pb-14 border-b border-[#E8E1D4] dark:border-[#2D2B26] bg-[#F4EFE6] dark:bg-[#181816] relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4 sm:gap-8 relative z-10">
          <div className="max-w-3xl space-y-2.5 sm:space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#B99A5B] uppercase">
              <Sparkles className="w-4 h-4" />
              <span>CUSTOM HANDMADE COMMISSIONS</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-5xl lg:text-6xl text-[#171717] dark:text-[#FAF8F5] font-normal leading-[1.1] tracking-tight">
              Commission Master Indian Portrait Artists
            </h1>
            <p className="text-xs sm:text-base text-[#4A463E] dark:text-[#D1C9BD] leading-relaxed font-sans max-w-2xl">
              Choose your preferred art style below to compare master artists, explore verified portfolios, and commission bespoke handmade portraits created directly from your photographs.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Process Stepper */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 py-5 sm:py-10 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
          <div className="p-3 sm:p-4 bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#B99A5B]/15 text-[#8C6D2B] font-mono font-bold text-xs flex items-center justify-center shrink-0">
              01
            </div>
            <div>
              <p className="text-xs font-bold text-[#121110] dark:text-[#FAF8F5]">1. Select Art Style</p>
              <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">Browse the {artStylesList.length} curated mediums below.</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#B99A5B]/15 text-[#8C6D2B] font-mono font-bold text-xs flex items-center justify-center shrink-0">
              02
            </div>
            <div>
              <p className="text-xs font-bold text-[#121110] dark:text-[#FAF8F5]">2. Choose Your Artist</p>
              <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">Compare portfolios and transparent rates.</p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#B99A5B]/15 text-[#8C6D2B] font-mono font-bold text-xs flex items-center justify-center shrink-0">
              03
            </div>
            <div>
              <p className="text-xs font-bold text-[#121110] dark:text-[#FAF8F5]">3. Send Photo &amp; Relax</p>
              <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">Progress previews &amp; free revisions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. "Select an Art Style" Cards Grid (Bigger cards, 2 per row desktop, 1 per row mobile, plain title) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 pt-6 sm:pt-14 pb-6 sm:pb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div>
            <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] text-[#B99A5B] font-bold block mb-1">
              Curated Mediums
            </span>
            <h2 className="font-serif text-xl sm:text-3xl text-[#171717] dark:text-[#FAF8F5] font-semibold">
              Select an Art Style
            </h2>
            <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A29E] mt-1">
              Click an art style below to reveal all independent masters specializing in that medium.
            </p>
          </div>
          {selectedStyle && (
            <button
              onClick={handleClearStyle}
              className="self-start sm:self-auto px-4 py-2 bg-[#FAF8F2] dark:bg-[#181816] border border-[#B99A5B] text-[#B99A5B] hover:bg-[#B99A5B] hover:text-[#121110] text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All Styles</span>
            </button>
          )}
        </div>

        {/* 2 per row on desktop, 1 per row on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
          {artStylesList.map((style) => {
            const isSelected = selectedStyle && selectedStyle.toLowerCase() === style.name.toLowerCase();
            return (
              <Link
                key={style.id}
                href={`/commissions/portrait-artists/${style.id}`}
                className={`relative h-44 sm:h-auto sm:aspect-[16/9] overflow-hidden rounded-xl group cursor-pointer border transition-all duration-300 block ${
                  isSelected
                    ? "ring-4 ring-[#B99A5B] border-[#B99A5B] shadow-2xl"
                    : "border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] shadow-md hover:shadow-xl"
                }`}
              >
                {/* Artwork Image */}
                <img
                  src={style.image}
                  alt={style.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Dark Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/60 group-hover:from-black/90 transition-colors" />

                {/* Center Content: Style Name & Redirect Link Only */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center select-none">
                  <h3 className="font-serif text-3xl sm:text-5xl text-[#FAF8F5] tracking-wider uppercase font-bold drop-shadow-md px-4 group-hover:scale-105 transition-transform duration-300">
                    {style.name}
                  </h3>
                  <div className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-xs border border-white/20 text-[#FAF8F5] text-xs font-mono font-medium group-hover:bg-[#FACC15] group-hover:text-[#121110] group-hover:border-[#FACC15] transition-all">
                    <span>Explore {style.name} Masters</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>

                {isSelected && (
                  <div className="absolute top-3 right-3 bg-[#B99A5B] text-[#121110] text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-xs shadow-md">
                    Active Style ✓
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Artists Section - Always visible so visitors can explore all master artists or filter by medium */}
      <section id="artists-results" className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 pt-8 pb-16 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#B99A5B] font-bold">
              {selectedStyle ? `${selectedStyle} Medium Masters` : "Verified Master Directory"}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] dark:text-[#FAF8F5] mt-1 font-semibold">
              {selectedStyle ? `${selectedStyle} Portrait Artists (${filteredArtists.length})` : `All Custom Portrait Artists (${artistsList.length})`}
            </h2>
            <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A29E] mt-1">
              {activeStyleConfig
                ? activeStyleConfig.tagline
                : "Explore verified Indian fine art masters available for custom portrait commissions. Click any style card above or select a medium filter."}
            </p>
          </div>
          {selectedStyle && (
            <button
              onClick={handleClearStyle}
              className="text-xs font-mono text-[#8C6D2B] dark:text-[#D8B772] hover:underline uppercase tracking-wider self-start sm:self-auto cursor-pointer font-bold flex items-center gap-1"
            >
              <span>← View All Artists ({artistsList.length})</span>
            </button>
          )}
        </div>

        {/* Quick Style Switcher Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-6 text-xs font-mono">
          <button
            onClick={handleClearStyle}
            className={`px-3.5 py-1.5 rounded-full transition-all shrink-0 font-bold cursor-pointer ${
              !selectedStyle
                ? "bg-[#121110] dark:bg-[#FAF8F5] text-[#FAF8F5] dark:text-[#121110] shadow-xs"
                : "border border-[#E8E1D4] dark:border-[#2D2B26] text-[#6F6A60] dark:text-[#A8A29E] hover:text-[#121110] dark:hover:text-[#FAF8F5]"
            }`}
          >
            All Masters ({artistsList.length})
          </button>
          {artStylesList.map((style) => (
            <Link
              key={style.id}
              href={`/commissions/portrait-artists/${style.id}`}
              className="px-3.5 py-1.5 rounded-full border border-[#E8E1D4] dark:border-[#2D2B26] text-[#6F6A60] dark:text-[#A8A29E] hover:border-[#B99A5B] hover:text-[#121110] dark:hover:text-[#FAF8F5] transition-all shrink-0 font-medium"
            >
              {style.name}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredArtists.map((artist) => (
            <div key={artist.id || artist.slug} className="h-full">
              <ArtistSalonCard artist={artist} />
            </div>
          ))}
        </div>

        {filteredArtists.length === 0 && (
          <div className="py-16 text-center space-y-4 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-10 rounded-sm shadow-xs">
            <p className="text-base text-[#6F6A60] dark:text-[#A8A29E] font-serif">
              No artists currently listed for {selectedStyle}.
            </p>
            <button
              onClick={handleClearStyle}
              className="px-6 py-2 bg-[#B99A5B] text-[#121110] hover:bg-[#A38548] hover:text-[#FAF8F2] text-xs font-semibold uppercase tracking-wider rounded-sm shadow-xs cursor-pointer"
            >
              Back to All Artists
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default function PortraitMarketplacePage() {
  return (
    <Suspense fallback={
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#121110] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <PortraitMarketplaceContent />
    </Suspense>
  );
}

export { ArtistSalonCard };
