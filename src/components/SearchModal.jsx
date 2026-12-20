"use client";
import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowUpRight, Sparkles, User, ShoppingBag } from "lucide-react";
import { SHOP_ARTWORKS, SHOP_CATEGORIES } from "@/data/shopProductsData";
import { MARKETPLACE_ARTISTS } from "@/data/artistsMarketplaceData";

export default function SearchModal({ isOpen, onClose, onSelectProduct }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState(SHOP_ARTWORKS);
  const [artists, setArtists] = useState(MARKETPLACE_ARTISTS);

  // Fetch dynamic database items if available
  useEffect(() => {
    if (!isOpen) return;

    fetch("/api/public/shop/products", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products)) {
          const dbProducts = data.products.map((p) => ({
            id: p.id,
            slug: p.slug,
            name: p.title,
            title: p.title,
            artist: p.artisanName || "Master Artisan",
            artisanName: p.artisanName,
            category: p.category || p.artStyleName || "Original Art",
            price: p.price,
            formattedPrice: p.formattedPrice || `₹${(p.price || 0).toLocaleString("en-IN")}`,
            image: Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : (p.image || "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80"),
            medium: p.medium || p.artStyleName,
            description: p.description || "",
          }));
          setProducts(dbProducts);
        }
      })
      .catch(() => {});

    fetch("/api/public/artists", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.artists)) {
          const dbArtists = data.artists.map((a) => ({
            id: a.id,
            slug: a.slug,
            name: a.name,
            specialty: (a.styles && a.styles[0]) || a.specialty || "Custom Portrait Artist",
            city: a.location || a.city || "India",
            image: a.avatar || a.coverImage || a.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
            startingPrice: a.startingPrice || 1800,
            styles: a.styles || [],
            mediums: a.mediums || [],
            tagline: a.tagline || a.bio || "",
          }));
          setArtists(dbArtists);
        }
      })
      .catch(() => {});
  }, [isOpen]);

  const q = query.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!q) return [];
    return products.filter((p) => {
      const name = (p.name || p.title || "").toLowerCase();
      const artist = (p.artist || p.artisanName || "").toLowerCase();
      const category = (p.category || "").toLowerCase();
      const medium = (p.medium || "").toLowerCase();
      const desc = (p.description || "").toLowerCase();
      return name.includes(q) || artist.includes(q) || category.includes(q) || medium.includes(q) || desc.includes(q);
    });
  }, [products, q]);

  const filteredArtists = useMemo(() => {
    if (!q) return [];
    return artists.filter((a) => {
      const name = (a.name || "").toLowerCase();
      const specialty = (a.specialty || "").toLowerCase();
      const city = (a.city || "").toLowerCase();
      const styles = Array.isArray(a.styles) ? a.styles.join(" ").toLowerCase() : "";
      const mediums = Array.isArray(a.mediums) ? a.mediums.join(" ").toLowerCase() : "";
      const tagline = (a.tagline || "").toLowerCase();
      return name.includes(q) || specialty.includes(q) || city.includes(q) || styles.includes(q) || mediums.includes(q) || tagline.includes(q);
    });
  }, [artists, q]);

  if (!isOpen) return null;

  const handleProductClick = (prod) => {
    if (onSelectProduct) onSelectProduct(prod);
    const targetSlug = prod.slug || prod.id;
    router.push(`/shop/${targetSlug}`);
    onClose();
  };

  const handleArtistClick = (artist) => {
    const targetSlug = artist.slug || artist.id;
    router.push(`/artists/${targetSlug}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#FAF8F5]/98 bg-paper-ruled backdrop-blur-md flex flex-col p-6 sm:p-12 animate-in fade-in duration-200 text-left">
      {/* Header */}
      <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between border-b border-[#E8E1D4] pb-6">
        <div className="flex items-center gap-3">
          <Search className="w-6 h-6 text-[#8C6D2B]" />
          <span className="font-serif text-2xl text-[#171717] uppercase tracking-tight">
            Search Artiste Viva
          </span>
          <span className="tag-mustard text-xs font-mono ml-2">ATELIER ARCHIVE</span>
        </div>

        <button
          onClick={onClose}
          className="p-2 text-[#6F6A60] hover:text-[#171717] transition-colors cursor-pointer"
          aria-label="Close search"
        >
          <X className="w-7 h-7" />
        </button>
      </div>

      {/* Input */}
      <div className="max-w-[1440px] w-full mx-auto py-8">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by artwork name, art style (Pebble, Supari, Charcoal), or artist..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm py-4 px-6 text-base sm:text-xl text-[#171717] placeholder-[#6F6A60]/60 focus:outline-none transition-colors shadow-2xs"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6F6A60] hover:text-[#171717] cursor-pointer p-1"
              aria-label="Clear query"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Search Results */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 overflow-y-auto space-y-8 pr-2">
        {query && (
          <>
            {/* Products Results */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B99A5B] flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                <span>Shop Original Artworks ({filteredProducts.length})</span>
              </h4>
              {filteredProducts.length === 0 ? (
                <p className="text-xs font-mono text-[#6F6A60]">No shop artworks matched "{query}".</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {filteredProducts.map((prod) => (
                    <div
                      key={prod.id}
                      onClick={() => handleProductClick(prod)}
                      className="bg-[#FFFFFF] border border-[#E8E1D4] p-3 group cursor-pointer hover:border-[#B99A5B] rounded-sm shadow-2xs transition-all"
                    >
                      <img
                        src={prod.image}
                        alt={prod.name || prod.title}
                        className="w-full aspect-square object-cover rounded-sm mb-2"
                      />
                      <p className="text-xs font-serif font-bold text-[#171717] truncate group-hover:text-[#B99A5B]">
                        {prod.name || prod.title}
                      </p>
                      <p className="text-[11px] text-[#6F6A60] truncate">{prod.artist || prod.artisanName}</p>
                      <p className="text-xs font-bold text-[#B99A5B] mt-1">{prod.formattedPrice}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Artists Results */}
            <div className="space-y-4 pt-4 border-t border-[#E8E1D4]">
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B99A5B] flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>Custom Portrait Artists ({filteredArtists.length})</span>
              </h4>
              {filteredArtists.length === 0 ? (
                <p className="text-xs font-mono text-[#6F6A60]">No portrait artists matched "{query}".</p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredArtists.map((artist) => (
                    <div
                      key={artist.id}
                      onClick={() => handleArtistClick(artist)}
                      className="bg-[#FFFFFF] border border-[#E8E1D4] p-4 group cursor-pointer flex items-center gap-4 hover:border-[#B99A5B] rounded-sm shadow-2xs transition-all"
                    >
                      <img
                        src={artist.image}
                        alt={artist.name}
                        className="w-14 h-14 rounded-full object-cover border border-[#E8E1D4]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-serif font-bold text-[#171717] group-hover:text-[#B99A5B] truncate">
                          {artist.name}
                        </p>
                        <p className="text-xs text-[#B99A5B] truncate">{artist.specialty}</p>
                        <p className="text-[11px] text-[#6F6A60] truncate">{artist.city}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {!query && (
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6F6A60]">
              Popular Art Categories & Styles
            </h4>
            <div className="flex flex-wrap gap-2">
              {[
                "Pencil Sketch",
                "Charcoal & Graphite",
                "Watercolour",
                "Acrylic Canvas",
                "Oil Painting",
                "Pebble Art",
                "Supari Art",
                "Quilled Art",
                "Custom Portraits"
              ].map((style) => (
                <button
                  key={style}
                  onClick={() => setQuery(style)}
                  className="px-4 py-2 bg-[#FFFFFF] border border-[#E8E1D4] hover:border-[#B99A5B] text-xs text-[#171717] hover:text-[#B99A5B] rounded-sm transition-colors shadow-2xs cursor-pointer"
                >
                  {style}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
