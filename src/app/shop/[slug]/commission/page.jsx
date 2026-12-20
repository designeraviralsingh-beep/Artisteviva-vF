"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles, ShieldCheck, CheckCircle2, Lock, Send, Clock, Phone, Mail, User, Maximize2, FileText } from "lucide-react";
import confetti from "canvas-confetti";
import { getProductBySlug, SHOP_ARTWORKS } from "@/data/shopProductsData";

export default function CommissionSimilarPiecePage() {
  const { slug } = useParams();
  const router = useRouter();

  // Find product from static database, fallback to first shop artwork
  const initialProduct = getProductBySlug(slug) || SHOP_ARTWORKS[0];
  const [product, setProduct] = useState(initialProduct);

  // Form State
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Fetch dynamic product details if available from API
  useEffect(() => {
    if (!slug) return;
    fetch(`/api/public/shop/products/${slug}`)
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
            price: p.price,
            image: p.imageUrl || p.image,
            images: p.images || [p.imageUrl || p.image],
            medium: p.artStyleName || p.category,
            acceptsMadeToOrder: p.acceptsMadeToOrder !== false,
          });
        }
      })
      .catch(() => {});
  }, [slug]);

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validate Contact Details
    if (!customerName.trim() || customerName.trim().length < 2) {
      setError("Please provide your full name.");
      return;
    }
    if (!customerEmail.trim() || !customerEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid phone or WhatsApp number (minimum 10 digits).");
      return;
    }

    setLoading(true);

    const refImage = product.image || (product.images && product.images[0]) || "";
    const notesText = additionalNotes.trim();
    const payload = {
      name: customerName.trim(),
      email: customerEmail.trim(),
      phone: customerPhone.trim(),
      inquiryType: "commission_this_piece",
      sourcePage: `/shop/${slug}/commission`,
      message: `Commission This Piece Request for "${product.name || product.title}"\nArtist: ${product.artist || "Artisan"}${notesText ? `\nCustomer Notes / Questions: ${notesText}` : ""}`,
      metadata: {
        type: "commission_this_piece",
        productSlug: product.slug,
        productTitle: product.name || product.title,
        productImage: refImage,
        additionalNotes: notesText,
        artist: product.artist,
      },
    };

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to submit commission request.");
      }

      setSubmitted(true);
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
          colors: ["#B99A5B", "#171717", "#FAF8F5"],
        });
      } catch (_) {}
    } catch (err) {
      setError(err.message || "Failed to submit your inquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const productImage = product.image || (product.images && product.images[0]) || "/placeholder-art.jpg";

  return (
    <div className="bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-notebook-ruled min-h-screen text-[#121110] dark:text-[#FAF8F5] pb-24 text-left">
      {/* 1. Header & Navigation Breadcrumb */}
      <section className="w-full px-4 sm:px-10 lg:px-16 pt-20 sm:pt-28 pb-8 sm:pb-12 border-b border-[#E8E1D4] dark:border-[#2D2B26] bg-[#F4EFE6] dark:bg-[#181816]">
        <div className="max-w-4xl mx-auto">
          <Link
            href={`/shop/${product.slug}`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#6F6A60] dark:text-[#A8A29E] hover:text-[#B99A5B] transition-colors mb-4 group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Artwork</span>
          </Link>

          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#B99A5B] uppercase block mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Bespoke Artisan Commission</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl text-[#171717] dark:text-[#FAF8F5] font-bold tracking-tight">
            Commission This Piece
          </h1>
          <p className="font-sans text-xs sm:text-base text-[#6F6A60] dark:text-[#A8A29E] mt-2 leading-relaxed">
            Request an authentic, handcrafted original piece created by our master artisan inspired by &ldquo;{product.name || product.title}&rdquo;.
          </p>
          <div className="mt-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#FAF6EE] dark:bg-[#201E1A] border border-[#B99A5B]/40 rounded-sm text-xs text-[#8C6D2B] dark:text-[#D8B772] font-mono">
            <Clock className="w-3.5 h-3.5 shrink-0 text-[#B99A5B]" />
            <span>Artisan Notice: Commissioned artwork is handcrafted individually and typically takes a few days to complete before dispatch.</span>
          </div>
        </div>
      </section>

      {/* 2. Main Content & Commission Form */}
      <div className="max-w-4xl mx-auto px-4 sm:px-10 pt-8 sm:pt-12">
        {product.acceptsMadeToOrder === false ? (
          <div className="bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-lg p-8 sm:p-12 text-center shadow-md space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] dark:text-[#FAF8F5] font-semibold">
              Made-to-Order Commissions Unavailable
            </h2>
            <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A29E] max-w-lg mx-auto">
              This artisan offers &ldquo;{product.name || product.title}&rdquo; strictly as an original ready-to-ship work and does not accept made-to-order commissions for this piece.
            </p>
            <Link
              href={`/shop/${product.slug}`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#B99A5B] hover:bg-[#A38548] text-[#171717] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Product Page</span>
            </Link>
          </div>
        ) : submitted ? (
          <div className="bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-lg p-8 sm:p-12 text-center shadow-md space-y-6">
            <div className="w-16 h-16 bg-[#B99A5B]/10 text-[#B99A5B] rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] dark:text-[#FAF8F5] font-semibold">
                Commission Request Received!
              </h2>
              <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A29E] max-w-lg mx-auto">
                Thank you, <strong className="text-[#171717] dark:text-[#FAF8F5]">{customerName}</strong>. Our studio concierge and artist will review your request and connect with you on WhatsApp and Email within 24 hours with size mockups and pricing.
              </p>
            </div>

            <div className="p-4 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md text-left text-xs max-w-md mx-auto space-y-1.5 text-[#6F6A60] dark:text-[#A8A29E]">
              <p><strong className="text-[#171717] dark:text-[#FAF8F5]">Reference Artwork:</strong> {product.name || product.title}</p>
              <p><strong className="text-[#171717] dark:text-[#FAF8F5]">Contact Email:</strong> {customerEmail}</p>
              <p><strong className="text-[#171717] dark:text-[#FAF8F5]">Phone/WhatsApp:</strong> {customerPhone}</p>
              {additionalNotes.trim() && (
                <p><strong className="text-[#171717] dark:text-[#FAF8F5]">Questions / Notes:</strong> {additionalNotes.trim()}</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link
                href="/shop"
                className="w-full sm:w-auto px-6 py-3 bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] hover:text-[#FAF8F2] font-semibold text-xs uppercase tracking-widest rounded-sm transition-colors shadow-xs text-center"
              >
                Browse More Artworks
              </Link>
              <Link
                href="/"
                className="w-full sm:w-auto px-6 py-3 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] text-[#171717] dark:text-[#FAF8F5] font-semibold text-xs uppercase tracking-widest rounded-sm transition-colors text-center hover:border-[#B99A5B]"
              >
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Fixed Reference Photo Section */}
            <div className="bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-lg p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.2em] text-[#B99A5B] font-bold">
                  Reference Photo of the Product
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6F6A60] dark:text-[#A8A29E] bg-[#FAF8F2] dark:bg-[#21201B] px-2.5 py-1 rounded-sm border border-[#E8E1D4] dark:border-[#2D2B26]">
                  <Lock className="w-3 h-3 text-[#B99A5B]" />
                  <span>Fixed Reference (Auto-Attached)</span>
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="relative w-full sm:w-48 aspect-square rounded-md overflow-hidden border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FAF8F2] shrink-0">
                  <img
                    src={productImage}
                    alt={product.name || product.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 right-2 bg-black/70 backdrop-blur-xs text-[10px] text-white text-center py-0.5 rounded-xs">
                    Original Artwork Reference
                  </div>
                </div>

                <div className="space-y-2 flex-1">
                  <h3 className="font-serif text-lg sm:text-xl text-[#171717] dark:text-[#FAF8F5] font-semibold">
                    {product.name || product.title}
                  </h3>
                  <p className="text-xs text-[#6F6A60] dark:text-[#A8A29E]">
                    Artisan: <strong className="text-[#171717] dark:text-[#FAF8F5]">{product.artist || "Independent Master"}</strong>
                  </p>
                  {product.category && (
                    <p className="text-xs text-[#6F6A60] dark:text-[#A8A29E]">
                      Medium: <span className="text-[#B99A5B] font-medium">{product.category}</span>
                    </p>
                  )}
                  <p className="text-xs text-[#6F6A60] dark:text-[#A8A29E] leading-relaxed pt-1">
                    This artwork&rsquo;s composition, style, and palette will automatically serve as the primary reference for your custom piece. You do not need to upload this image again.
                  </p>
                </div>
              </div>
            </div>

            {/* Customer Contact Details */}
            <div className="bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-lg p-5 sm:p-6 shadow-xs space-y-4">
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.2em] text-[#B99A5B] font-bold block">
                Customer Contact Details
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor="customerName" className="block text-xs font-semibold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
                    Full Name <span className="text-[#B99A5B]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#6F6A60] dark:text-[#A8A29E] absolute left-3 top-3" />
                    <input
                      id="customerName"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g., Ananya Verma"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] rounded-sm text-xs text-[#171717] dark:text-[#FAF8F5] placeholder-[#6F6A60]/60 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label htmlFor="customerEmail" className="block text-xs font-semibold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
                    Email Address <span className="text-[#B99A5B]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#6F6A60] dark:text-[#A8A29E] absolute left-3 top-3" />
                    <input
                      id="customerEmail"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="e.g., ananya@example.com"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] rounded-sm text-xs text-[#171717] dark:text-[#FAF8F5] placeholder-[#6F6A60]/60 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Phone / WhatsApp */}
                <div className="space-y-1.5">
                  <label htmlFor="customerPhone" className="block text-xs font-semibold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
                    Phone / WhatsApp Number (Preferred) <span className="text-[#B99A5B]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#6F6A60] dark:text-[#A8A29E] absolute left-3 top-3" />
                    <input
                      id="customerPhone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g., +91 98765 43210"
                      className="w-full pl-9 pr-3 py-2.5 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] rounded-sm text-xs text-[#171717] dark:text-[#FAF8F5] placeholder-[#6F6A60]/60 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Questions / Additional Information */}
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor="additionalNotes" className="block text-xs font-semibold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
                    Questions or Additional Information (Optional)
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-[#6F6A60] dark:text-[#A8A29E] absolute left-3 top-3" />
                    <textarea
                      id="additionalNotes"
                      rows={4}
                      value={additionalNotes}
                      onChange={(e) => setAdditionalNotes(e.target.value)}
                      placeholder="Ask any questions or share custom requests, framing ideas, or timeline notes..."
                      className="w-full pl-9 pr-3 py-2.5 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] rounded-sm text-xs text-[#171717] dark:text-[#FAF8F5] placeholder-[#6F6A60]/60 focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs rounded-sm">
                {error}
              </div>
            )}

            {/* Submit Button & Guarantees */}
            <div className="space-y-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] hover:text-[#FAF8F2] font-bold text-xs uppercase tracking-widest rounded-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-60"
              >
                {loading ? (
                  <span>Submitting Commission Request...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Commission Request</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center pt-2">
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B99A5B]" />
                  <span>100% Free Revisions</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">
                  <Clock className="w-3.5 h-3.5 text-[#B99A5B]" />
                  <span>24-Hour Studio Response</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">
                  <Sparkles className="w-3.5 h-3.5 text-[#B99A5B]" />
                  <span>Direct Artisan Handcraft</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
