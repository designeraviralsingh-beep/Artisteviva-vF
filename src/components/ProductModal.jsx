"use client";
import React, { useState, useEffect } from "react";
import { X, Heart, ShoppingBag, ShieldCheck, ArrowRight, Check, Minus, Plus } from "lucide-react";

import { useStore } from '@/app/StoreProvider';
import { useCurrency } from '@/context/CurrencyContext';

export default function ProductModal({ product, onClose, wishlist, onToggleWishlist, onAddToCart, onOpenCommission }) {
  const { formatPrice } = useCurrency();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const isWishlisted = wishlist.some((item) => item.id === product.id);
  const rawStock = Number(product.stock);
  const maxStock = rawStock > 0 ? rawStock : 50;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200 text-left">
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] w-full max-w-3xl rounded-sm overflow-hidden shadow-2xl relative grid md:grid-cols-12 gap-0 max-h-[90vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-[#FAF8F2]/90 text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4] rounded-sm transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Product Image (6 cols) */}
        <div className="md:col-span-6 bg-[#FAF8F2] relative min-h-[300px] flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-[#E8E1D4]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full max-h-[450px] object-cover rounded-sm border border-[#E8E1D4] shadow-sm"
          />
        </div>

        {/* Right Column: Product Specs & CTAs (6 cols) */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6 overflow-y-auto bg-[#FFFFFF]">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#B99A5B]">
                {product.category}
              </span>
              <h3 className="text-2xl font-serif font-bold text-[#171717] mt-1">
                {product.name}
              </h3>
              <p className="text-xs text-[#6F6A60] mt-0.5">{product.artist}</p>
            </div>

            <p className="text-3xl font-serif font-bold text-[#B99A5B]">
              {formatPrice(product.price || product.formattedPrice || 0)}
            </p>

            <p className="text-xs text-[#6F6A60] leading-relaxed">
              {product.description}
            </p>

            <div className="p-3 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs space-y-1.5 text-[#6F6A60]">
              <div className="flex justify-between">
                <span>Medium / Technique:</span>
                <span className="font-semibold text-[#171717]">{product.medium}</span>
              </div>
              <div className="flex justify-between">
                <span>Craft Authenticity:</span>
                <span className="font-semibold text-[#B99A5B] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> 100% Handmade
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E8E1D4]">
            {!product.isOutOfStock && (
              <div className="flex items-center justify-between bg-[#FAF8F2] border border-[#E8E1D4] px-3 py-2 rounded-sm">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-[#6F6A60]">
                  Quantity
                </span>
                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center border border-[#E8E1D4] bg-white rounded-sm">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 flex items-center justify-center text-[#171717] hover:bg-[#FAF8F2] disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center font-mono text-xs font-bold text-[#171717]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                      disabled={quantity >= maxStock}
                      aria-label="Increase quantity"
                      className="w-7 h-7 flex items-center justify-center text-[#171717] hover:bg-[#FAF8F2] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  {rawStock > 0 && (
                    <span className="text-[10px] font-mono text-[#6F6A60]">
                      Max {rawStock}
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  if (!product.isOutOfStock) onAddToCart(product, quantity);
                }}
                disabled={product.isOutOfStock}
                className="btn-editorial-primary text-xs py-3 justify-center cursor-pointer disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{product.isOutOfStock ? "OUT OF STOCK" : quantity > 1 ? `ADD ${quantity} TO BAG` : "ADD TO BAG"}</span>
              </button>

              <button
                onClick={() => onToggleWishlist(product)}
                className={`btn-editorial-secondary text-xs py-3 justify-center cursor-pointer ${
                  isWishlisted ? "border-[#B99A5B] text-[#B99A5B]" : ""
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-[#B99A5B] text-[#B99A5B]" : ""}`} />
                <span>{isWishlisted ? "WISHLISTED" : "WISHLIST"}</span>
              </button>
            </div>

            <button
              onClick={() => {
                onClose();
                onOpenCommission();
              }}
              className="w-full text-xs text-[#B99A5B] hover:underline pt-1 block text-center font-medium cursor-pointer"
            >
              Want a similar custom piece created for you? Commission Artwork →
            </button>
            <p className="text-[11px] text-[#6F6A60] text-center">
              If this piece is out of stock, you can order a fresh one from here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
