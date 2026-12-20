"use client";
import { useParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from "react";
import Link from 'next/link';
import { Star, Heart, ShoppingBag, ArrowLeft, ShieldCheck, Truck, RotateCcw, Check, Sparkles, MapPin, X, ZoomIn, Share2, MessageSquarePlus, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { useStore } from "@/app/StoreProvider";
import { useCurrency } from "@/context/CurrencyContext";
import { getProductBySlug, SHOP_ARTWORKS } from "@/data/shopProductsData";
import CardImageCarousel from "@/components/CardImageCarousel";
import ReviewsSection from "@/components/ReviewsSection";
import TiltCard3D from "@/components/TiltCard3D";
import { subscribeLiveSync } from "@/lib/liveSync";

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { handleAddToCart, handleToggleWishlist, wishlist, cart } = useStore();

  const initialMatch = getProductBySlug(slug);
  const initialProduct = initialMatch || SHOP_ARTWORKS[0];
  const [product, setProduct] = useState({
    ...initialProduct,
    acceptsMadeToOrder: initialMatch ? initialMatch.acceptsMadeToOrder !== false : false,
    rating: 0,
    reviewsCount: 0,
  });
  const [quantity, setQuantity] = useState(1);
  const [activeLightboxIndex, setActiveLightboxIndex] = useState(null);
  const [copied, setCopied] = useState(false);
  const { formatPrice } = useCurrency();

  const galleryImages = (product.images && product.images.length > 0
    ? product.images
    : [product.image || "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80"]
  ).filter(Boolean);

  useEffect(() => {
    if (activeLightboxIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setActiveLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % galleryImages.length));
      } else if (e.key === "ArrowLeft") {
        setActiveLightboxIndex((prev) => (prev === null ? 0 : (prev - 1 + galleryImages.length) % galleryImages.length));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeLightboxIndex, galleryImages.length]);

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  useEffect(() => {
    if (!slug) return;
    const loadProduct = () => {
      fetch(`/api/public/shop/products/${slug}`, { cache: 'no-store' })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.product) {
            const p = data.product;
            setProduct({
              id: p.id,
              slug: p.slug,
              name: p.title,
              title: p.title,
              category: p.category || p.artStyleName,
              artist: p.artisanName,
              artistLocation: p.artisanLocation || "India",
              rating: Number(p.rating) || 0,
              reviewsCount: Number(p.reviewsCount) || 0,
              price: p.price,
              formattedPrice: p.formattedPrice,
              isAVChoice: true,
              images: p.images?.length > 0 ? p.images : ["https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80"],
              medium: p.medium,
              size: p.dimensions,
              dimensions: p.dimensions,
              stock: p.stock,
              isOutOfStock: Boolean(p.isOutOfStock),
              acceptsMadeToOrder: p.acceptsMadeToOrder !== false,
              dispatchDays: p.dispatchDays,
              description: p.description
            });
          }
        })
        .catch(() => {});
    };

    loadProduct();
    return subscribeLiveSync(['shop', 'all'], loadProduct);
  }, [slug]);

  const isWishlisted = (wishlist || []).some((item) => item.id === product.id);
  const inBagItem = (cart || []).find((item) => item.id === product.id);
  const inBagQty = inBagItem ? Math.max(1, Number(inBagItem.quantity) || 1) : 0;
  const rawStock = Number(product.stock);
  const maxStock = rawStock > 0 ? rawStock : 50;

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-notebook-ruled text-[#121110] dark:text-[#FAF8F5] pb-36 sm:pb-24 text-left">
      {/* Breadcrumb Header */}
      <div className="bg-[#F4EFE6] dark:bg-[#181816] border-b border-[#E8E1D4] dark:border-[#2D2B26] py-3 px-4 sm:px-10 lg:px-16 text-xs text-[#6F6A60] dark:text-[#A8A196]">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none whitespace-nowrap">
            <Link href="/" className="hover:text-[#B99A5B] transition-colors">Home</Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-[#B99A5B] transition-colors">Shop Gallery</Link>
            <span>/</span>
            <span className="text-[#171717] dark:text-[#FAF8F5] font-semibold truncate max-w-[200px] sm:max-w-none">{product.name}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleShare}
              className="hover:text-[#B99A5B] transition-colors inline-flex items-center gap-1.5 cursor-pointer font-bold px-2.5 py-1 bg-white/80 dark:bg-white/5 border border-[#121110]/15 dark:border-[#FAF8F5]/15 rounded-xs text-[11px]"
              title="Share artwork link"
            >
              <Share2 className="w-3 h-3 text-[#B99A5B]" />
              <span>{copied ? "COPIED" : "SHARE"}</span>
            </button>
            <a
              href="#customer-reviews"
              className="hover:text-[#B99A5B] transition-colors inline-flex items-center gap-1.5 cursor-pointer font-bold px-2.5 py-1 bg-white/80 dark:bg-white/5 border border-[#121110]/15 dark:border-[#FAF8F5]/15 rounded-xs text-[11px]"
              title="Read or write artwork reviews"
            >
              <MessageSquarePlus className="w-3 h-3 text-[#B99A5B]" />
              <span>REVIEW</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Details Container */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Product Image Gallery with Autoplay & 3D Tilt (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <TiltCard3D maxTilt={4} className="w-full">
              <div className="relative bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm overflow-hidden shadow-xs gallery-frame">
                <div className="matting-inner">
                  <CardImageCarousel
                    images={product.images}
                    alt={product.name}
                    intervalMs={3500}
                    aspectRatioClass="h-[320px] sm:h-[560px] w-full"
                  >
                    <button
                      onClick={() => handleToggleWishlist(product)}
                      className="absolute top-4 right-4 p-3 bg-[#FAF8F2]/90 backdrop-blur-md border border-[#E8E1D4] text-[#6F6A60] hover:text-[#B99A5B] rounded-sm transition-colors shadow-xs z-10"
                      aria-label="Save to Wishlist"
                    >
                      <Heart className={`w-5 h-5 ${isWishlisted ? "fill-[#B99A5B] text-[#B99A5B]" : ""}`} />
                    </button>
                    <span className="absolute top-4 left-4 bg-[#FAF8F2]/95 backdrop-blur-md px-3 py-1 text-xs uppercase tracking-wider text-[#B99A5B] rounded-sm font-semibold border border-[#E8E1D4] shadow-xs z-10">
                      {product.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveLightboxIndex(0)}
                      className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 bg-[#121110]/85 dark:bg-[#FAF8F5]/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#B99A5B]/40 text-[#FAF8F5] dark:text-[#121110] text-[10px] font-mono tracking-wider uppercase hover:bg-black transition-colors shadow-md cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5 text-[#B99A5B]" />
                      <span>Expand Photo</span>
                    </button>
                  </CardImageCarousel>
                </div>
              </div>
            </TiltCard3D>

            {/* Thumbnail preview list (Clickable to open expandable photo at exact index) */}
            {galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveLightboxIndex(idx)}
                    className="w-20 h-20 rounded-sm overflow-hidden border border-[#E8E1D4] hover:border-[#B99A5B] bg-[#FFFFFF] shrink-0 shadow-2xs transition-all cursor-pointer group"
                    title={`View image ${idx + 1} in gallery`}
                  >
                    <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Product Specs & Actions (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#B99A5B] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Original Handcrafted Piece</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#171717] mt-2 font-normal">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6F6A60] mt-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span>By Master Artisan <strong className="text-[#171717]">{product.artist}</strong></span>
                  {product.artistLocation && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#B99A5B]" />
                        {product.artistLocation}
                      </span>
                    </>
                  )}
                  <span>•</span>
                  {Number(product.reviewsCount || 0) > 0 && Number(product.rating || 0) > 0 ? (
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-[#8C6D2B] dark:text-[#D8B772]">
                      <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                      <span>{Number(product.rating).toFixed(1)} ({product.reviewsCount} {product.reviewsCount === 1 ? "review" : "reviews"})</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#6F6A60] dark:text-[#A8A196]">
                      No reviews yet
                    </span>
                  )}
                </div>
                <a
                  href="#customer-reviews"
                  className="hover:text-[#B99A5B] transition-colors inline-flex items-center gap-1.5 cursor-pointer font-bold px-2 py-0.5 bg-white/80 dark:bg-white/5 border border-[#121110]/15 dark:border-[#FAF8F5]/15 rounded-xs text-[10px]"
                >
                  <MessageSquarePlus className="w-3 h-3 text-[#B99A5B]" />
                  <span>REVIEW</span>
                </a>
              </div>
            </div>

            {/* Price tag: Display actual price converted to active currency */}
            <div className="py-4 border-y border-[#E8E1D4] flex items-center justify-between">
              <div>
                <span className="block text-[10px] uppercase text-[#6F6A60] font-semibold tracking-wider">Price</span>
                <span className="font-serif text-3xl font-bold text-[#B99A5B] font-sans">
                  {formatPrice(product.price)}
                </span>
              </div>
              <span className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-sm font-medium">
                ✓ Ready to Ship ({product.dispatchDays || 2}-4 Days)
              </span>
            </div>

            {/* Specifications */}
            <div className="space-y-2 text-xs bg-[#FFFFFF] dark:bg-[#181816] p-4 rounded-sm border border-[#E8E1D4] dark:border-[#2D2B26] shadow-xs">
              <div className="flex justify-between py-1 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
                <span className="text-[#6F6A60] dark:text-[#D1C9BD]">Medium</span>
                <span className="text-[#171717] dark:text-[#FAF8F2] font-semibold text-right max-w-[65%]">{product.medium}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
                <span className="text-[#6F6A60] dark:text-[#D1C9BD]">Dimensions</span>
                <span className="text-[#171717] dark:text-[#FAF8F2] font-semibold">{product.dimensions || product.size}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-[#6F6A60] dark:text-[#D1C9BD]">Availability</span>
                {product.isOutOfStock ? (
                  <span className="text-red-700 dark:text-red-300 font-semibold bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-2 py-0.5 rounded-sm">
                    Out of Stock
                  </span>
                ) : (
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-sm">
                    In Stock ({product.stock || 1} available)
                  </span>
                )}
              </div>
            </div>

            {/* Description (Item 32) */}
            {product.description && (
              <div className="space-y-1.5 pt-1">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
                  About this Artwork
                </span>
                <p className="text-xs sm:text-sm text-[#4A463E] dark:text-[#D1C9BD] leading-relaxed font-sans bg-[#FFFFFF] dark:bg-[#181816] p-4 rounded-sm border border-[#E8E1D4] dark:border-[#2D2B26] shadow-xs whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-3 pt-2">
              {!product.isOutOfStock && (
                <div className="p-3 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm flex flex-wrap items-center justify-between gap-3 shadow-xs">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#B3ADA2] font-semibold block">
                      Select Quantity
                    </span>
                    <span className="text-[11px] text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
                      {rawStock > 0 ? `${rawStock} available in stock` : "Ready to ship"}
                      {inBagQty > 0 ? ` • ${inBagQty} already in bag` : ""}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FAF8F2] dark:bg-[#0F0F0D] rounded-sm">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#171717] dark:text-[#FAF8F5] hover:bg-[#E8E1D4]/60 dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span
                        className="w-9 text-center font-mono text-sm font-bold text-[#171717] dark:text-[#FAF8F5]"
                        aria-label="Selected quantity"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                        disabled={quantity >= maxStock}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#171717] dark:text-[#FAF8F5] hover:bg-[#E8E1D4]/60 dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={() => !product.isOutOfStock && handleAddToCart(product, quantity)}
                disabled={product.isOutOfStock}
                className={`w-full py-4 font-bold text-xs uppercase tracking-widest transition-colors rounded-sm flex items-center justify-center gap-2 shadow-md ${
                  product.isOutOfStock
                    ? "bg-stone-200 dark:bg-stone-800 text-stone-500 dark:text-stone-400 cursor-not-allowed"
                    : "bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] hover:text-[#FAF8F2] cursor-pointer"
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {product.isOutOfStock
                    ? "Currently Out of Stock"
                    : quantity > 1
                    ? `Add ${quantity} to Shopping Bag (${formatPrice((Number(product.price) || 0) * quantity)})`
                    : "Add to Shopping Bag"}
                </span>
              </button>

              {product.acceptsMadeToOrder !== false && (
                <>
                  <Link
                    href={`/shop/${product.slug}/commission`}
                    className="w-full py-3.5 bg-[#FFFFFF] dark:bg-[#181816] hover:bg-[#F4EFE6] dark:hover:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] text-[#171717] dark:text-[#FAF8F2] hover:text-[#B99A5B] font-semibold text-xs uppercase tracking-widest transition-colors rounded-sm flex items-center justify-center gap-2 shadow-xs"
                  >
                    <Sparkles className="w-4 h-4 text-[#B99A5B]" />
                    <span>Commission This Piece</span>
                  </Link>
                  <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A196] text-center font-sans">
                    If this piece is out of stock, you can order a fresh one from here.
                  </p>
                </>
              )}
            </div>

            {/* Guarantees */}
            <div className="space-y-3 text-xs text-[#6F6A60] pt-4 border-t border-[#E8E1D4]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#B99A5B]" />
                <span>100% Guaranteed Genuine Handmade Indian Artwork</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#B99A5B]" />
                <span>Insured Pan-India Doorstep Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Real Customer Reviews Section on Product Page */}
        <div id="customer-reviews" className="mt-12 sm:mt-16 scroll-mt-20">
          <ReviewsSection
            targetType="product"
            targetSlug={product.slug}
            targetTitle={product.name}
            heading={`Reviews for ${product.name}`}
            subheading="Verified reviews and collector photos for this handcrafted artwork."
          />
        </div>
      </div>

      {/* Floating Mobile Sticky Add to Bag Bar (Above Bottom Nav) */}
      <div className="lg:hidden fixed bottom-15 left-0 right-0 z-30 bg-[#FAF8F2]/95 dark:bg-[#181816]/95 backdrop-blur-md border-t border-[#E8E1D4] dark:border-[#2D2B26] px-4 py-2.5 flex items-center justify-between shadow-[0_-4px_16px_rgba(0,0,0,0.12)]">
        <div className="flex flex-col">
          <span className="text-[10px] text-[#6F6A60] dark:text-[#B3ADA2] uppercase tracking-wider font-semibold">
            {quantity > 1 ? `Total (${quantity})` : "Total Price"}
          </span>
          <span className="text-base font-bold text-[#B99A5B] font-sans">
            {formatPrice((Number(product.price) || 0) * quantity)}
          </span>
        </div>
        <button
          onClick={() => !product.isOutOfStock && handleAddToCart(product, quantity)}
          disabled={product.isOutOfStock}
          className={`px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-xs active:scale-95 ${
            product.isOutOfStock
              ? "bg-stone-200 text-stone-500 cursor-not-allowed"
              : "bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] cursor-pointer"
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>{product.isOutOfStock ? "Out of Stock" : quantity > 1 ? `Add (${quantity}) to Bag` : "Add to Bag"}</span>
        </button>
      </div>

      {/* Expandable Interactive Gallery Lightbox Modal */}
      {activeLightboxIndex !== null && galleryImages[activeLightboxIndex] && (
        <div 
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setActiveLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-5xl flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar: Counter & Close */}
            <div className="w-full flex items-center justify-between mb-3 px-2">
              <span className="text-xs font-mono text-white/80 tracking-widest uppercase">
                Image {activeLightboxIndex + 1} of {galleryImages.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveLightboxIndex(null)}
                className="text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
                aria-label="Close image viewer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Main Image Stage with Prev / Next Buttons */}
            <div className="relative w-full flex items-center justify-center">
              {galleryImages.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveLightboxIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
                  }
                  aria-label="Previous image"
                  className="absolute left-1 sm:left-3 z-20 p-2.5 sm:p-3 rounded-full bg-black/70 hover:bg-[#B99A5B] text-white hover:text-[#121110] border border-white/20 shadow-lg transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              <img
                src={galleryImages[activeLightboxIndex]}
                alt={`${product.name} (${activeLightboxIndex + 1})`}
                className="max-h-[72vh] w-auto max-w-full object-contain rounded-sm border border-white/20 shadow-2xl select-none"
              />

              {galleryImages.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveLightboxIndex((prev) => (prev + 1) % galleryImages.length)
                  }
                  aria-label="Next image"
                  className="absolute right-1 sm:right-3 z-20 p-2.5 sm:p-3 rounded-full bg-black/70 hover:bg-[#B99A5B] text-white hover:text-[#121110] border border-white/20 shadow-lg transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Artwork Title */}
            <p className="mt-3 text-xs font-mono text-[#FACC15] uppercase tracking-wider text-center">
              {product.name} — By {product.artist}
            </p>

            {/* Bottom Thumbnail Strip for Direct Navigation */}
            {galleryImages.length > 1 && (
              <div className="mt-4 flex items-center gap-2 overflow-x-auto max-w-full px-2 py-1">
                {galleryImages.map((thumb, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveLightboxIndex(idx)}
                    aria-label={`View photo ${idx + 1}`}
                    className={`w-14 h-14 rounded-sm overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      idx === activeLightboxIndex
                        ? "border-[#FACC15] scale-105 opacity-100"
                        : "border-white/20 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={thumb} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
