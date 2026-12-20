"use client";

import React, { useState, useEffect } from "react";
import Link from 'next/link';
import { 
  Sparkles, 
  Palette, 
  ShieldCheck, 
  Truck, 
  ArrowRight, 
  Star, 
  MapPin, 
  CheckCircle2, 
  CreditCard,
  Eye,
  Heart,
  ShoppingBag,
  SlidersHorizontal,
  Bookmark
} from "lucide-react";
import { useStore } from '@/app/StoreProvider';
import { useCurrency } from '@/context/CurrencyContext';
import { MARKETPLACE_ARTISTS } from '@/data/artistsMarketplaceData';
import { SHOP_ARTWORKS } from '@/data/shopProductsData';
import EditorialHero from '@/components/EditorialHero';
import ReviewsSection from '@/components/ReviewsSection';
import FindYourArtistSection from '@/components/FindYourArtistSection';
import PathwayArtworkSlideshow from '@/components/PathwayArtworkSlideshow';
import MeetTheArtistCard from '@/components/MeetTheArtistCard';
import { subscribeLiveSync } from '@/lib/liveSync';

// Moving Slideshow adapter for pathway cards
function PathwayArtworkReel({ images, altPrefix, title }: { images: string[]; altPrefix: string; title?: string }) {
  const isPortrait = altPrefix.toLowerCase().includes("portrait");
  return (
    <PathwayArtworkSlideshow
      images={images}
      altPrefix={altPrefix}
      title={title || (isPortrait ? "Recent Portrait Commissions" : "Curated Gallery Originals")}
      theme={isPortrait ? "dark" : "yellow"}
    />
  );
}

