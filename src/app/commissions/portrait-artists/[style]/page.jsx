"use client";
import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Sparkles, ArrowLeft, ArrowRight, ShieldCheck, CheckCircle2, Palette, Layers, Award } from "lucide-react";
import { MARKETPLACE_ARTISTS } from "@/data/artistsMarketplaceData";
import { ART_STYLES, matchArtistToStyle } from "../portraitStyles";
import ArtistSalonCard from "@/components/ArtistSalonCard";
import { subscribeLiveSync } from "@/lib/liveSync";

function DedicatedStylePageContent() {
  const params = useParams();
  const router = useRouter();
  const rawStyleParam = (params?.style || "").toString().toLowerCase();

  const [artistsList, setArtistsList] = useState(MARKETPLACE_ARTISTS);
  const [artStylesList, setArtStylesList] = useState(ART_STYLES);

  // Fetch real-time public artists and curated art styles from database and keep live-synced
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

  // Match the active style config
  const activeStyleConfig = useMemo(() => {
    return (
      artStylesList.find(
        (s) =>
          s.id.toLowerCase() === rawStyleParam ||
          s.name.toLowerCase() === rawStyleParam ||
          (rawStyleParam === "watercolors" && s.id === "watercolour") ||
          (rawStyleParam === "watercolor" && s.id === "watercolour")
      ) || artStylesList[0]
    );
  }, [rawStyleParam, artStylesList]);

  // Filter artists specializing in this style (who accept custom commissions)
  const filteredArtists = useMemo(() => {
    const commissionArtists = artistsList.filter((artist) => artist.acceptsCommissions !== false);
    if (!activeStyleConfig) return commissionArtists;
    return commissionArtists.filter((artist) => matchArtistToStyle(activeStyleConfig, artist));
  }, [artistsList, activeStyleConfig]);

  return (
    <div className="bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-notebook-ruled min-h-screen text-[#121110] dark:text-[#FAF8F5] pb-24 text-left">
      {/* 1. Header & Dedicated Medium Hero Banner */}
      <section className="w-full px-4 sm:px-10 lg:px-16 pt-20 sm:pt-28 pb-12 sm:pb-16 border-b border-[#E8E1D4] dark:border-[#2D2B26] bg-[#F4EFE6] dark:bg-[#181816] relative overflow-hidden">
        {/* Subtle Decorative Backdrop Image */}
        <div 
          className="absolute inset-0 opacity-15 dark:opacity-10 bg-cover bg-center pointer-events-none filter blur-xs"
          style={{ backgroundImage: `url(${activeStyleConfig.image})` }}
        />

        <div className="max-w-[1440px] mx-auto relative z-10 space-y-6">
          {/* Breadcrumbs & Back Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2 text-[#6F6A60] dark:text-[#A8A29E]">
              <Link href="/" className="hover:text-[#121110] dark:hover:text-[#FAF8F5] transition-colors">Home</Link>
              <span>/</span>
              <Link href="/commissions/portrait-artists" className="hover:text-[#121110] dark:hover:text-[#FAF8F5] transition-colors">Custom Artists</Link>
              <span>/</span>
              <span className="text-[#8C6D2B] dark:text-[#D8B772] font-bold">{activeStyleConfig.name}</span>
            </div>

            <Link
              href="/commissions/portrait-artists"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#FFFFFF] dark:bg-[#201E1A] border border-[#E8E1D4] dark:border-[#2D2B26] text-[#121110] dark:text-[#FAF8F5] hover:border-[#B99A5B] font-semibold transition-colors shadow-2xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#B99A5B]" />
              <span>Back to All Art Styles</span>
            </Link>
          </div>

          {/* Hero Content Grid (Photo card removed per spec) */}
          <div className="max-w-4xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#B99A5B]/15 border border-[#B99A5B]/30 rounded-full text-xs font-semibold tracking-widest text-[#8C6D2B] dark:text-[#D8B772] uppercase font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{activeStyleConfig.name} Medium Salon</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-[#171717] dark:text-[#FAF8F5] font-normal leading-[1.08] tracking-tight">
              {activeStyleConfig.name} Portrait Artists
            </h1>

            <p className="text-sm sm:text-lg text-[#8C6D2B] dark:text-[#D8B772] font-serif italic">
              {activeStyleConfig.tagline}
            </p>

            <p className="text-xs sm:text-sm text-[#4A463E] dark:text-[#D1C9BD] leading-relaxed font-sans max-w-2xl">
              Browse certified Indian masters specializing in bespoke {activeStyleConfig.name.toLowerCase()} portraits. Compare portfolios, explore benchmark rates, and reserve custom handmade commissions created directly from your personal reference photos.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <span className="px-3.5 py-1.5 bg-[#FAF8F5] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs font-mono font-bold text-[#121110] dark:text-[#FAF8F5] rounded-sm">
                {filteredArtists.length} Verified Master{filteredArtists.length === 1 ? "" : "s"} Available
              </span>
              <Link
                href="/let-us-find-your-artist"
                className="px-4 py-1.5 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border border-[#121110] text-xs font-mono font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <span>Need Guidance? Let Us Find Your Artist</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Style Switcher Pills Bar */}
      <section className="border-b border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FFFFFF] dark:bg-[#141412] sticky top-16 sm:top-20 z-30 shadow-2xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs font-mono">
          <span className="text-[#6F6A60] dark:text-[#A8A29E] uppercase tracking-wider text-[11px] shrink-0 font-bold mr-1">
            Art Styles:
          </span>

          <Link
            href="/commissions/portrait-artists"
            className="px-3 py-1.5 rounded-full border border-[#E8E1D4] dark:border-[#2D2B26] text-[#6F6A60] dark:text-[#A8A29E] hover:text-[#121110] dark:hover:text-[#FAF8F5] transition-colors shrink-0"
          >
            All Styles
          </Link>

          {artStylesList.map((style) => {
            const isActive = style.id.toLowerCase() === activeStyleConfig.id.toLowerCase();
            return (
              <Link
                key={style.id}
                href={`/commissions/portrait-artists/${style.id}`}
                className={`px-3.5 py-1.5 rounded-full font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                  isActive
                    ? "bg-[#B99A5B] text-[#121110] shadow-2xs border border-[#B99A5B]"
                    : "border border-[#E8E1D4] dark:border-[#2D2B26] text-[#6F6A60] dark:text-[#A8A29E] hover:text-[#121110] dark:hover:text-[#FAF8F5] hover:border-[#B99A5B]"
                }`}
              >
                <span>{style.name}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#121110] inline-block" />}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Filtered Artists Section */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 pt-10 sm:pt-14 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#B99A5B] font-bold">
              Specialized Masters Catalog
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] dark:text-[#FAF8F5] mt-1 font-semibold">
              {activeStyleConfig.name} Portrait Masters ({filteredArtists.length})
            </h2>
            <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A29E] mt-1">
              Select an artist below to read their story, view additional portfolio works, or commission your bespoke portrait.
            </p>
          </div>

          <Link
            href="/commissions/portrait-artists"
            className="text-xs font-mono text-[#8C6D2B] dark:text-[#D8B772] hover:underline uppercase tracking-wider self-start sm:self-auto cursor-pointer font-bold flex items-center gap-1"
          >
            <span>← Explore Other Mediums</span>
          </Link>
        </div>

        {/* Artists Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredArtists.map((artist) => (
            <div key={artist.id || artist.slug} className="h-full">
              <ArtistSalonCard artist={artist} />
            </div>
          ))}
        </div>

        {/* Fallback if no artist in this medium */}
        {filteredArtists.length === 0 && (
          <div className="py-16 text-center space-y-4 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-10 rounded-sm shadow-xs max-w-xl mx-auto">
            <p className="text-base text-[#6F6A60] dark:text-[#A8A29E] font-serif">
              New {activeStyleConfig.name} masters are currently undergoing atelier verification.
            </p>
            <div className="pt-2">
              <Link
                href="/commissions/portrait-artists"
                className="px-6 py-2.5 bg-[#B99A5B] text-[#121110] hover:bg-[#A38548] hover:text-[#FAF8F2] text-xs font-semibold uppercase tracking-wider rounded-sm shadow-xs cursor-pointer inline-block"
              >
                Browse All Artists
              </Link>
            </div>
          </div>
        )}

        {/* Trust Badges */}
        <div className="mt-16 pt-8 border-t border-[#E8E1D4] dark:border-[#2D2B26] grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[#6F6A60] dark:text-[#A8A29E]">
          <div className="flex items-center gap-3 p-4 bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md">
            <ShieldCheck className="w-5 h-5 text-[#B99A5B] shrink-0" />
            <div>
              <p className="font-bold text-[#121110] dark:text-[#FAF8F5]">Escrow Protected</p>
              <p className="text-[11px]">Funds released only upon your final preview approval.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md">
            <CheckCircle2 className="w-5 h-5 text-[#B99A5B] shrink-0" />
            <div>
              <p className="font-bold text-[#121110] dark:text-[#FAF8F5]">100% Genuine Handcrafted</p>
              <p className="text-[11px]">Archival artist-grade pigment, canvas, and linen.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md">
            <Award className="w-5 h-5 text-[#B99A5B] shrink-0" />
            <div>
              <p className="font-bold text-[#121110] dark:text-[#FAF8F5]">Direct Artisan Rates</p>
              <p className="text-[11px]">Fair pricing without intermediary art dealer markups.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function DedicatedStylePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#121110] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <DedicatedStylePageContent />
    </Suspense>
  );
}
