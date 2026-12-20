"use client";
import React from "react";
import Link from "next/link";
import { X, Heart, ShoppingBag, Trash2 } from "lucide-react";

import { useCurrency } from '@/context/CurrencyContext';

export default function WishlistDrawer({ isOpen, onClose, wishlist, onRemoveWishlist, onAddToCart }) {
  const { formatPrice } = useCurrency();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#FAF8F5] bg-paper-ruled border-l border-[#E8E1D4] h-full flex flex-col justify-between p-4 sm:p-6 text-left shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-4">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#8C6D2B] fill-[#8C6D2B]" />
            <h3 className="text-xl font-serif text-[#171717] uppercase tracking-tight">
              Wishlist ({wishlist.length})
            </h3>
            <span className="tag-mustard text-[10px]">SAVED</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#6F6A60] hover:text-[#171717] cursor-pointer"
            aria-label="Close wishlist"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {wishlist.length === 0 ? (
            <div className="text-center py-16 space-y-3 text-[#6F6A60]">
              <Heart className="w-12 h-12 stroke-[1] mx-auto text-[#E8E1D4]" />
              <p className="text-sm">Your wishlist is empty.</p>
              <p className="text-xs text-[#6F6A60]/70">Explore trending products and click the heart to save your favorites.</p>
            </div>
          ) : (
            wishlist.map((item) => {
              const imgSrc = item.image || item.images?.[0] || "/logo.png";
              const itemName = item.name || item.title || "Original Artwork";
              const artistName = item.artist || item.artisanName || "Artiste Viva Artisan";
              const itemHref = `/shop/${item.slug || item.id}`;
              const displayPrice =
                item.price !== undefined && item.price !== null
                  ? formatPrice(Number(item.price) || 0)
                  : item.formattedPrice || "";

              return (
                <div
                  key={item.id}
                  className="p-3 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm flex items-center gap-4 shadow-2xs hover:border-[#B99A5B]/60 transition-colors"
                >
                  <Link
                    href={itemHref}
                    onClick={onClose}
                    className="flex items-center gap-4 flex-1 min-w-0 group"
                    title={`View ${itemName}`}
                  >
                    <img
                      src={imgSrc}
                      alt={itemName}
                      className="w-16 h-20 object-cover rounded-sm shrink-0 border border-[#E8E1D4] bg-[#FAF8F2]"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-serif font-bold text-[#171717] group-hover:text-[#B99A5B] transition-colors truncate">
                        {itemName}
                      </h4>
                      <p className="text-xs text-[#6F6A60] truncate">{artistName}</p>
                      {displayPrice && (
                        <p className="text-xs font-bold text-[#B99A5B] mt-1">
                          {displayPrice}
                        </p>
                      )}
                      <span className="inline-block text-[10px] font-mono uppercase tracking-wider text-[#8C6D2B] group-hover:underline mt-0.5 font-semibold">
                        View Shop Profile →
                      </span>
                    </div>
                  </Link>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      onClick={() => onAddToCart(item)}
                      disabled={item.isOutOfStock}
                      className="p-1.5 bg-[#B99A5B] text-[#171717] hover:bg-[#A38548] rounded-sm text-xs font-semibold cursor-pointer disabled:opacity-40"
                      title={item.isOutOfStock ? "Out of Stock" : "Add to Bag"}
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onRemoveWishlist(item.id)}
                      className="p-1.5 text-[#6F6A60] hover:text-red-600 rounded-sm cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {wishlist.length > 0 && (
          <div className="border-t border-[#E8E1D4] pt-4">
            <button onClick={onClose} className="w-full btn-editorial-secondary justify-center cursor-pointer">
              CONTINUE SHOPPING
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