export default function Home() {
  const [publishedArtists, setPublishedArtists] = useState(MARKETPLACE_ARTISTS);
  const [shopProducts, setShopProducts] = useState(SHOP_ARTWORKS);
  const [homepageContent, setHomepageContent] = useState<any>(null);
  const { handleAddToCart, handleToggleWishlist, wishlist, cart, cartCount, onOpenCart } = (useStore() as any);
  const { formatPrice } = useCurrency();

  // Parallel fetch of live data on mount & live sync updates
  useEffect(() => {
    let isMounted = true;

    const loadHomeData = () => {
      Promise.all([
        fetch('/api/public/homepage-content', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
        fetch('/api/public/artists', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
        fetch('/api/public/shop/products', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
      ]).then(([contentRes, artistsRes, shopRes]) => {
        if (!isMounted) return;

        if (contentRes?.success && contentRes.content) {
          setHomepageContent(contentRes.content);
        }
        if (artistsRes?.success && Array.isArray(artistsRes.artists) && artistsRes.artists.length > 0) {
          setPublishedArtists(artistsRes.artists);
        }
        if (shopRes?.success && Array.isArray(shopRes.products) && shopRes.products.length > 0) {
          const formatted = shopRes.products.map((p: any) => ({
            id: p.id,
            slug: p.slug,
            name: p.title,
            title: p.title,
            category: p.category || p.artStyleName || "Original Art",
            artist: p.artisanName || "Rajesh K.",
            artistLocation: "India",
            rating: Number(p.rating) || 0,
            reviewsCount: Number(p.reviewsCount) || 0,
            price: p.price,
            formattedPrice: p.formattedPrice || `₹${p.price?.toLocaleString('en-IN')}`,
            isAVChoice: true,
            image: p.images?.[0] || "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80",
            images: p.images?.length > 0 ? p.images : ["https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80"],
            medium: p.medium || "Handcrafted Original",
            dimensions: p.dimensions || '18" × 24" Framed',
            stock: p.stock,
            isOutOfStock: Boolean(p.isOutOfStock),
            description: p.description
          }));
          setShopProducts(formatted);
        }
      });
    };

    loadHomeData();
    const unsub = subscribeLiveSync(['homepage', 'artists', 'shop', 'all'], loadHomeData);

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  // Ready-to-Ship showcase (First 4 curated artworks)
  const readyToShipArtworks = shopProducts.slice(0, 4);

  // Featured Artists for "Custom Portrait Artists" & "Meet the Artists" (temporarily commented out for #artists)
  // const featuredArtists = publishedArtists.slice(0, 4);
  const commissionArtists = publishedArtists.filter((a: any) => a.acceptsCommissions !== false).slice(0, 4);

  // Extract distinct real artwork images for pathway running reels
  const customP1Images = Array.isArray(homepageContent?.pathways?.p1Images)
    ? homepageContent.pathways.p1Images
    : (homepageContent?.pathways?.p1ImageUrl ? [homepageContent.pathways.p1ImageUrl] : []);

  const portraitReelImages = Array.from(
    new Set([
      ...customP1Images,
      ...publishedArtists.flatMap((a: any) => [
        ...(Array.isArray(a.portfolio) ? a.portfolio.map((p: any) => typeof p === 'string' ? p : p.image) : []),
        a.coverImage || a.cover_image,
      ]),
    ].filter(Boolean))
  ).slice(0, 12);

  const customP2Images = Array.isArray(homepageContent?.pathways?.p2Images)
    ? homepageContent.pathways.p2Images
    : (homepageContent?.pathways?.p2ImageUrl ? [homepageContent.pathways.p2ImageUrl] : []);

  const shopReelImages = Array.from(
    new Set([
      ...customP2Images,
      ...shopProducts.flatMap((p: any) => p.images || []),
    ].filter(Boolean))
  ).slice(0, 12);

  return (
    <main className="w-full bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-notebook-ruled min-h-screen text-[#121110] dark:text-[#FAF8F5] font-sans transition-colors duration-300">
      
      {/* 1. HERO SECTION */}
      <div className="scroll-reveal-section">
        <EditorialHero 
          content={homepageContent?.hero} 
          publishedArtists={publishedArtists} 
        />
      </div>

      {/* 2. TRUST POINTS STRIP */}
      <section className="scroll-reveal-section border-b border-[#E8E1D4] dark:border-[#262420] py-5 sm:py-12 transition-colors">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 lg:px-16">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 lg:gap-6">
            
            {/* Point 1: Independent Artists */}
            <div className="sticky-note-yellow p-2.5 sm:p-5 rounded-lg washi-tape-strip">
              <div className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#FEF08A] border border-[#CA8A04]/40 flex items-center justify-center shrink-0">
                  <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#854D0E]" />
                </div>
                <div className="text-left">
                  <span className="tag-mustard text-[8px] sm:text-[9px] mb-1 px-1.5 py-0.5">VETTED STUDIOS</span>
                  <h4 className="font-serif text-xs sm:text-sm font-bold text-[#713F12] leading-tight">
                    Independent Artists
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-[#854D0E]/80 leading-tight mt-0.5 sm:mt-1 font-sans line-clamp-2 sm:line-clamp-none">
                    Direct artisan network &amp; fair compensation without middleman markups.
                  </p>
                </div>
              </div>
            </div>

            {/* Point 2: 100% Handmade */}
            <div className="sticky-note-mint p-3 sm:p-5 rounded-lg washi-tape-strip">
              <div className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#BBF7D0] border border-[#16A34A]/40 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#166534]" />
                </div>
                <div className="text-left">
                  <span className="tag-mint text-[8px] sm:text-[9px] mb-1 px-1.5 py-0.5">CERTIFIED</span>
                  <h4 className="font-serif text-xs sm:text-sm font-bold text-[#14532D] leading-tight">
                    100% Handmade
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-[#166534]/80 leading-tight mt-0.5 sm:mt-1 font-sans line-clamp-2 sm:line-clamp-none">
                    Genuine master craft • Zero AI prints or synthetic canvas copies.
                  </p>
                </div>
              </div>
            </div>

            {/* Point 3: Secure Payment */}
            <div className="sticky-note-sky p-3 sm:p-5 rounded-lg washi-tape-strip">
              <div className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#BAE6FD] border border-[#0284C7]/40 flex items-center justify-center shrink-0">
                  <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#075985]" />
                </div>
                <div className="text-left">
                  <span className="tag-sky text-[8px] sm:text-[9px] mb-1 px-1.5 py-0.5">ESCROW SHIELD</span>
                  <h4 className="font-serif text-xs sm:text-sm font-bold text-[#0C4A6E] leading-tight">
                    Secure Payment
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-[#075985]/80 leading-tight mt-0.5 sm:mt-1 font-sans line-clamp-2 sm:line-clamp-none">
                    Payment is held by Artiste Viva and released after the artwork is delivered.
                  </p>
                </div>
              </div>
            </div>

            {/* Point 4: Pan-India Delivery */}
            <div className="sticky-note-coral p-3 sm:p-5 rounded-lg washi-tape-strip">
              <div className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#FECDD3] border border-[#E11D48]/40 flex items-center justify-center shrink-0">
                  <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9F1239]" />
                </div>
                <div className="text-left">
                  <span className="tag-coral text-[8px] sm:text-[9px] mb-1 px-1.5 py-0.5">ALL-INDIA</span>
                  <h4 className="font-serif text-xs sm:text-sm font-bold text-[#881337] leading-tight">
                    Pan-India Delivery
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-[#9F1239]/80 leading-tight mt-0.5 sm:mt-1 font-sans line-clamp-2 sm:line-clamp-none">
                    Reinforced archival wooden crating with insured doorstep delivery.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION ORDER AS SPECIFIED:
          1. Custom commission pathway card (above Catalog Section 1)
          2. Custom Portrait Artists catalog (directly below it)
          3. Pathway card 2 (Shop Ready Art)
          4. Catalog Section 1 (Shop catalog) directly below it
          ========================================================================= */}

      {/* 3A. PATHWAY CARD 1: CUSTOM COMMISSION */}
      <section className="py-7 sm:py-16 px-4 sm:px-8 lg:px-16 border-b border-[#E8E1D4] dark:border-[#262420]">
        <div className="max-w-[1440px] mx-auto">
          <div className="relative folder-tab-black p-4 sm:p-10 rounded-xl shadow-lg border border-[#2D2B26] flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 text-left">
            <div className="absolute -top-3.5 left-4 sm:left-6 bg-[#141312] text-[#FACC15] px-3 py-0.5 rounded-t-md text-[10px] sm:text-xs font-mono font-bold tracking-widest uppercase border-t border-x border-[#2D2B26]">
              PATHWAY 01 • BESPOKE COMMISSIONS
            </div>
            <div className="space-y-2.5 sm:space-y-3 pt-2 max-w-xl">
              <span className="tag-mustard text-[9px] sm:text-[10px]">CUSTOM PORTRAITS</span>
              <h3 className="font-serif text-xl sm:text-4xl text-[#FAF8F5] font-normal">
                {homepageContent?.pathways?.p1Title || "Commissioning Custom Art"}
              </h3>
              <p className="text-xs sm:text-sm text-[#D1C9BD] leading-relaxed font-sans">
                {homepageContent?.pathways?.p1Subtitle || "Send your cherished photographs and collaborate 1-on-1 with master painters and charcoal realists. Perfect for milestone anniversaries, family legacies, and memorial portraits."}
              </p>
              <div className="pt-1 sm:pt-2">
                <Link
                  href={homepageContent?.pathways?.p1CtaLink || "/commissions/portrait-artists"}
                  className="inline-flex items-center gap-2 bg-[#FACC15] hover:bg-[#FEF08A] text-[#141312] px-5 py-2.5 sm:px-6 sm:py-3 min-h-[40px] rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer"
                >
                  <span>{homepageContent?.pathways?.p1CtaText || "Commission Custom Art"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Moving slideshow portrait artwork reel */}
            <div className="w-full md:w-80 lg:w-96 shrink-0">
              <PathwayArtworkSlideshow
                images={portraitReelImages}
                altPrefix="Portrait"
                title="Recent Portrait Commissions"
                theme="dark"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3B. CUSTOM PORTRAIT ARTISTS CATALOG (Directly below Pathway 1) */}
      <section id="custom-artist-catalog" className="py-10 sm:py-24 px-4 sm:px-8 lg:px-16 border-b border-[#E8E1D4] dark:border-[#262420] overflow-x-clip">
        <div className="max-w-[1440px] mx-auto">
          
          {/* Section Header */}
          <div className="scroll-reveal flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-14 text-left gap-3 sm:gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-1.5 sm:mb-2">
                <span className="tag-mustard">COMMISSION DIRECTORY</span>
                <span className="tag-mint">CUSTOM ARTISTS</span>
              </div>
              <h2 className="font-block-display text-xl sm:text-3xl lg:text-4xl font-black text-[#121110] dark:text-[#FAF8F5] tracking-wider uppercase">
                Custom Portrait Artists
              </h2>
              <p className="text-xs sm:text-sm text-[#4A463E] dark:text-[#D1C9BD] mt-1.5 max-w-2xl font-normal leading-relaxed font-sans">
                Pick an artist and a style you like: pencil, charcoal, watercolor, acrylic, oil, or pin art. Compare prices, see each artist&apos;s work, and send us your photo. We&apos;ll handle the rest.
              </p>
            </div>

            <Link
              href="/commissions/portrait-artists"
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] hover:text-[#121110] dark:hover:text-[#FAF8F5] transition-colors shrink-0 group self-start md:self-end font-bold"
            >
              <span>Explore All Portrait Artists</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Artist Cards (Compact Custom Artist Cards, 4-image slider, no animations) */}
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 overflow-x-auto sm:overflow-visible pb-4 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory no-scrollbar">
            {commissionArtists.map((artist: any, idx: number) => (
              <div
                key={`custom-${artist.id || idx}`}
                className="w-[58vw] max-w-[220px] sm:w-auto sm:max-w-none shrink-0 snap-center h-full"
              >
                <MeetTheArtistCard artist={artist} compact imageAspectClass="aspect-[4/5] w-full" />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 3C. PATHWAY CARD 2: SHOP READY ART */}
      <section className="py-10 sm:py-16 px-4 sm:px-8 lg:px-16 border-b border-[#E8E1D4] dark:border-[#262420]">
        <div className="max-w-[1440px] mx-auto">
          <div className="relative folder-tab-yellow p-6 sm:p-10 rounded-xl shadow-lg border border-[#EAB308] flex flex-col md:flex-row items-center justify-between gap-6 text-left">
            <div className="absolute -top-3.5 left-6 bg-[#F4C430] text-[#121110] px-3.5 py-0.5 rounded-t-md text-xs font-mono font-bold tracking-widest uppercase border-t border-x border-[#EAB308]">
              PATHWAY 02 • READY GALLERY
            </div>
            <div className="space-y-3 pt-2 max-w-xl">
              <span className="bg-[#121110] text-[#FAF8F5] text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase">
                READY TO SHIP
              </span>
              <h3 className="font-serif text-2xl sm:text-4xl text-[#121110] font-normal">
                {homepageContent?.pathways?.p2Title || "Shopping Ready Pieces"}
              </h3>
              <p className="text-xs sm:text-sm text-[#121110]/80 leading-relaxed font-sans">
                {homepageContent?.pathways?.p2Subtitle || "Acquire verified original artworks crafted by master artisans across India. Discover traditional pin-punched paper reliefs, river stone sculptures, and signed canvas paintings ready to ship."}
              </p>
              <div className="pt-2">
                <Link
                  href={homepageContent?.pathways?.p2CtaLink || "/shop"}
                  className="inline-flex items-center gap-2 bg-[#121110] hover:bg-[#2A2825] text-[#FAF8F5] px-6 py-3 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer"
                >
                  <span>{homepageContent?.pathways?.p2CtaText || "Shop Original Art"}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FACC15]" />
                </Link>
              </div>
            </div>

            {/* Moving slideshow shop artwork reel */}
            <div className="w-full md:w-80 lg:w-96 shrink-0">
              <PathwayArtworkSlideshow
                images={shopReelImages}
                altPrefix="Shop"
                title="Curated Gallery Originals"
                theme="yellow"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3D. CATALOG SECTION 1: READY-TO-SHIP ARTWORKS (Directly below Pathway 2) */}
      <section id="shop-selection" className="py-16 sm:py-24 px-4 sm:px-8 lg:px-16 border-b border-[#E8E1D4] dark:border-[#262420]">
        <div className="max-w-[1440px] mx-auto">
          
          {/* Section Header */}
          <div className="scroll-reveal flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-14 text-left gap-3 sm:gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-1.5 sm:mb-2">
                <span className="tag-mustard">CATALOG SECTION 01</span>
                <span className="tag-coral">READY TO SHIP</span>
              </div>
              <h2 className="font-block-display text-xl sm:text-3xl lg:text-4xl font-black text-[#121110] dark:text-[#FAF8F5] tracking-wider uppercase">
                Ready-to-Ship Artworks
              </h2>
              <p className="text-xs sm:text-sm text-[#4A463E] dark:text-[#D1C9BD] mt-1.5 max-w-xl font-normal leading-relaxed font-sans">
                Certified original creations from independent artisan workshops across India. Each piece is framed, authenticated, and ready for immediate dispatch.
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 self-start md:self-end shrink-0">
              <button
                type="button"
                onClick={() => onOpenCart && onOpenCart()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FAF8F2] dark:bg-[#181816] hover:border-[#B99A5B] text-xs font-mono uppercase tracking-wider text-[#121110] dark:text-[#FAF8F5] font-bold transition-colors cursor-pointer"
                aria-label="Open Shopping Bag"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#8C6D2B] dark:text-[#D8B772]" />
                <span>Bag{cartCount > 0 ? ` (${cartCount})` : ""}</span>
              </button>

              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] hover:text-[#121110] dark:hover:text-[#FAF8F5] transition-colors shrink-0 group font-bold"
              >
                <span>View Full Gallery Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Product Cards (Compact 4:5 Ratio, Clean, Static) */}
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 overflow-x-auto sm:overflow-visible pb-4 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory no-scrollbar">
            {readyToShipArtworks.map((artwork: any, idx: number) => {
              const imageSrc = artwork.images?.[0] || "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80";
              const targetUrl = `/shop/${artwork.slug || artwork.id}`;
              const isWishlisted = Array.isArray(wishlist) && wishlist.some((w: any) => w.id === artwork.id);
              const inCartItem = Array.isArray(cart) ? cart.find((c: any) => c.id === artwork.id) : null;
              const inCartQty = inCartItem ? Math.max(1, Number(inCartItem.quantity) || 1) : 0;

              return (
                <div
                  key={artwork.id}
                  className="w-[62vw] max-w-[235px] sm:w-auto sm:max-w-none shrink-0 snap-center polaroid-card washi-tape-strip rounded-xl overflow-hidden p-0 flex flex-col justify-between border border-[#E8E1D4] dark:border-[#2D2B26] shadow-md"
                >
                  {/* Artwork Image Frame (4:5 clean photo with Category badge & Wishlist toggle) */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#FAF8F5] dark:bg-[#1A1A18] border-b border-[#E8E1D4] dark:border-[#2D2B26]">
                    <Link href={targetUrl} className="block w-full h-full">
                      <img
                        src={imageSrc}
                        alt={artwork.title || artwork.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </Link>

                    {/* Art Style Badge (top-left on photo) */}
                    {artwork.category && (
                      <span className="absolute top-2 left-2 max-w-[65%] truncate px-2 py-0.5 rounded-full bg-white/90 dark:bg-[#181816]/90 backdrop-blur-md text-[9px] font-mono text-[#8C6D2B] dark:text-[#D8B772] uppercase tracking-wider font-semibold border border-[#E8E1D4]/80 dark:border-[#2D2B26] shadow-xs z-10">
                        {artwork.category}
                      </span>
                    )}

                    {/* Direct Wishlist Button */}
                    <button
                      onClick={() => handleToggleWishlist && handleToggleWishlist(artwork)}
                      aria-label="Add to Wishlist"
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 dark:bg-[#181816]/90 backdrop-blur-md flex items-center justify-center text-[#6F6A60] hover:text-rose-500 transition-colors z-10 cursor-pointer shadow-xs"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
                    </button>
                  </div>

                  {/* Artwork Placard Details (Compact 4:5 Card, zero dead gap) */}
                  <div className="p-2.5 sm:p-3 text-left flex-1 flex flex-col justify-between gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={targetUrl} className="block min-w-0 flex-1">
                        <h3 className="font-serif text-xs sm:text-sm font-bold text-[#1E4D57] dark:text-[#9AD0D9] leading-snug line-clamp-2">
                          {artwork.title || artwork.name}
                        </h3>
                      </Link>
                      <span className="h-6 inline-flex items-center justify-center shrink-0 max-w-[52px] sm:max-w-[60px] truncate px-1.5 rounded-md bg-[#FAF8F2] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] text-[10px] font-mono text-[#8C6D2B] dark:text-[#D8B772] uppercase tracking-tight font-semibold leading-none">
                        {artwork.dimensions?.split(' ')?.[0] || '18" × 24"'}
                      </span>
                    </div>

                    {/* Action Row: Price on left; uniform-height Bag button and View Piece CTA on right */}
                    <div className="flex flex-nowrap items-center justify-between gap-1 sm:gap-2 pt-0.5 min-w-0">
                      <span className="font-mono text-[10.5px] sm:text-xs font-black text-[#121110] dark:text-[#FACC15] tracking-tighter sm:tracking-tight whitespace-nowrap shrink-0 tabular-nums">
                        {formatPrice(artwork.price || 0)}
                      </span>

                      <div className="flex items-center gap-1 shrink-0 ml-auto">
                        <button
                          type="button"
                          onClick={() => !artwork.isOutOfStock && handleAddToCart && handleAddToCart(artwork)}
                          disabled={artwork.isOutOfStock}
                          aria-label={artwork.isOutOfStock ? "Out of Stock" : inCartQty > 0 ? `Add another to Bag (${inCartQty} in bag)` : "Add to Bag"}
                          title={artwork.isOutOfStock ? "Out of Stock" : inCartQty > 0 ? `In Bag: ${inCartQty} (click to add 1 more)` : "Add to Bag"}
                          className={`relative w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center transition-colors shadow-xs shrink-0 ${
                            artwork.isOutOfStock
                              ? "bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed"
                              : "bg-[#FAF8F2] dark:bg-[#181816] hover:bg-[#F4EFE6] text-[#B99A5B] border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] cursor-pointer"
                          }`}
                        >
                          <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          {inCartQty > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-[14px] h-[14px] sm:min-w-[15px] sm:h-[15px] px-1 rounded-full bg-[#B99A5B] text-[#121110] text-[8.5px] sm:text-[9px] font-mono font-black flex items-center justify-center leading-none shadow-xs">
                              {inCartQty}
                            </span>
                          )}
                        </button>

                        <Link
                          href={targetUrl}
                          className="h-6 sm:h-7 bg-[#121110] dark:bg-[#FAF8F5] hover:bg-[#B99A5B] dark:hover:bg-[#B99A5B] text-[#FAF8F5] dark:text-[#121110] hover:text-[#121110] px-2 sm:px-2.5 rounded-md text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-tighter sm:tracking-tight transition-colors inline-flex items-center justify-center gap-1 shadow-xs whitespace-nowrap shrink-0"
                        >
                          <span>View Piece</span>
                          <ArrowRight className="hidden xl:inline w-2.5 h-2.5" />
                        </Link>
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 4. MEET THE ARTISTS (Temporarily commented out)
      <section id="artists" className="py-16 sm:py-24 px-4 sm:px-8 lg:px-16 border-b border-[#E8E1D4] dark:border-[#262420] overflow-x-clip">
        <div className="max-w-[1440px] mx-auto">
          
          // Section Header
          <div className="scroll-reveal flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 text-left gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="tag-mustard">INDEPENDENT MASTERS</span>
                <span className="tag-mint">VERIFIED STUDIOS</span>
              </div>
              <h2 className="font-block-display text-2xl sm:text-3xl lg:text-4xl font-black text-[#121110] dark:text-[#FAF8F5] tracking-wider uppercase">
                Meet the Artists
              </h2>
              <p className="text-xs sm:text-sm text-[#4A463E] dark:text-[#D1C9BD] mt-1.5 max-w-xl font-normal leading-relaxed font-sans">
                Discover the independent painters, charcoal realists, and traditional artisans behind every handcrafted piece. Connect directly to commission custom work or view their portfolio.
              </p>
            </div>

            <Link
              href="/artists"
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] hover:text-[#121110] dark:hover:text-[#FAF8F5] transition-colors shrink-0 group self-start md:self-end font-bold"
            >
              <span>Browse Full Artist Roster</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          // Artist Profiles Grid (4-image Slider, Centered Photo, View Artist CTA, No Animations)
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 overflow-x-auto sm:overflow-visible pb-4 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory no-scrollbar">
            {featuredArtists.map((artist: any) => (
              <div
                key={artist.id}
                className="w-[82vw] xs:w-[75vw] sm:w-auto shrink-0 snap-center h-full"
              >
                <MeetTheArtistCard artist={artist} imageAspectClass="aspect-[4/5] w-full" />
              </div>
            ))}
          </div>

        </div>
      </section>
      */}

      {/* 5. "LET US FIND YOUR ARTIST" MATCHING SECTION */}
      <div className="scroll-reveal-section w-full">
        <FindYourArtistSection />
      </div>

      {/* 6. CUSTOMER REVIEWS SECTION */}
      <div className="scroll-reveal-section w-full">
        <ReviewsSection
          isHomepage={true}
          targetType="general"
          targetSlug="all"
          targetTitle="Artiste Viva Marketplace"
          heading="Collector Reviews & Verified Stories"
          subheading="Real reviews and photos submitted by art collectors across India who commissioned custom portraits or acquired original gallery pieces."
        />
      </div>

    </main>
  );
}
