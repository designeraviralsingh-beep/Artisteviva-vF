"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Heart, 
  ShieldCheck, 
  Award, 
  ArrowRight, 
  UserCheck, 
  Palette, 
  Frame,
  CheckCircle2,
  Clock,
  Compass
} from "lucide-react";
import AboutWhatsUpSection from "@/components/AboutWhatsUpSection";
import { subscribeLiveSync } from "@/lib/liveSync";

export default function AboutPage() {
  const [homepageContent, setHomepageContent] = useState(null);
  const [publishedArtists, setPublishedArtists] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const loadAboutData = () => {
      Promise.all([
        fetch("/api/public/homepage-content", { cache: "no-store" })
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null),
        fetch("/api/public/artists", { cache: "no-store" })
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null),
      ]).then(([contentData, artistsData]) => {
        if (!isMounted) return;
        if (contentData?.success && contentData?.content) {
          setHomepageContent(contentData.content);
        }
        if (artistsData?.artists) {
          setPublishedArtists(artistsData.artists);
        }
      });
    };

    loadAboutData();
    const unsub = subscribeLiveSync(["homepage", "artists", "all"], loadAboutData);

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled text-[#171717] dark:text-[#FAF8F5] pb-24 text-left transition-colors">
      
      {/* ─────────────────────────────────────────────────────────────
          1. THE 3-TAB INTERACTIVE ABOUT SECTION
          (MAIN BIO, STORY with taped notes & arrows, WORK timeline)
      ────────────────────────────────────────────────────────────── */}
      <AboutWhatsUpSection 
        content={homepageContent?.about} 
        publishedArtists={publishedArtists} 
      />

      {/* ─────────────────────────────────────────────────────────────
          2. CORE ATELIER PILLARS & TRUST FOUNDATIONS
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 pt-16 sm:pt-20 border-t border-[#E8E1D4] dark:border-[#262420]">
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="tag-mustard text-[10px] tracking-wider uppercase font-mono">
              CURATORIAL STANDARDS
            </span>
            <span className="tag-mint text-[10px] tracking-wider uppercase font-mono">
              PAN-INDIA GUILD
            </span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#121110] dark:text-[#FAF8F5] tracking-tight">
            Built on Trust, Transparency &amp; Master Craft
          </h3>
          <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196] max-w-xl mx-auto mt-2 font-sans">
            Every portrait and fine-art piece commissioned through Artiste Viva meets strict archival museum benchmarks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {/* Card 1 */}
          <div className="bg-white/80 dark:bg-[#181816]/80 border-2 border-[#121110] p-6 rounded-xl shadow-[3px_3px_0px_#121110] hover:-translate-y-0.5 transition-all group">
            <div className="w-10 h-10 rounded-lg bg-[#FEF08A] border border-[#CA8A04] flex items-center justify-center mb-4 text-[#854D0E]">
              <UserCheck className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg font-bold text-[#121110] dark:text-[#FAF8F5] mb-2">
              Verified Artisans
            </h4>
            <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
              Every portraitist, sketcher, and sculptor undergoes comprehensive background verification and portfolio auditing before joining our collective.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white/80 dark:bg-[#181816]/80 border-2 border-[#121110] p-6 rounded-xl shadow-[3px_3px_0px_#121110] hover:-translate-y-0.5 transition-all group">
            <div className="w-10 h-10 rounded-lg bg-[#C7D2FE] border border-[#4338CA] flex items-center justify-center mb-4 text-[#3730A3]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg font-bold text-[#121110] dark:text-[#FAF8F5] mb-2">
              Escrow Protection
            </h4>
            <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
              Your commission funds are held safely in escrow and only disbursed to the artisan once you have personally reviewed and approved high-resolution photos of the finished piece.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white/80 dark:bg-[#181816]/80 border-2 border-[#121110] p-6 rounded-xl shadow-[3px_3px_0px_#121110] hover:-translate-y-0.5 transition-all group">
            <div className="w-10 h-10 rounded-lg bg-[#BBF7D0] border border-[#15803D] flex items-center justify-center mb-4 text-[#166534]">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg font-bold text-[#121110] dark:text-[#FAF8F5] mb-2">
              Archival Quality
            </h4>
            <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
              300gsm acid-free cotton papers, Belgian linen canvas, and non-yellowing protective coats ensure your artwork endures as an heirloom for generations.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-white/80 dark:bg-[#181816]/80 border-2 border-[#121110] p-6 rounded-xl shadow-[3px_3px_0px_#121110] hover:-translate-y-0.5 transition-all group">
            <div className="w-10 h-10 rounded-lg bg-[#FECDD3] border border-[#BE123C] flex items-center justify-center mb-4 text-[#9F1239]">
              <Heart className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg font-bold text-[#121110] dark:text-[#FAF8F5] mb-2">
              Direct Patronage
            </h4>
            <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
              By removing traditional gallery markups and middlemen, your commission directly sustains independent Indian master artists and keeps classical art traditions alive.
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. CALL TO ACTION: COMMISSION OR EXPLORE GALLERY
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 pt-16 sm:pt-20">
        <div className="relative rounded-2xl sm:rounded-3xl border-2 sm:border-3 border-[#121110] bg-[#FAF6EE] dark:bg-[#1A1816] p-8 sm:p-12 lg:p-16 text-center overflow-hidden shadow-[6px_6px_0px_#121110]">
          {/* Top Washi Tape Decoration */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#FEF08A]/90 border border-black/20 rounded-xs rotate-[-1deg] pointer-events-none" />

          <div className="max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2">
              <span className="tag-mustard text-[10px] uppercase font-mono">
                START A COMMISSION
              </span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#121110] dark:text-[#FAF8F5] tracking-tight">
              Bring Authentic Handmade Artistry Home
            </h3>
            <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196] leading-relaxed font-sans">
              Whether you want to transform a cherished family photo into an heirloom oil portrait or acquire an original signed gallery canvas, our atelier is ready to assist you.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                href="/commissions/portrait-artists"
                className="w-full sm:w-auto px-6 py-3 bg-[#B99A5B] hover:bg-[#A38344] text-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg border-2 border-[#121110] shadow-[3px_3px_0px_#121110] hover:-translate-y-0.5 transition-all inline-flex items-center justify-center gap-2"
              >
                <Palette className="w-4 h-4" />
                <span>Commission Custom Portrait</span>
              </Link>
              <Link
                href="/shop"
                className="w-full sm:w-auto px-6 py-3 bg-white dark:bg-[#262420] text-[#121110] dark:text-[#FAF8F5] hover:bg-[#F3EEDD] dark:hover:bg-[#302D28] font-mono text-xs font-black uppercase tracking-wider rounded-lg border-2 border-[#121110] shadow-[3px_3px_0px_#121110] hover:-translate-y-0.5 transition-all inline-flex items-center justify-center gap-2"
              >
                <Frame className="w-4 h-4" />
                <span>Browse Ready Artworks</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
