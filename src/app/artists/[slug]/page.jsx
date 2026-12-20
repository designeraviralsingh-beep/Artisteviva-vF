"use client";
import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Star,
  MapPin,
  ArrowRight,
  Share2,
  Phone,
  Palette,
  MessageSquarePlus,
  Clock,
} from "lucide-react";
import { MARKETPLACE_ARTISTS } from "@/data/artistsMarketplaceData";
import ReviewsSection from "@/components/ReviewsSection";
import { subscribeLiveSync } from "@/lib/liveSync";
import { useCurrency } from "@/context/CurrencyContext";

export default function ArtistProfilePage() {
  const params = useParams();
  const slug = params?.slug || params?.id;
  const { formatPrice, currency } = useCurrency();

  const initialMatch =
    MARKETPLACE_ARTISTS.find((a) => a.slug === slug || a.id === slug) || null;

  const [artist, setArtist] = useState(initialMatch);
  const [loading, setLoading] = useState(!initialMatch);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedWorkPhoto, setSelectedWorkPhoto] = useState(null);

  useEffect(() => {
    if (!slug) return;
    const loadArtist = () => {
      fetch(`/api/public/artists/${slug}`, { cache: "no-store" })
        .then(async (res) => {
          if (!res.ok) {
            setNotFound(true);
            setArtist(null);
            return;
          }
          const data = await res.json();
          if (data.success && data.artist) {
            setArtist(data.artist);
            setNotFound(false);
          } else {
            setNotFound(true);
          }
        })
        .catch(() => {
          if (!initialMatch) setNotFound(true);
        })
        .finally(() => {
          setLoading(false);
        });
    };

    loadArtist();
    return subscribeLiveSync(["artists", "all"], loadArtist);
  }, [slug]);

  // Authentic artwork images strictly from artist's portfolio & card artwork photos (exclude spotlight/cover, studio & profile avatar photos)
  const portfolioWorks = useMemo(() => {
    if (!artist) return [];

    const profileAndSpotlightImages = new Set(
      [artist.coverImage, artist.cover_image, artist.studioImage, artist.avatar]
        .filter((img) => typeof img === "string" && img.trim().length > 0)
    );

    const list = [];
    const seen = new Set();

    if (Array.isArray(artist.portfolio)) {
      artist.portfolio.forEach((item, idx) => {
        const img = typeof item === "string" ? item : item?.image;
        if (img && !profileAndSpotlightImages.has(img) && !seen.has(img)) {
          seen.add(img);
          list.push({
            id: typeof item === "object" && item?.id ? item.id : `port_${idx + 1}`,
            title: typeof item === "object" && item?.title ? item.title : `Original Piece #${list.length + 1}`,
            image: img,
          });
        }
      });
    }

    if (Array.isArray(artist.cardPhotos)) {
      artist.cardPhotos.forEach((img, idx) => {
        if (img && typeof img === "string" && !profileAndSpotlightImages.has(img) && !seen.has(img)) {
          seen.add(img);
          list.push({
            id: `card_${idx + 1}`,
            title: `${artist.name} Exhibition #${list.length + 1}`,
            image: img,
          });
        }
      });
    }

    return list;
  }, [artist]);

  if (loading) {
    return (
      <main className="w-full bg-[#FAF9F6] dark:bg-[#0D0D0D] text-[#121110] dark:text-[#FAF8F5] min-h-[70vh] flex flex-col items-center justify-center p-4 text-center space-y-4">
        <div className="w-9 h-9 border-3 border-[#121110] dark:border-[#FACC15] border-t-transparent rounded-full animate-spin" />
        <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#6F6A60] dark:text-[#C5BFB5]">
          Loading Artist Archive...
        </span>
      </main>
    );
  }

  if (notFound || !artist) {
    return (
      <main className="w-full bg-[#FAF9F6] dark:bg-[#0D0D0D] text-[#121110] dark:text-[#FAF8F5] min-h-[70vh] flex flex-col items-center justify-center p-4 text-center space-y-5">
        <div className="max-w-md w-full p-6 sm:p-8 bg-white dark:bg-[#181816] border border-[#121110]/20 dark:border-[#FAF8F5]/20 text-center space-y-4 shadow-sm">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#B99A5B] font-bold block">
            EXHIBITION NOT AVAILABLE
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl text-[#121110] dark:text-[#FAF8F5]">
            Artist Profile Unavailable
          </h1>
          <p className="text-xs text-[#6F6A60] dark:text-[#C5BFB5] leading-relaxed">
            This artist profile is currently unpublished or pending curation. Only verified master artists are publicly visible.
          </p>
          <div className="pt-2">
            <Link
              href="/commissions/portrait-artists"
              className="px-6 py-2.5 bg-[#121110] hover:bg-black text-[#FAF8F5] dark:bg-[#FACC15] dark:hover:bg-[#EAB308] dark:text-[#121110] text-xs font-mono font-bold uppercase tracking-widest inline-flex items-center gap-2 transition-all"
            >
              <span>Explore All Artists</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Name splitting for editorial stacked typography (e.g. "Henri / Matisse")
  const nameParts = (artist.name || "Master Artist").trim().split(" ");
  const firstName = nameParts[0] || artist.name;
  const lastName = nameParts.slice(1).join(" ") || "";

  // Pricing entries displayed exactly as entered
  const customSizesAndRates = artist.sizesAndRates
    ? artist.sizesAndRates
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
    : [
        'A4 (8" × 10") – ₹1,800',
        'A3 (12" × 16") – ₹3,060',
        'A2 (16" × 20") – ₹5,040',
      ];

  const isAvailable = artist.availableForCommissions !== false;
  const acceptsCommissions = artist.acceptsCommissions !== false;
  const queueDays = Number(artist.waitlistDays) > 0 ? Number(artist.waitlistDays) : 7;
  const mainPortrait = artist.avatar || artist.coverImage;
  const hasArtistReviews = Number(artist.reviewsCount || 0) > 0 && Number(artist.rating || 0) > 0;
  const formatRateEntry = (entry) => {
    if (currency === "INR" || typeof entry !== "string") return entry;
    return entry.replace(/₹\s?([\d,]+)/g, (_m, num) => formatPrice(Number(num.replace(/,/g, ""))));
  };

  return (
    <main className="w-full bg-[#FAF9F6] dark:bg-[#0D0D0D] text-[#121110] dark:text-[#FAF8F5] min-h-screen text-left pb-36 sm:pb-32 overflow-x-hidden selection:bg-[#FACC15] selection:text-[#121110]">
      {/* ─────────────────────────────────────────────────────────────
          EDITORIAL HERO: Optimized for both Phone Screens & Desktop
          Inspired directly by the Henri Matisse Editorial Reference
      ────────────────────────────────────────────────────────────── */}
      <section className="relative w-full border-b border-[#121110]/15 dark:border-[#FAF8F5]/15 pt-5 sm:pt-10 pb-10 sm:pb-16 overflow-hidden bg-[#FAF9F6] dark:bg-[#0D0D0D]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14">
          
          {/* Top Editorial Nav Strip */}
          <div className="flex items-center justify-between pb-4 sm:pb-8 border-b border-[#121110]/10 dark:border-[#FAF8F5]/10">
            {/* Top Left: "ART GALLERY" / "ARTISTE VIVA" */}
            <div className="space-y-0.5 sm:space-y-1">
              <span className="font-mono text-[11px] sm:text-xs font-black tracking-[0.25em] uppercase text-[#121110] dark:text-[#FAF8F5] block">
                ART GALLERY
              </span>
              <div className="w-7 sm:w-9 h-0.5 bg-[#121110] dark:bg-[#FAF8F5]" />
            </div>

            {/* Top Right: Nav Links / Share */}
            <div className="flex items-center gap-3 sm:gap-6 text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-[#121110]/80 dark:text-[#FAF8F5]/80">
              <a href="#about-artist" className="hover:text-[#B99A5B] transition-colors hidden md:inline-block">
                About
              </a>
              {acceptsCommissions && (
                <a href="#atelier-rates" className="hover:text-[#B99A5B] transition-colors hidden md:inline-block">
                  Rates
                </a>
              )}
              <a href="#artist-work-photos" className="hover:text-[#B99A5B] transition-colors hidden md:inline-block">
                Works
              </a>
              <a href="#collector-reviews" className="hover:text-[#B99A5B] transition-colors hidden md:inline-block">
                Reviews
              </a>
              <button
                onClick={handleShare}
                className="hover:text-[#B99A5B] transition-colors inline-flex items-center gap-1.5 cursor-pointer font-bold px-2.5 py-1 bg-white/80 dark:bg-white/5 border border-[#121110]/15 dark:border-[#FAF8F5]/15 rounded-xs"
              >
                <Share2 className="w-3 h-3 text-[#B99A5B]" />
                <span>{copied ? "COPIED" : "SHARE"}</span>
              </button>
              <a
                href="#collector-reviews"
                className="hover:text-[#B99A5B] transition-colors inline-flex items-center gap-1.5 cursor-pointer font-bold px-2.5 py-1 bg-white/80 dark:bg-white/5 border border-[#121110]/15 dark:border-[#FAF8F5]/15 rounded-xs"
                title="Write or view collector reviews"
              >
                <MessageSquarePlus className="w-3 h-3 text-[#B99A5B]" />
                <span>REVIEW</span>
              </a>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────
              MOBILE HEADER (Phone only: < lg)
              Ensures the artist's name, style, and city are visible FIRST on phone
          ────────────────────────────────────────────────────────── */}
          <div className="lg:hidden pt-5 pb-2 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono tracking-widest uppercase text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
                <MapPin className="w-3 h-3 text-[#B99A5B]" />
                <span>{artist.city?.toUpperCase()}{artist.state ? `, ${artist.state?.toUpperCase()}` : ""}</span>
              </div>
              <div className="flex items-center gap-2">
                {hasArtistReviews && (
                  <span className="text-[10px] font-mono text-[#8C6D2B] dark:text-[#D8B772] flex items-center gap-1">
                    <Star className="w-3 h-3 fill-[#FACC15] text-[#FACC15]" />
                    <span>{Number(artist.rating).toFixed(1)} ({artist.reviewsCount || 0})</span>
                  </span>
                )}
                <button
                  onClick={handleShare}
                  className="hover:text-[#B99A5B] transition-colors inline-flex items-center gap-1 cursor-pointer font-bold px-2 py-0.5 bg-white/80 dark:bg-white/5 border border-[#121110]/15 dark:border-[#FAF8F5]/15 rounded-xs text-[10px]"
                >
                  <Share2 className="w-2.5 h-2.5 text-[#B99A5B]" />
                  <span>{copied ? "COPIED" : "SHARE"}</span>
                </button>
                <a
                  href="#collector-reviews"
                  className="hover:text-[#B99A5B] transition-colors inline-flex items-center gap-1 cursor-pointer font-bold px-2 py-0.5 bg-white/80 dark:bg-white/5 border border-[#121110]/15 dark:border-[#FAF8F5]/15 rounded-xs text-[10px]"
                >
                  <MessageSquarePlus className="w-2.5 h-2.5 text-[#B99A5B]" />
                  <span>REVIEW</span>
                </a>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#121110] dark:text-[#FAF8F5] leading-tight tracking-tight">
                <span>{firstName}</span>{" "}
                {lastName && <span className="font-semibold">{lastName}</span>}
              </h1>

              <div className="shrink-0">
                <span className="font-mono text-xs font-black tracking-widest text-[#121110] dark:text-[#FAF8F5] uppercase px-1.5 py-0.5 bg-[#FACC15]/30 border-b-2 border-[#FACC15]">
                  {artist.styles?.[0] ? artist.styles[0].toUpperCase() : "ART"}
                </span>
              </div>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────
              HERO GRID
              Phone: Stacks [Silhouette] -> [Quote] -> [Buttons]
              Desktop: 3 Columns [Quote] | [Silhouette] | [Name & Buttons]
          ────────────────────────────────────────────────────────── */}
          <div className="pt-4 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            
            {/* LEFT COLUMN (Desktop: Quote & Report | Phone: Below Silhouette) */}
            <div className="lg:col-span-3 space-y-6 order-2 lg:order-1 pt-2 lg:pt-0">
              <div className="space-y-1.5 sm:space-y-2">
                <span className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#121110] dark:text-[#FAF8F5] block leading-none select-none font-bold">
                  “
                </span>
                <div className="font-serif text-2xl sm:text-3xl lg:text-5xl font-black text-[#121110] dark:text-[#FAF8F5] leading-[0.95] tracking-tighter uppercase -mt-2">
                  {artist.portraitTypes?.[0] ? (
                    <>
                      <span>{artist.portraitTypes[0].split(" ")[0]}</span><br />
                      <span>{artist.portraitTypes[0].split(" ").slice(1).join(" ") || "PORTRAIT"}</span><br />
                      <span>LEGACY... „</span>
                    </>
                  ) : (
                    <>
                      <span>SAY</span><br />
                      <span>MY</span><br />
                      <span>NAME... „</span>
                    </>
                  )}
                </div>
              </div>

              {/* Sub-label: "{STYLE} REPORT" with bold black underline */}
              <div className="pt-2 sm:pt-4 space-y-1 sm:space-y-1.5">
                <div className="font-mono text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#121110] dark:text-[#FAF8F5]">
                  {artist.styles?.[0] ? `${artist.styles[0].toUpperCase()} REPORT` : "FINE ART REPORT"}
                </div>
                <div className="w-14 sm:w-16 h-1 bg-[#121110] dark:bg-[#FAF8F5]" />
                <p className="text-[11px] text-[#6F6A60] dark:text-[#C5BFB5] font-sans pt-1 leading-relaxed">
                  {artist.bestFor || "Independent Indian Master Portraiture"}
                </p>
              </div>

              {/* Quick Specs */}
              {artist.turnaroundDays && (
                <div className="text-[10px] sm:text-[11px] font-mono text-[#8C6D2B] dark:text-[#D8B772] uppercase tracking-wider">
                  ⚡ {artist.turnaroundDays} Days Atelier Completion
                </div>
              )}
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2.5 py-1 bg-white dark:bg-[#181816] border border-[#121110]/15 dark:border-[#FAF8F5]/15 rounded-xs text-[#121110] dark:text-[#FAF8F5]">
                {hasArtistReviews ? (
                  <>
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    <span>{Number(artist.rating).toFixed(1)} Rating ({artist.reviewsCount} {artist.reviewsCount === 1 ? "review" : "reviews"})</span>
                  </>
                ) : (
                  <span className="text-[#6F6A60] dark:text-[#A8A196] font-normal">No reviews yet</span>
                )}
              </div>
            </div>

            {/* CENTER COLUMN: Hero Card Featuring the Artist's Requested Cover Photo (Item 38) */}
            <div className="lg:col-span-5 flex justify-center order-1 lg:order-2 w-full">
              <div className="relative w-full max-w-[280px] xs:max-w-[310px] sm:max-w-[360px] md:max-w-[390px] select-none mx-auto mb-8 sm:mb-6">
                
                {/* Hero Cover Photo Frame */}
                <div className="relative w-full aspect-[4/5] rounded-[24px] sm:rounded-[32px] overflow-hidden border-2 sm:border-3 border-[#121110] dark:border-[#FAF8F5] bg-white dark:bg-[#181816] shadow-xl sm:shadow-2xl">
                  <img
                    src={artist.coverImage || artist.cover_image || artist.avatar || mainPortrait}
                    alt={artist.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex items-end p-4 sm:p-5">
                    <div>
                      <span className="text-[10px] font-mono text-[#FACC15] uppercase tracking-wider block font-bold">
                        {artist.specialty || artist.styles?.[0] || "Master Artist"}
                      </span>
                      <p className="font-serif text-lg sm:text-xl text-white font-bold leading-tight">
                        {artist.name}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Delicate 100% Original Badge Stamp */}
                <div className="absolute -bottom-7 right-3 sm:-bottom-7 sm:-right-2 z-20 bg-[#FACC15] text-[#121110] border-2 border-[#121110] px-2.5 py-0.5 sm:px-3 sm:py-1 font-mono text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-md rotate-[-2deg]">
                  100% HANDMADE
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (Desktop: Name & CTAs | Phone: Action Buttons) */}
            <div className="lg:col-span-3 space-y-4 sm:space-y-6 order-3">
              
              {/* Desktop Only: Stacked Artist Name & Gold Accent Bar */}
              <div className="hidden lg:block space-y-1">
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-[#121110] dark:text-[#FAF8F5] leading-[0.92] tracking-tighter">
                  <span className="block">{firstName}</span>
                  {lastName && <span className="block font-semibold">{lastName}</span>}
                </h1>
                <div className="w-20 h-1.5 bg-[#FACC15] mt-3" />
              </div>

              {/* Desktop Only: Bold "ART" / Style Tag with Yellow Accent Bar */}
              <div className="hidden lg:block pt-2">
                <div className="inline-block">
                  <span className="font-mono text-xl sm:text-2xl font-black tracking-widest text-[#121110] dark:text-[#FAF8F5] uppercase">
                    {artist.styles?.[0] ? artist.styles[0].toUpperCase() : "ART"}
                  </span>
                  <div className="w-full h-1 bg-[#FACC15] mt-0.5" />
                </div>
              </div>

              {/* Desktop Only: City Location Stamp */}
              <div className="hidden lg:block pt-2 space-y-0.5">
                <div className="font-mono text-base sm:text-lg font-black tracking-[0.3em] uppercase text-[#121110] dark:text-[#FAF8F5]">
                  {artist.city?.toUpperCase()}
                </div>
                <div className="text-[10px] font-mono text-[#8C6D2B] dark:text-[#D8B772] tracking-wider uppercase font-semibold">
                  {artist.state || "INDIA"}
                </div>
              </div>

              {/* Direct Conversion Actions (Full-width, thumb-friendly touch targets) */}
              <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row lg:flex-col gap-3">
                {acceptsCommissions ? (
                  <>
                    {/* Availability / Queue Status Pill */}
                    <div
                      className={`px-3 py-2 rounded-xs border text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-2 ${
                        isAvailable
                          ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                          : "bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300"
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${isAvailable ? "bg-emerald-600" : "bg-amber-600"}`} />
                      <span>{isAvailable ? "Commissions Open" : `Queue – ${queueDays} Days`}</span>
                    </div>

                    <Link
                      href={`/request-a-quote?artist=${artist.slug}`}
                      className="w-full min-h-[46px] py-3.5 px-6 bg-[#121110] hover:bg-black text-[#FAF8F5] dark:bg-[#FACC15] dark:hover:bg-[#EAB308] dark:text-[#121110] font-mono text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-md active:scale-95 text-center cursor-pointer"
                    >
                      <span>{isAvailable ? "Request a Commission" : "Join Queue & Request Commission"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    {/* Queue Explanation for Customers */}
                    <div className="p-3 bg-[#FAF6EE] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-xs text-[11px] text-[#4A463E] dark:text-[#D1C9BD] space-y-1 text-left">
                      <div className="flex items-center gap-1.5 font-mono font-bold text-[#8C6D2B] dark:text-[#D8B772] uppercase text-[10px]">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>What Does Queue Mean?</span>
                      </div>
                      <p className="leading-relaxed">
                        {!isAvailable
                          ? `${artist.name} is currently finishing ongoing commissions (Queue – ${queueDays} Days). You can join the queue today, and the artist will start working on your project immediately after completing their ongoing projects.`
                          : "When an artist is busy with ongoing commissions, their status switches to Queue – X Days. Customers can still join the queue to reserve their slot, and the artist begins work immediately after completing ongoing projects."}
                      </p>
                    </div>

                    {/* Need help with the order? (Replaces WhatsApp - Item 40) */}
                    <Link
                      href="/contact"
                      className="w-full min-h-[42px] py-2.5 px-4 bg-white dark:bg-[#181816] hover:bg-[#FAF8F2] dark:hover:bg-[#201E1A] text-[#121110] dark:text-[#FAF8F5] font-mono text-xs font-semibold uppercase tracking-wider border border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] transition-all flex items-center justify-center gap-2 cursor-pointer text-center"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#B99A5B]" />
                      <span>Need help with the order?</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/contact"
                      className="w-full min-h-[46px] py-3.5 px-6 bg-[#121110] hover:bg-black text-[#FAF8F5] dark:bg-[#FACC15] dark:hover:bg-[#EAB308] dark:text-[#121110] font-mono text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-md active:scale-95 text-center cursor-pointer"
                    >
                      <span>Inquire About Original Works</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Link
                      href="/shop"
                      className="w-full min-h-[42px] py-2.5 px-4 bg-white dark:bg-[#181816] hover:bg-[#FAF8F2] dark:hover:bg-[#201E1A] text-[#121110] dark:text-[#FAF8F5] font-mono text-xs font-semibold uppercase tracking-wider border border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] transition-all flex items-center justify-center gap-2 cursor-pointer text-center"
                    >
                      <span>Explore Shop Collection</span>
                    </Link>
                  </>
                )}
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          LOWER EDITORIAL SPREADS:
          Phone-optimized card padding (p-4 sm:p-8 lg:p-12)
          No horizontal overflow, pristine typography scale
      ────────────────────────────────────────────────────────────── */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 lg:px-14 pt-8 sm:pt-16 space-y-10 sm:space-y-20">
        {/* ─────────────────────────────────────────────────────────
            01 // ABOUT THE ARTIST (#about-artist)
        ────────────────────────────────────────────────────────── */}
        <section
          id="about-artist"
          className="bg-white dark:bg-[#141412] border border-[#121110]/15 dark:border-[#FAF8F5]/15 p-4 sm:p-8 lg:p-12 shadow-sm space-y-5 sm:space-y-7 relative overflow-hidden"
        >
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-[#6F6A60] dark:text-[#C5BFB5] border-b border-[#121110]/10 dark:border-[#FAF8F5]/10 pb-2.5">
            <span>ARTIST DOSSIER // BIOGRAPHY</span>
            <span>ISSUE #04</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="space-y-1">
                <span className="font-mono text-xs font-bold text-[#8C6D2B] dark:text-[#D8B772] uppercase tracking-widest block">
                  01 // ABOUT THE ARTIST
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black text-[#121110] dark:text-[#FAF8F5] tracking-tight uppercase">
                  About {artist.name}
                </h2>
              </div>

              <div className="p-4 sm:p-6 bg-[#FAF9F6] dark:bg-[#1C1A17] border-l-4 border-[#B99A5B] rounded-r-sm">
                <p className="text-sm sm:text-base text-[#121110] dark:text-[#FAF8F5] leading-relaxed font-sans whitespace-pre-line">
                  {artist.bio?.trim() ||
                    `${artist.name} is an independent verified Indian fine artist based in ${artist.city || "India"}, creating handcrafted original works from photographs and direct commissions.`}
                </p>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="p-3.5 bg-[#FAF9F6] dark:bg-[#1C1A17] border border-[#121110]/10 dark:border-[#FAF8F5]/10 space-y-0.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] font-semibold block">
                  Studio Location
                </span>
                <p className="font-serif text-sm text-[#121110] dark:text-[#FAF8F5] font-medium">
                  {artist.city || "India"}
                  {artist.state ? `, ${artist.state}` : ""}
                </p>
              </div>

              {Array.isArray(artist.mediums) && artist.mediums.length > 0 && (
                <div className="p-3.5 bg-[#FAF9F6] dark:bg-[#1C1A17] border border-[#121110]/10 dark:border-[#FAF8F5]/10 space-y-0.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] font-semibold block">
                    Primary Mediums
                  </span>
                  <p className="font-serif text-sm text-[#121110] dark:text-[#FAF8F5] font-medium">
                    {artist.mediums.join(", ")}
                  </p>
                </div>
              )}

              {artist.artworkSurfaces && (
                <div className="p-3.5 bg-[#FAF9F6] dark:bg-[#1C1A17] border border-[#121110]/10 dark:border-[#FAF8F5]/10 space-y-0.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] font-semibold block">
                    Artwork Surfaces
                  </span>
                  <p className="font-serif text-sm text-[#121110] dark:text-[#FAF8F5] font-medium">
                    {Array.isArray(artist.artworkSurfaces)
                      ? artist.artworkSurfaces.join(", ")
                      : artist.artworkSurfaces}
                  </p>
                </div>
              )}

              {artist.bestFor && (
                <div className="p-3.5 bg-[#FAF9F6] dark:bg-[#1C1A17] border border-[#121110]/10 dark:border-[#FAF8F5]/10 space-y-0.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] font-semibold block">
                    Signature Focus
                  </span>
                  <p className="font-serif text-sm text-[#121110] dark:text-[#FAF8F5] font-medium">
                    {artist.bestFor}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────
            RATES & SPECIMEN (#atelier-rates)
        ────────────────────────────────────────────────────────── */}
        {acceptsCommissions && (
        <section id="atelier-rates" className="bg-white dark:bg-[#141412] border border-[#121110]/15 dark:border-[#FAF8F5]/15 p-4 sm:p-8 lg:p-12 shadow-sm space-y-6 sm:space-y-8 relative overflow-hidden">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-[#6F6A60] dark:text-[#C5BFB5] border-b border-[#121110]/10 dark:border-[#FAF8F5]/10 pb-2.5 relative z-10">
            <span>TRANSPARENT PRICING // RATE CARD</span>
            <span>ISSUE #04</span>
          </div>

          <div className="space-y-4 sm:space-y-6 relative z-10">
            
            {/* Header & Rate Matrix */}
            <div className="space-y-4 sm:space-y-6">
              <div className="space-y-1">
                <span className="font-mono text-xs font-bold text-[#8C6D2B] dark:text-[#D8B772] uppercase tracking-widest block">
                  02 // DIRECT PRICING
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black text-[#121110] dark:text-[#FAF8F5] tracking-tight uppercase">
                  Sizes &amp; Rates
                </h3>
                <p className="text-xs text-[#6F6A60] dark:text-[#C5BFB5] font-sans">
                  Transparent benchmark pricing set by {artist.name}. Zero platform markups.
                </p>
              </div>

              {/* Artistic Styles Badge */}
              {artist.styles && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="p-3 bg-[#FAF9F6] dark:bg-[#1C1A17] border border-[#121110]/10 dark:border-[#FAF8F5]/10 space-y-0.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] font-semibold flex items-center gap-1.5">
                      <Palette className="w-3 h-3" />
                      <span>Artistic Styles</span>
                    </span>
                    <p className="font-serif text-xs sm:text-sm text-[#121110] dark:text-[#FAF8F5] font-medium">
                      {artist.styles.join(", ")}
                    </p>
                  </div>
                </div>
              )}

              {/* Size & Rate Table (Clean phone-friendly rows) */}
              <div className="space-y-2 pt-1">
                <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#121110] dark:text-[#FAF8F5] font-bold block">
                  Commission Benchmark Matrix:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                  {customSizesAndRates.map((entry, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 sm:p-3 bg-[#FAF9F6] dark:bg-[#1C1A17] border border-[#121110]/15 dark:border-[#FAF8F5]/15 flex items-center justify-between text-xs font-serif font-bold text-[#121110] dark:text-[#FAF8F5]"
                    >
                      <span>{formatRateEntry(entry)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </section>
        )}

        {/* ─────────────────────────────────────────────────────────
            Artist Work Photos (#artist-work-photos)
        ────────────────────────────────────────────────────────── */}
        {portfolioWorks.length > 0 && (
        <section id="artist-work-photos" className="bg-white dark:bg-[#141412] border border-[#121110]/15 dark:border-[#FAF8F5]/15 p-4 sm:p-8 lg:p-12 shadow-sm space-y-5 sm:space-y-7">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-[#6F6A60] dark:text-[#C5BFB5] border-b border-[#121110]/10 dark:border-[#FAF8F5]/10 pb-2.5">
            <span>ARTIST WORK // SELECTED WORKS</span>
            <span>{portfolioWorks.length} {portfolioWorks.length === 1 ? "PIECE" : "PIECES"}</span>
          </div>

          <div className="space-y-1">
            <span className="font-mono text-xs font-bold text-[#8C6D2B] dark:text-[#D8B772] uppercase tracking-widest block">
              03 // STUDIO ARCHIVE
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-black text-[#121110] dark:text-[#FAF8F5] tracking-tight uppercase">
              Artist Work Photos
            </h3>
            <p className="text-xs text-[#6F6A60] dark:text-[#C5BFB5] font-sans">
              Handcrafted works and portrait studies created by {artist.name}. Tap any piece to inspect closer.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {portfolioWorks.map((work, idx) => (
              <button
                key={work.id || idx}
                type="button"
                onClick={() => setSelectedWorkPhoto(work)}
                className="group text-left bg-[#FAF9F6] dark:bg-[#1C1A17] border border-[#121110]/15 dark:border-[#FAF8F5]/15 rounded-lg overflow-hidden shadow-xs hover:border-[#B99A5B] transition-all cursor-pointer flex flex-col"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100 dark:bg-[#181816]">
                  <img
                    src={work.image}
                    alt={work.title || `${artist.name} artwork ${idx + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-2 sm:p-2.5 border-t border-[#121110]/10 dark:border-[#FAF8F5]/10">
                  <p className="font-serif text-[11px] sm:text-xs font-semibold text-[#121110] dark:text-[#FAF8F5] truncate">
                    {work.title || `Original Work #${idx + 1}`}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {selectedWorkPhoto && (
            <div
              onClick={() => setSelectedWorkPhoto(null)}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-xl max-w-xl w-full overflow-hidden shadow-2xl"
              >
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
                  <span className="font-serif text-sm font-bold text-[#121110] dark:text-[#FAF8F5] truncate">
                    {selectedWorkPhoto.title || `${artist.name} Artwork`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedWorkPhoto(null)}
                    className="px-2.5 py-1 text-xs font-mono uppercase font-bold text-[#6F6A60] dark:text-[#C5BFB5] hover:text-[#121110] dark:hover:text-white cursor-pointer"
                  >
                    Close ✕
                  </button>
                </div>
                <div className="bg-black/5 dark:bg-black/40 flex items-center justify-center max-h-[75vh] overflow-hidden">
                  <img
                    src={selectedWorkPhoto.image}
                    alt={selectedWorkPhoto.title || artist.name}
                    className="max-h-[75vh] w-auto object-contain"
                  />
                </div>
              </div>
            </div>
          )}
        </section>
        )}

        {/* ─────────────────────────────────────────────────────────
            Collector Reviews & Testimonials
        ────────────────────────────────────────────────────────── */}
        <section id="collector-reviews" className="bg-white dark:bg-[#141412] border border-[#121110]/15 dark:border-[#FAF8F5]/15 p-4 sm:p-8 lg:p-12 shadow-sm space-y-6 sm:space-y-8">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-[#6F6A60] dark:text-[#C5BFB5] border-b border-[#121110]/10 dark:border-[#FAF8F5]/10 pb-2.5">
            <span>VERIFIED REVIEWS // PATRON EXPERIENCES</span>
            <span>ISSUE #04</span>
          </div>

          {/* Featured Pull Quote */}
          {artist.featuredReview && (
            <div className="p-4 sm:p-6 bg-[#FAF9F6] dark:bg-[#1C1A17] border-l-4 border-[#FACC15] space-y-2">
              <span className="font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#8C6D2B] dark:text-[#D8B772] block">
                ★ FEATURED COLLECTOR REVIEW
              </span>
              <p className="font-serif italic text-base sm:text-lg text-[#121110] dark:text-[#FAF8F5] leading-relaxed">
                “{artist.featuredReview}”
              </p>
              {artist.reviewerName && (
                <span className="text-[11px] sm:text-xs font-mono font-bold text-[#8C6D2B] dark:text-[#D8B772] block">
                  — {artist.reviewerName}
                </span>
              )}
            </div>
          )}

          {/* Integrated Reviews Section */}
          <ReviewsSection
            targetType="artist"
            targetId={artist.id}
            targetSlug={artist.slug}
            targetTitle={artist.name}
            heading={`Collector Reviews for ${artist.name}`}
            subheading={`Verified reviews and unboxing photographs submitted by patrons who commissioned portraits from ${artist.name}.`}
          />
        </section>

      </div>

      {/* ─────────────────────────────────────────────────────────────
          PHONE STICKY BAR: Docks cleanly at bottom-[60px] above MobileBottomNav
          Allows immediate commission request with zero UI obstruction
      ────────────────────────────────────────────────────────────── */}
      <aside
        aria-label="Sticky Commission Action"
        className="lg:hidden fixed bottom-[60px] left-0 right-0 z-30 bg-[#FAF9F6]/95 dark:bg-[#121110]/95 backdrop-blur-md border-t border-[#121110]/15 dark:border-[#FAF8F5]/15 px-3 py-2 flex items-center justify-between shadow-2xl"
      >
        <div className="flex items-center gap-2 min-w-0 pr-2">
          {mainPortrait && (
            <img
              src={mainPortrait}
              alt={artist.name}
              className="w-8 h-8 rounded-full object-cover border border-[#121110] dark:border-[#FAF8F5] shrink-0"
            />
          )}
          <div className="truncate">
            <span className="text-xs font-serif font-bold text-[#121110] dark:text-[#FAF8F5] block leading-tight truncate">
              {artist.name}
            </span>
            <span className="text-[10px] text-[#8C6D2B] dark:text-[#D8B772] font-mono block truncate">
              {acceptsCommissions
                ? `${isAvailable ? "Commissions Open" : `Queue – ${queueDays} Days`} • ${artist.turnaroundDays || 7}d Turnaround`
                : `Studio Profile • ${artist.city || "India"}`}
            </span>
          </div>
        </div>
        <Link
          href={acceptsCommissions ? `/request-a-quote?artist=${artist.slug}` : "/contact"}
          className="shrink-0 px-4 py-2 bg-[#121110] hover:bg-black text-[#FAF8F5] dark:bg-[#FACC15] dark:text-[#121110] text-xs font-mono font-bold uppercase tracking-wider shadow-md active:scale-95"
        >
          {acceptsCommissions ? "Commission" : "Inquire"}
        </Link>
      </aside>
    </main>
  );
}
