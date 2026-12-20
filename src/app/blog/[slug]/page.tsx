import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { 
  Clock, 
  Calendar, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Share2, 
  BookOpen, 
  Tag, 
  Palette,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import { getBlogPostBySlug, getRelatedBlogPosts, getAllBlogPosts, type BlogPost } from "@/lib/blogData";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedBlogPosts(slug, 3);

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled text-[#121110] dark:text-[#FAF8F5] pb-24 text-left transition-colors">
      
      {/* ─────────────────────────────────────────────────────────────
          1. BREADCRUMBS & TOP NAVIGATION
      ────────────────────────────────────────────────────────────── */}
      <div className="border-b border-[#E8E1D4] dark:border-[#262420] bg-white/70 dark:bg-[#151412]/80 backdrop-blur-xs sticky top-16 z-30">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-[#6F6A60] dark:text-[#A8A196] font-mono text-[11px] truncate">
            <Link href="/" className="hover:text-[#B99A5B] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-[#B99A5B] transition-colors">
              Blog
            </Link>
            <span>/</span>
            <span className="text-[#121110] dark:text-white truncate font-medium">
              {post.title}
            </span>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#B99A5B] hover:text-[#121110] dark:hover:text-white transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Articles</span>
          </Link>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. ARTICLE HEADER
      ────────────────────────────────────────────────────────────── */}
      <header className="max-w-[900px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8 space-y-6">
        
        {/* Meta Coordinates */}
        <div className="flex items-center gap-3 text-xs text-[#6F6A60] dark:text-[#A8A196] flex-wrap">
          <span className="bg-[#B99A5B] text-[#121110] font-mono text-[11px] font-black uppercase px-3 py-1 rounded-full border border-[#121110]">
            {post.category}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5 font-mono text-xs">
            <Clock className="w-3.5 h-3.5 text-[#B99A5B]" />
            {post.readTime}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5 font-mono text-xs">
            <Calendar className="w-3.5 h-3.5 text-[#B99A5B]" />
            {post.publishedAt}
          </span>
        </div>

        {/* Title */}
        <h1 className="font-serif text-3xl sm:text-5xl lg:text-5xl font-bold text-[#121110] dark:text-white leading-[1.15] tracking-tight">
          {post.title}
        </h1>

        {/* Subtitle */}
        {post.subtitle && (
          <p className="font-serif text-lg sm:text-xl text-[#6F6A60] dark:text-[#C4BCB0] italic leading-relaxed">
            {post.subtitle}
          </p>
        )}

        {/* Author Card */}
        <div className="flex items-center gap-3.5 pt-4 border-t border-[#E8E1D4] dark:border-[#262420]">
          <img
            src={post.author.avatar}
            alt={post.author.name}
            className="w-11 h-11 rounded-full object-cover border-2 border-[#121110]"
          />
          <div>
            <span className="font-bold text-sm text-[#121110] dark:text-white block">
              {post.author.name}
            </span>
            <span className="text-xs text-[#6F6A60] dark:text-[#A8A196]">
              {post.author.role} • Artiste Viva Atelier
            </span>
          </div>
        </div>

      </header>

      {/* ─────────────────────────────────────────────────────────────
          3. FEATURED COVER IMAGE
      ────────────────────────────────────────────────────────────── */}
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 mb-10">
        <div className="rounded-2xl overflow-hidden border-2 sm:border-3 border-[#121110] shadow-[6px_6px_0px_#121110] dark:shadow-[6px_6px_0px_#B99A5B]">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-auto aspect-16/9 sm:aspect-21/9 object-cover"
          />
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          4. ARTICLE BODY
      ────────────────────────────────────────────────────────────── */}
      <article className="max-w-[760px] mx-auto px-4 sm:px-6 space-y-8 font-sans text-base leading-relaxed text-[#2C2925] dark:text-[#E2DDD3]">
        
        {/* Intro Callout */}
        <div className="p-6 sm:p-8 bg-white dark:bg-[#181816] border-l-4 border-[#B99A5B] rounded-r-xl shadow-xs border-y border-r border-[#E8E1D4] dark:border-[#262420]">
          <p className="font-serif text-lg sm:text-xl text-[#121110] dark:text-white italic leading-relaxed">
            &ldquo;{post.content.intro}&rdquo;
          </p>
        </div>

        {/* Sections */}
        {post.content.sections.map((section, idx) => (
          <section key={idx} className="space-y-4 pt-4">
            
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#121110] dark:text-white pt-2 border-b border-[#E8E1D4] dark:border-[#262420] pb-2">
              {section.heading}
            </h2>

            {section.paragraphs.map((para, pIdx) => (
              <p key={pIdx} className="text-sm sm:text-base leading-relaxed text-[#3A3630] dark:text-[#D1C9BD]">
                {para}
              </p>
            ))}

            {/* Blockquote if present */}
            {section.quote && (
              <blockquote className="my-6 p-6 bg-[#FAF6EE] dark:bg-[#1C1A17] border border-[#B99A5B]/40 rounded-xl relative">
                <span className="font-serif text-3xl text-[#B99A5B] absolute top-2 left-4 select-none">
                  “
                </span>
                <p className="font-serif text-base sm:text-lg text-[#121110] dark:text-white italic pl-6">
                  {section.quote}
                </p>
              </blockquote>
            )}

            {/* Tip box if present */}
            {section.tip && (
              <div className="my-5 p-4 bg-[#FEF9C3] dark:bg-[#262208] border border-[#CA8A04] rounded-lg flex items-start gap-3 text-xs sm:text-sm text-[#854D0E] dark:text-[#FEF08A]">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold block mb-0.5">Atelier Tip:</strong>
                  <span>{section.tip}</span>
                </div>
              </div>
            )}

          </section>
        ))}

        {/* Conclusion */}
        <div className="pt-6 border-t border-[#E8E1D4] dark:border-[#262420] space-y-3">
          <h3 className="font-serif text-xl font-bold text-[#121110] dark:text-white">
            Curator&apos;s Perspective
          </h3>
          <p className="text-sm sm:text-base leading-relaxed text-[#3A3630] dark:text-[#D1C9BD]">
            {post.content.conclusion}
          </p>
        </div>

        {/* Tags */}
        <div className="pt-4 flex items-center gap-2 flex-wrap">
          <Tag className="w-3.5 h-3.5 text-[#B99A5B] shrink-0" />
          <span className="text-xs font-mono text-[#6F6A60] dark:text-[#A8A196]">Topic Tags:</span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-mono bg-white dark:bg-[#1A1816] text-[#121110] dark:text-[#FAF8F5] px-3 py-1 rounded-full border border-[#E8E1D4] dark:border-[#2D2B26]"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* ─────────────────────────────────────────────────────────────
            5. COMMISSION CALLOUT FOR THIS ARTICLE
        ────────────────────────────────────────────────────────────── */}
        {post.commissionCta && (
          <div className="mt-12 p-8 bg-[#121110] text-[#FAF8F5] border-3 border-[#121110] rounded-2xl shadow-[6px_6px_0px_#B99A5B] space-y-4 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-md">
              <span className="text-[#FACC15] font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 justify-center sm:justify-start">
                <Palette className="w-3.5 h-3.5" />
                COMMISSION THIS STYLE
              </span>
              <h4 className="font-serif text-xl sm:text-2xl text-white font-normal">
                {post.commissionCta.title}
              </h4>
              <p className="text-xs text-[#A8A196] leading-relaxed">
                {post.commissionCta.description}
              </p>
            </div>

            <Link
              href={post.commissionCta.link}
              className="px-6 py-3 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg border-2 border-black shadow-xs hover:translate-x-0.5 transition-all whitespace-nowrap shrink-0"
            >
              {post.commissionCta.buttonText}
            </Link>
          </div>
        )}

      </article>

      {/* ─────────────────────────────────────────────────────────────
          6. RELATED ARTICLES
      ────────────────────────────────────────────────────────────── */}
      {relatedPosts.length > 0 && (
        <section className="max-w-[1000px] mx-auto px-4 sm:px-6 pt-16 mt-16 border-t-2 border-[#E8E1D4] dark:border-[#262420]">
          
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="font-mono text-xs font-bold uppercase text-[#B99A5B] tracking-wider block">
                CONTINUE READING
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#121110] dark:text-white">
                Related Articles &amp; Guides
              </h3>
            </div>

            <Link
              href="/blog"
              className="text-xs font-mono font-bold text-[#B99A5B] hover:text-[#121110] dark:hover:text-white flex items-center gap-1 uppercase"
            >
              <span>All Articles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedPosts.map((related) => (
              <Link
                key={related.slug}
                href={`/blog/${related.slug}`}
                className="group bg-white dark:bg-[#181816] border-2 border-[#121110] dark:border-[#2D2B26] rounded-xl overflow-hidden shadow-[3px_3px_0px_#121110] hover:shadow-[5px_5px_0px_#B99A5B] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-16/10 overflow-hidden bg-[#FAF8F2] border-b-2 border-[#121110]">
                    <img
                      src={related.coverImage}
                      alt={related.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <span className="text-[10px] font-mono text-[#B99A5B] uppercase font-bold block">
                      {related.category}
                    </span>
                    <h4 className="font-serif text-base font-bold text-[#121110] dark:text-white group-hover:text-[#B99A5B] transition-colors line-clamp-2 leading-snug">
                      {related.title}
                    </h4>
                    <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] line-clamp-2">
                      {related.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-[#E8E1D4] dark:border-[#262420] text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196] flex items-center justify-between">
                  <span>{related.readTime}</span>
                  <span className="text-[#B99A5B] font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
                    Read →
                  </span>
                </div>
              </Link>
            ))}
          </div>

        </section>
      )}

    </div>
  );
}
