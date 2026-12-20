"use client";
import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, ArrowRight, Check, Sparkles, SlidersHorizontal } from "lucide-react";
import { useStore } from "@/app/StoreProvider";
import { useCurrency } from "@/context/CurrencyContext";
import { SHOP_ARTWORKS, SHOP_CATEGORIES } from "@/data/shopProductsData";
import CardImageCarousel from "@/components/CardImageCarousel";
import { subscribeLiveSync } from "@/lib/liveSync";

export default function ShopPage() {
  const [artworksList, setArtworksList] = useState(SHOP_ARTWORKS);
  const [selectedCategory, setSelectedCategory] = useState("All Works");
  const [sortOption, setSortOption] = useState("av-choice");
  const [maxPrice, setMaxPrice] = useState(150000);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { handleAddToCart, handleToggleWishlist, wishlist, cart } = useStore();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    const loadProducts = () => {
      fetch('/api/public/shop/products', { cache: 'no-store' })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.products) && data.products.length > 0) {
            const formatted = data.products.map((p) => ({
              id: p.id,
              slug: p.slug,
              name: p.title,
              title: p.title,
              category: p.category || p.artStyleName,
              artist: p.artisanName,
              artistLocation: "India",
              rating: Number(p.rating) || 0,
              reviewsCount: Number(p.reviewsCount) || 0,
              price: p.price,
              formattedPrice: p.formattedPrice,
              isAVChoice: true,
              image: p.images?.[0] || "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80",
              images: p.images?.length > 0 ? p.images : ["https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80"],
              medium: p.medium,
              size: p.dimensions,
              dimensions: p.dimensions,
              stock: p.stock,
              isOutOfStock: Boolean(p.isOutOfStock),
              dispatchDays: p.dispatchDays,
              description: p.description
            }));
            setArtworksList(formatted);
          }
        })
        .catch(() => {});
    };

    loadProducts();
    return subscribeLiveSync(['shop', 'all'], loadProducts);
  }, []);

  const filteredArtworks = useMemo(() => {
    return artworksList.filter((art) => {
      // Category filter
      if (selectedCategory !== "All Works" && art.category !== selectedCategory) {
        return false;
      }
      // Price filter
      if (art.price > maxPrice) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = art.name.toLowerCase().includes(q);
        const matchesArtist = art.artist.toLowerCase().includes(q);
        const matchesCategory = art.category.toLowerCase().includes(q);
        if (!matchesName && !matchesArtist && !matchesCategory) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortOption === "price-low") {
        return a.price - b.price;
      }
      if (sortOption === "price-high") {
        return b.price - a.price;
      }
      // Default: "av-choice"
      return (b.isAVChoice ? 1 : 0) - (a.isAVChoice ? 1 : 0) || b.rating - a.rating;
    });
  }, [artworksList, selectedCategory, sortOption, maxPrice, searchQuery]);

  return (
    <div className="bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-notebook-ruled min-h-screen text-[#121110] dark:text-[#FAF8F5] text-left pb-24 transition-colors">
      {/* 1. Top Banner / Editorial Salon Intro */}
      <section className="w-full px-4 sm:px-10 lg:px-16 pt-10 sm:pt-24 pb-6 sm:pb-16 border-b border-[#E8E1D4] dark:border-[#262420] bg-white dark:bg-[#141412] relative overflow-hidden">
        {/* Editorial Catalog Index Tag */}
        <div className="absolute top-12 right-12 hidden lg:flex flex-col items-end opacity-85 select-none pointer-events-none">
          <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
            CATALOG // ROOM 02
          </span>
          <span className="text-xs font-serif italic text-[#121110] dark:text-[#FAF8F5]">
            Certified Artisanal Décor
          </span>
        </div>

        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6 sm:gap-8 relative z-10">
          <div className="max-w-3xl space-y-3 sm:space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#8C6D2B] dark:text-[#D8B772] uppercase font-mono">
              <Sparkles className="w-4 h-4 text-[#B99A5B]" />
              <span>THE PERMANENT COLLECTION • CERTIFIED AUTHENTIC</span>
            </div>
            <h1 className="font-block-display text-xl sm:text-4xl lg:text-5xl text-[#121110] dark:text-[#FAF8F5] font-black tracking-wider uppercase">
              Ready-to-Ship Gallery Art
            </h1>
            <p className="font-sans text-xs sm:text-base text-[#6F6A60] dark:text-[#A8A196] leading-relaxed max-w-2xl">
              Acquire ready-to-ship masterworks handcrafted by independent Indian artists and artisans. Each piece is framed, certified genuine, and safely crated for doorstep delivery.
            </p>
          </div>

          <div className="flex flex-row items-center gap-2.5 sm:gap-4 shrink-0 w-full sm:w-auto">
            <div className="p-2.5 sm:p-4 bg-[#FAF8F5] dark:bg-[#1A1A18] border border-[#E8E1D4] dark:border-[#262420] rounded-xl text-left shadow-2xs flex-1 sm:flex-initial">
              <span className="text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196] uppercase tracking-wider block">Insured Transit</span>
              <span className="font-serif text-sm sm:text-lg text-[#8C6D2B] dark:text-[#D8B772] font-semibold">Pan-India Delivery</span>
            </div>
            <div className="p-2.5 sm:p-4 bg-[#FAF8F5] dark:bg-[#1A1A18] border border-[#E8E1D4] dark:border-[#262420] rounded-xl text-left shadow-2xs flex-1 sm:flex-initial">
              <span className="text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196] uppercase tracking-wider block">Authenticity</span>
              <span className="font-serif text-sm sm:text-lg text-[#121110] dark:text-[#FAF8F5] font-semibold">100% Handmade</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Filter & Catalog Layout */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 pt-6 sm:pt-12 flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
        {/* Mobile Category Quick-Pills Bar (Scrollable on phones) */}
        <div className="lg:hidden w-full space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#6F6A60]">
            <span>Categories</span>
            <button
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#FFFFFF] border border-[#E8E1D4] text-[#B99A5B] text-xs font-medium cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{mobileFiltersOpen ? "Hide Filters" : `Price Filter (₹${(maxPrice / 1000).toFixed(0)}k)`}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pb-1">
            {SHOP_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 min-h-[36px] text-xs uppercase tracking-wider rounded-sm transition-all whitespace-nowrap shrink-0 active:scale-95 ${
                  selectedCategory === cat
                    ? "bg-[#B99A5B] text-[#121110] font-bold shadow-xs"
                    : "bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Mobile Collapsible Price Filter */}
          {mobileFiltersOpen && (
            <div className="p-4 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm space-y-3 shadow-xs animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6F6A60] uppercase tracking-wider font-semibold">Max Price</span>
                <span className="text-[#B99A5B] font-semibold font-sans">₹{maxPrice.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="10000"
                max="150000"
                step="5000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#B99A5B] cursor-pointer bg-[#F4EFE6]"
              />
              <div className="flex justify-between text-[10px] text-[#6F6A60]">
                <span>₹10,000</span>
                <span>₹1,50,000+</span>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Left Category Sidebar (hidden on phone, visible on lg) */}
        <aside className="hidden lg:block w-72 shrink-0 bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm space-y-8 shadow-xs">
          <div>
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3 mb-4">
              <span className="font-serif text-lg text-[#171717]">Available Categories</span>
              <button
                onClick={() => { setSelectedCategory("All Works"); setMaxPrice(150000); setSearchQuery(""); }}
                className="text-xs text-[#B99A5B] hover:underline uppercase tracking-wider font-semibold"
              >
                Reset
              </button>
            </div>

            <ul className="space-y-1.5">
              {SHOP_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-3 py-2 text-xs uppercase tracking-wider rounded-sm transition-colors flex items-center justify-between ${
                      selectedCategory === cat
                        ? "bg-[#B99A5B] text-[#171717] font-semibold shadow-xs"
                        : "text-[#6F6A60] hover:bg-[#F4EFE6] hover:text-[#171717]"
                    }`}
                  >
                    <span>{cat}</span>
                    {selectedCategory === cat && <Check className="w-3.5 h-3.5" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-3 pt-4 border-t border-[#E8E1D4]">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6F6A60] uppercase tracking-wider font-semibold">Max Price</span>
              <span className="text-[#B99A5B] font-semibold font-sans">₹{maxPrice.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="10000"
              max="150000"
              step="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#B99A5B] cursor-pointer bg-[#F4EFE6]"
            />
            <div className="flex justify-between text-[10px] text-[#6F6A60]">
              <span>₹10,000</span>
              <span>₹1,50,000+</span>
            </div>
          </div>
        </aside>

        {/* Right Area: Sort & Product Grid */}
        <div className="flex-1 w-full space-y-6 sm:space-y-8">
          {/* Controls Bar: Search & Sort Options */}
          <div className="scroll-reveal p-3.5 sm:p-4 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 shadow-xs">
            <span className="text-xs text-[#6F6A60]">
              Showing <strong className="text-[#171717] font-semibold">{filteredArtworks.length}</strong> Masterworks
            </span>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Search artwork or artist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#FAF8F2] border border-[#E8E1D4] text-xs text-[#171717] placeholder-[#6F6A60]/60 px-3 py-2 rounded-sm focus:outline-none focus:border-[#B99A5B] flex-1 sm:w-52"
              />

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] sm:text-[11px] text-[#6F6A60] uppercase tracking-wider font-semibold">Sort:</span>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="bg-[#FAF8F2] border border-[#E8E1D4] text-xs text-[#171717] px-2.5 py-2 rounded-sm focus:outline-none focus:border-[#B99A5B] cursor-pointer"
                >
                  <option value="av-choice">AV Choice</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Artwork Cards Grid (Compact 4:5 cards, 2-col mobile / 3-col tablet / 4-col desktop) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {filteredArtworks.map((art) => {
              const inCartItem = (cart || []).find((c) => c.id === art.id);
              const inCartQty = inCartItem ? Math.max(1, Number(inCartItem.quantity) || 1) : 0;
              return (
                <div key={art.id} className="h-full">
                  <ShopArtworkCard
                    art={art}
                    inCartQty={inCartQty}
                    onAddToCart={handleAddToCart}
                    onToggleWishlist={handleToggleWishlist}
                    isWishlisted={wishlist.some((w) => w.id === art.id)}
                  />
                </div>
              );
            })}
          </div>

          {filteredArtworks.length === 0 && (
            <div className="py-20 text-center space-y-4 bg-[#FFFFFF] border border-[#E8E1D4] p-12 rounded-sm shadow-xs">
              <p className="font-serif text-xl text-[#6F6A60]">No ready-to-ship pieces match your current filters.</p>
              <button
                onClick={() => { setSelectedCategory("All Works"); setMaxPrice(150000); setSearchQuery(""); }}
                className="px-6 py-2.5 bg-[#B99A5B] hover:bg-[#A38548] text-[#171717] hover:text-[#FAF8F2] text-xs font-semibold uppercase tracking-wider rounded-sm shadow-xs"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// Artwork Card with Autoplay Photo Carousel, Actual Price (no "Starting at"), and exact slug link
function ShopArtworkCard({ art, inCartQty = 0, onAddToCart, onToggleWishlist, isWishlisted }) {
  const { formatPrice } = useCurrency();
  return (
    <div className="polaroid-card washi-tape-strip p-0 rounded-xl overflow-hidden flex flex-col justify-between h-full border border-[#E8E1D4] dark:border-[#2D2B26] shadow-md text-left">
      
      {/* Autoplay Photo Carousel (Unified 4:5 Ratio, clean photo) */}
      <div className="relative w-full overflow-hidden border-b border-[#E8E1D4] dark:border-[#2D2B26] shrink-0">
        <CardImageCarousel
          images={art.images}
          alt={art.name}
          intervalMs={3500}
          aspectRatioClass="aspect-[4/5] w-full"
        >
          <div className="absolute top-2 left-2 z-10 flex flex-col items-start gap-1 max-w-[65%]">
            {(art.category || art.artStyleName) && (
              <span className="truncate max-w-full px-2 py-0.5 rounded-full bg-[#FAF8F2]/90 dark:bg-[#181816]/90 backdrop-blur-md text-[9px] font-mono text-[#8C6D2B] dark:text-[#D8B772] uppercase tracking-wider font-semibold border border-[#E8E1D4] dark:border-[#2D2B26] shadow-xs">
                {art.category || art.artStyleName}
              </span>
            )}
            {art.isOutOfStock && (
              <span className="backdrop-blur-md px-2 py-0.5 text-[9px] uppercase tracking-wider rounded-xs font-bold border shadow-xs bg-red-50 text-red-800 border-red-300">
                Out of Stock
              </span>
            )}
          </div>

          <button
            onClick={() => onToggleWishlist(art)}
            aria-label="Save to Wishlist"
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#FAF8F2]/90 dark:bg-[#181816]/90 backdrop-blur-md flex items-center justify-center text-[#6F6A60] hover:text-rose-500 transition-colors border border-[#E8E1D4] dark:border-[#2D2B26] shadow-xs z-10 cursor-pointer"
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
          </button>
        </CardImageCarousel>
      </div>

      {/* Gallery Placard Beneath Artwork (Compact 4:5 Product Card) */}
      <div className="gallery-placard p-2 sm:p-3 flex-1 flex flex-col justify-between gap-1.5 min-w-0">
        <div className="flex items-start justify-between gap-1.5 sm:gap-2 min-w-0">
          <Link href={`/shop/${art.slug}`} className="block min-w-0 flex-1">
            <h3 className="font-serif text-[11.5px] sm:text-sm font-bold leading-snug text-[#1E4D57] dark:text-[#9AD0D9] line-clamp-2">
              {art.name}
            </h3>
          </Link>
          {(art.dimensions?.split(" ")?.[0] || art.size) && (
            <span className="h-5 sm:h-6 inline-flex items-center justify-center shrink-0 max-w-[46px] sm:max-w-[58px] truncate px-1.5 rounded-md bg-[#FAF8F2] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] text-[9px] sm:text-[10px] font-mono text-[#8C6D2B] dark:text-[#D8B772] uppercase tracking-tight font-semibold leading-none">
              {art.dimensions?.split(" ")?.[0] || art.size}
            </span>
          )}
        </div>

        {/* Bottom Price & Action Row (Always single-row aligned across all price lengths) */}
        <div className="flex flex-nowrap items-center justify-between gap-1 sm:gap-2 pt-0.5 min-w-0">
          <span className="font-mono text-[10.5px] sm:text-xs font-black text-[#121110] dark:text-[#FACC15] tracking-tighter sm:tracking-tight whitespace-nowrap shrink-0 tabular-nums">
            {formatPrice(art.price || 0)}
          </span>

          <div className="flex items-center gap-1 shrink-0 ml-auto">
            <button
              onClick={() => !art.isOutOfStock && onAddToCart(art)}
              disabled={art.isOutOfStock}
              aria-label={art.isOutOfStock ? "Out of Stock" : inCartQty > 0 ? `Add another to cart (${inCartQty} in bag)` : "Add to cart"}
              className={`relative w-6 h-6 sm:w-7 sm:h-7 border rounded-md flex items-center justify-center transition-colors shadow-xs shrink-0 ${
                art.isOutOfStock
                  ? "bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed"
                  : "bg-[#FAF8F2] dark:bg-[#181816] hover:bg-[#F4EFE6] text-[#B99A5B] border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] cursor-pointer"
              }`}
              title={art.isOutOfStock ? "Out of Stock" : inCartQty > 0 ? `In Bag: ${inCartQty} (click to add 1 more)` : "Add to Bag"}
            >
              <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              {inCartQty > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[14px] h-[14px] sm:min-w-[15px] sm:h-[15px] px-1 rounded-full bg-[#B99A5B] text-[#121110] text-[8.5px] sm:text-[9px] font-mono font-black flex items-center justify-center leading-none shadow-xs">
                  {inCartQty}
                </span>
              )}
            </button>
            <Link
              href={`/shop/${art.slug}`}
              className="h-6 sm:h-7 bg-[#121110] dark:bg-[#FAF8F5] hover:bg-[#B99A5B] dark:hover:bg-[#B99A5B] text-[#FAF8F5] dark:text-[#121110] hover:text-[#121110] px-1.5 sm:px-2.5 rounded-md text-[8.5px] sm:text-[10px] font-mono font-bold uppercase tracking-tighter sm:tracking-tight transition-colors inline-flex items-center justify-center gap-1 shadow-xs whitespace-nowrap shrink-0"
            >
              <span>View Piece</span>
              <ArrowRight className="hidden xl:inline w-2.5 h-2.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
