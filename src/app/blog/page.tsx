"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { 
  Search, 
  Clock, 
  Calendar, 
  ArrowRight, 
  BookOpen, 
  Sparkles, 
  Tag, 
  User, 
  ChevronRight,
  Filter
} from "lucide-react";
import { getAllBlogPosts, getBlogCategories, type BlogPost } from "@/lib/blogData";

export default function BlogIndexPage() {
  const allPosts = useMemo(() => getAllBlogPosts(), []);
  const categories = useMemo(() => ["All", ...getBlogCategories()], []);

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredPosts = useMemo(() => {
    return allPosts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" || post.category === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        post.author.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [allPosts, selectedCategory, searchQuery]);

  // Featured article is the first featured post or first post overall
  const heroPost = useMemo(() => {
    return allPosts.find((p) => p.featured) || allPosts[0];
  }, [allPosts]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled text-[#121110] dark:text-[#FAF8F5] pb-24 text-left transition-colors">
      
      {/* ─────────────────────────────────────────────────────────────
          1. EDITORIAL HEADER BANNER
      ────────────────────────────────────────────────────────────── */}
      <section className="relative bg-[#FAF6EE] dark:bg-[#151412] border-b border-[#E8E1D4] dark:border-[#262420] pt-12 sm:pt-16 pb-12 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10 text-center">
          
          {/* Curatorial Coordinates */}
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="bg-[#B99A5B] text-[#121110] font-mono text-[10px] sm:text-xs font-black uppercase px-3.5 py-1 rounded-full border border-[#121110] shadow-2xs">
              THE ATELIER JOURNAL
            </span>
            <span className="bg-[#FEF08A] text-[#854D0E] font-mono text-[10px] sm:text-xs font-black uppercase px-3.5 py-1 rounded-full border border-[#CA8A04] shadow-2xs">
              VOICES FROM THE EASEL
            </span>
          </div>

          {/* Heading */}
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal text-[#121110] dark:text-[#FAF8F5] tracking-tight uppercase leading-none select-none">
            Artiste Viva Blog
          </h1>

          {/* Subheading */}
          <p className="font-handwritten text-xl sm:text-2xl text-[#B99A5B] font-bold mt-2 sm:mt-3 mb-2 select-none">
            Stories, studio techniques &amp; collector guides from Indian master artists.
          </p>

          <p className="text-xs sm:text-sm md:text-base text-[#4A463E] dark:text-[#D1C9BD] max-w-2xl mx-auto font-sans leading-relaxed">
            Explore deep dives into traditional oil glazing, charcoal chiaroscuro, archival conservation in Indian climates, and generational miniature painting traditions.
          </p>

          {/* Search Bar */}
          <div className="mt-8 max-w-xl mx-auto">
            <div className="relative flex items-center bg-white dark:bg-[#1A1816] border-2 border-[#121110] dark:border-[#3D3A32] rounded-full px-4 py-2.5 shadow-[4px_4px_0px_#121110] dark:shadow-[4px_4px_0px_#B99A5B]">
              <Search className="w-4 h-4 text-[#B99A5B] shrink-0 mr-3" />
              <input
                type="text"
                placeholder="Search articles by technique, medium, or artist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs sm:text-sm text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-xs text-[#8C857B] hover:text-[#121110] dark:hover:text-white px-2 py-0.5 rounded cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. FEATURED HERO ARTICLE (IF NOT SEARCHING)
      ────────────────────────────────────────────────────────────── */}
      {!searchQuery && selectedCategory === "All" && heroPost && (
        <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 pt-10 pb-6">
          <div className="bg-white/90 dark:bg-[#181816]/90 border-2 sm:border-3 border-[#121110] dark:border-[#3D3A32] rounded-2xl overflow-hidden shadow-[6px_6px_0px_#121110] dark:shadow-[6px_6px_0px_#B99A5B] grid grid-cols-1 lg:grid-cols-12 gap-0 transition-transform">
            
            {/* Image Column (5 cols) */}
            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#FAF8F2] overflow-hidden border-b-2 lg:border-b-0 lg:border-r-2 border-[#121110]">
              <img
                src={heroPost.coverImage}
                alt={heroPost.title}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute top-4 left-4">
                <span className="bg-[#FACC15] text-[#121110] font-mono text-[10px] font-black uppercase px-3 py-1 rounded-full border border-[#121110] shadow-xs">
                  FEATURED DISPATCH
                </span>
              </div>
            </div>

            {/* Content Column (7 cols) */}
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs text-[#6F6A60] dark:text-[#A8A196] flex-wrap">
                  <span className="bg-[#B99A5B]/15 text-[#B99A5B] font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded border border-[#B99A5B]/30">
                    {heroPost.category}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-[#B99A5B]" />
                    {heroPost.readTime}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-[#B99A5B]" />
                    {heroPost.publishedAt}
                  </span>
                </div>

                <Link href={`/blog/${heroPost.slug}`} className="block group">
                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#121110] dark:text-[#FAF8F5] group-hover:text-[#B99A5B] transition-colors leading-snug">
                    {heroPost.title}
                  </h2>
                </Link>

                <p className="text-xs sm:text-sm text-[#4A463E] dark:text-[#D1C9BD] leading-relaxed">
                  {heroPost.excerpt}
                </p>
              </div>

              {/* Author & Read Action */}
              <div className="pt-4 border-t border-[#E8E1D4] dark:border-[#262420] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={heroPost.author.avatar}
                    alt={heroPost.author.name}
                    className="w-9 h-9 rounded-full object-cover border border-[#121110]"
                  />
                  <div>
                    <span className="font-bold text-xs text-[#121110] dark:text-[#FAF8F5] block">
                      {heroPost.author.name}
                    </span>
                    <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A196]">
                      {heroPost.author.role}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/blog/${heroPost.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B99A5B] hover:bg-[#A8894A] text-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg border border-[#121110] shadow-xs hover:translate-x-0.5 transition-all w-fit"
                >
                  <span>Read Full Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

            </div>

          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. CATEGORY FILTER TABS
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 pt-8 pb-4">
        <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#262420] pb-4 flex-wrap gap-4">
          
          {/* Categories Horizontal Scroller */}
          <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none max-w-full">
            <Filter className="w-3.5 h-3.5 text-[#B99A5B] shrink-0 mr-1" />
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#121110] text-[#FAF8F5] dark:bg-[#FAF8F5] dark:text-[#121110] shadow-xs"
                    : "bg-white/80 dark:bg-[#1A1816] text-[#6F6A60] dark:text-[#A8A196] border border-[#E8E1D4] dark:border-[#262420] hover:text-[#121110] dark:hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Result Count */}
          <span className="text-[11px] font-mono text-[#6F6A60] dark:text-[#A8A196]">
            Showing <strong>{filteredPosts.length}</strong> {filteredPosts.length === 1 ? "article" : "articles"}
          </span>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. ARTICLES GRID
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 py-8">
        {filteredPosts.length === 0 ? (
          <div className="bg-white/80 dark:bg-[#181816] border-2 border-dashed border-[#E8E1D4] dark:border-[#2D2B26] rounded-2xl p-12 text-center max-w-md mx-auto space-y-4">
            <BookOpen className="w-10 h-10 text-[#B99A5B]/40 mx-auto stroke-[1.5]" />
            <h3 className="font-serif text-xl font-bold text-[#121110] dark:text-white">
              No matching articles found
            </h3>
            <p className="text-xs text-[#6F6A60] dark:text-[#A8A196]">
              We couldn&apos;t find any articles matching &quot;{searchQuery}&quot;. Try exploring another category or clearing your search.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="px-4 py-2 bg-[#B99A5B] text-[#121110] font-mono text-xs font-bold uppercase rounded-lg"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <article
                key={post.slug}
                className="group bg-white dark:bg-[#181816] border-2 border-[#121110] dark:border-[#2D2B26] rounded-xl overflow-hidden shadow-[4px_4px_0px_#121110] dark:shadow-[4px_4px_0px_#3D3A32] hover:shadow-[6px_6px_0px_#B99A5B] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Card Image */}
                  <Link href={`/blog/${post.slug}`} className="block relative aspect-16/10 overflow-hidden bg-[#FAF8F2] border-b-2 border-[#121110]">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="bg-[#FAF8F5] text-[#121110] font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded border border-[#121110] shadow-2xs">
                        {post.category}
                      </span>
                    </div>
                  </Link>

                  {/* Card Content */}
                  <div className="p-5 sm:p-6 space-y-3">
                    
                    <div className="flex items-center gap-2 text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196]">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#B99A5B]" />
                        {post.readTime}
                      </span>
                      <span>•</span>
                      <span>{post.publishedAt}</span>
                    </div>

                    <Link href={`/blog/${post.slug}`}>
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#121110] dark:text-[#FAF8F5] group-hover:text-[#B99A5B] transition-colors line-clamp-2 leading-snug">
                        {post.title}
                      </h3>
                    </Link>

                    <p className="text-xs text-[#4A463E] dark:text-[#D1C9BD] leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="text-[9px] font-mono text-[#6F6A60] dark:text-[#A8A196] bg-[#FAF8F5] dark:bg-[#201E1A] px-2 py-0.5 rounded border border-[#E8E1D4] dark:border-[#2D2B26]"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>

                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-5 sm:px-6 py-4 border-t border-[#E8E1D4] dark:border-[#262420] bg-[#FAF8F5]/50 dark:bg-[#151412] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={post.author.avatar}
                      alt={post.author.name}
                      className="w-6 h-6 rounded-full object-cover border border-[#121110]"
                    />
                    <span className="text-[11px] font-bold text-[#121110] dark:text-white truncate max-w-[130px]">
                      {post.author.name}
                    </span>
                  </div>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase text-[#B99A5B] group-hover:text-[#121110] dark:group-hover:text-white transition-colors"
                  >
                    <span>Read</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>

              </article>
            ))}
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          5. CALL TO ACTION: COMMISSION WITH CONFIDENCE
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="bg-[#121110] text-[#FAF8F5] border-3 border-[#121110] rounded-2xl p-8 sm:p-12 shadow-[8px_8px_0px_#B99A5B] relative overflow-hidden text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <span className="text-[#FACC15] font-mono text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 justify-center sm:justify-start">
              <Sparkles className="w-3.5 h-3.5" />
              TURN INSPIRATION INTO ARTWORK
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-white font-normal">
              Have a specific style or medium in mind?
            </h3>
            <p className="text-xs sm:text-sm text-[#A8A196] leading-relaxed">
              Whether you want an impasto oil portrait, dramatic charcoal drawing, or traditional miniature, our verified Indian master artisans are ready to bring your vision to life.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Link
              href="/let-us-find-your-artist"
              className="px-6 py-3 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg border-2 border-black shadow-xs hover:translate-x-0.5 transition-all text-center whitespace-nowrap"
            >
              Let Us Find Your Artist
            </Link>
            <Link
              href="/commissions/portrait-artists"
              className="px-5 py-3 border border-[#3D3A32] hover:border-[#B99A5B] text-white hover:text-[#B99A5B] font-mono text-xs uppercase tracking-wider rounded-lg transition-colors text-center whitespace-nowrap"
            >
              Explore Art Styles
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
