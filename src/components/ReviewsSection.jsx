"use client";
import React, { useState, useEffect } from "react";
import { Star, Upload, CheckCircle2, X, Image as ImageIcon, Sparkles, AlertCircle, ArrowUpRight, Lock, LogIn } from "lucide-react";
import { emitLiveSync, subscribeLiveSync } from "@/lib/liveSync";
import { useAuth } from "@/context/AuthContext";
import ReviewSlideTrack from "@/components/ReviewSlideTrack";

export default function ReviewsSection({
  targetType = "general",
  targetSlug = "all",
  targetId = "",
  targetTitle = "Artiste Viva",
  heading = "Collector Reviews & Verified Stories",
  subheading = "Real reviews and photos submitted by art collectors across India who commissioned custom portraits or acquired original gallery pieces.",
  isHomepage = false
}) {
  const { user, isLoggedIn, openLoginModal } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [enlargedPhoto, setEnlargedPhoto] = useState(null);

  // Form State
  const [authorName, setAuthorName] = useState("");
  const [authorLocation, setAuthorLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [photos, setPhotos] = useState([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const fetchReviews = React.useCallback(async () => {
    try {
      setLoading(true);
      let url = "/api/reviews";
      if (isHomepage) {
        url = "/api/reviews?recent=true&limit=12";
      } else if (targetType && targetSlug) {
        url = `/api/reviews?targetType=${encodeURIComponent(targetType)}&targetSlug=${encodeURIComponent(targetSlug)}`;
      }
      const res = await fetch(url, { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.reviews)) {
        setReviews(data.reviews);
      }
    } catch (err) {
      console.error("Failed to load reviews:", err);
    } finally {
      setLoading(false);
    }
  }, [targetType, targetSlug, isHomepage]);

  useEffect(() => {
    fetchReviews();
    return subscribeLiveSync(["reviews", "all"], fetchReviews);
  }, [fetchReviews]);

  // Handle multi-photo file selection
  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploadingPhotos(true);
    setUploadError("");

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/reviews/upload", {
          method: "POST",
          body: formData
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Upload failed");
        }
        setPhotos((prev) => [...prev, data.url]);
      } catch (err) {
        setUploadError(err.message || "Failed to upload photo");
      }
    }
    setUploadingPhotos(false);
    e.target.value = "";
  };

  const removePhoto = (indexToRemove) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleOpenReviewModal = () => {
    if (!isLoggedIn) {
      openLoginModal("customer");
      return;
    }
    if (user?.name && !authorName) {
      setAuthorName(user.name);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setSubmitError("Please log in to submit a rating and review.");
      openLoginModal("customer");
      return;
    }
    if (!authorName.trim() || !reviewText.trim()) {
      setSubmitError("Please fill in both your name and review feedback.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType,
          targetSlug,
          targetId: targetId || targetSlug,
          targetTitle,
          authorName: authorName.trim(),
          authorLocation: authorLocation.trim() || undefined,
          rating,
          reviewText: reviewText.trim(),
          photos
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit review");
      }

      setSubmitSuccess(true);
      const isPublished = data.review?.status === "published";
      setSubmitMessage(
        isPublished
          ? "Your review and artwork photos have been published to Artiste Viva."
          : "Your review has been submitted and is awaiting studio approval before appearing publicly."
      );
      emitLiveSync(["reviews", "artists", "shop"]);
      if (isPublished && data.review) {
        setReviews((prev) => [data.review, ...prev]);
      }

      setTimeout(() => {
        setSubmitSuccess(false);
        setSubmitMessage("");
        setIsModalOpen(false);
        setAuthorName("");
        setAuthorLocation("");
        setRating(5);
        setReviewText("");
        setPhotos([]);
      }, 2200);
    } catch (err) {
      setSubmitError(err.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  // Determine featured review for the overlapping sticky note
  const featuredReview = reviews.length > 0 ? reviews[0] : null;
  const stickyAuthor = featuredReview?.authorName || "Ritu Kapoor";
  const stickyLocation = featuredReview?.authorLocation || "New Delhi";
  const stickyQuote = featuredReview 
    ? (featuredReview.reviewText.length > 95 ? featuredReview.reviewText.substring(0, 95) + "..." : featuredReview.reviewText)
    : "Commissioned a custom charcoal family portrait. Exceptional attention to detail, secure packaging, and clear communication throughout.";
  const stickyPill = featuredReview ? `⚡ ${featuredReview.rating}.0 ★` : "⚡ 5.0 ★";
  const stickyAvatar = featuredReview?.photos?.[0] || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80";

  return (
    <section 
      id="reviews-section" 
      className="relative w-full bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled border-t border-[#E8E1D4] dark:border-[#262420] pt-8 sm:pt-20 pb-10 sm:pb-24 px-4 sm:px-6 lg:px-8 transition-colors select-none overflow-hidden text-center"
    >
      <div className="max-w-[1400px] mx-auto flex flex-col items-center">
        
        {/* ─────────────────────────────────────────────────────────────
            1. TOP HANDWRITTEN NOTE
            Direct match to the signature aesthetic in the reference
        ────────────────────────────────────────────────────────────── */}
        <p className="scroll-reveal font-handwritten text-base sm:text-2xl md:text-[26px] text-[#121110] dark:text-[#FAF8F5] max-w-xl mx-auto text-center leading-relaxed mb-6 sm:mb-16 px-2">
          {subheading || "Read verified feedback and stories from art collectors across India."}
        </p>

        {/* ─────────────────────────────────────────────────────────────
            2. MAIN COMPOSITION: CHUNKY MUSTARD CARD
        ────────────────────────────────────────────────────────────── */}
        <div className="scroll-reveal-card relative w-full max-w-3xl mx-auto px-2 sm:px-4">
          
          {/* ─────────────────────────────────────────────────────────
              MAIN CHUNKY MUSTARD YELLOW CARD
          ────────────────────────────────────────────────────────── */}
          <div 
            className="relative w-full bg-[#ECC440] sm:bg-[#F2C744] border-3 sm:border-4 border-[#121110] rounded-xl sm:rounded-2xl p-5 sm:p-12 md:p-16 shadow-[6px_6px_0px_#121110] sm:shadow-[8px_8px_0px_#121110] text-center flex flex-col items-center justify-center transition-all duration-300"
          >
            {/* Washi Tape Strip at Top-Right Edge */}
            <div 
              className="absolute -top-3 sm:-top-4 -right-2 sm:-right-4 w-14 sm:w-18 h-5 sm:h-6 bg-white/85 dark:bg-white/70 border border-black/15 rounded-2xs transform rotate-2 sm:rotate-3 shadow-2xs pointer-events-none" 
              aria-hidden="true" 
            />

            {/* Handwritten prompt */}
            <span className="font-handwritten text-base sm:text-2xl md:text-3xl text-[#121110] block mb-1">
              what our collectors say
            </span>

            {/* Big Display Typography */}
            <h3 className="font-block-display text-3xl sm:text-6xl md:text-7xl lg:text-[76px] font-black text-[#121110] tracking-widest uppercase leading-none my-1.5 sm:my-3">
              REVIEWS
            </h3>

            {/* Underlined Action Button (Logged-in users only) */}
            <button
              type="button"
              onClick={handleOpenReviewModal}
              className="mt-2 sm:mt-3 min-h-[40px] group inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-bold tracking-widest text-[#121110] uppercase hover:opacity-75 transition-opacity cursor-pointer border-b-2 border-[#121110] px-2 py-1 active:translate-y-0.5"
            >
              {!isLoggedIn && <Lock className="w-3.5 h-3.5" />}
              <span>{isLoggedIn ? "LEAVE REVIEW" : "LOGIN TO LEAVE REVIEW"}</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            3. VERIFIED REVIEWS GRID (AUTHENTIC SCRAPBOOK POLAROID CARDS)
        ────────────────────────────────────────────────────────────── */}
        {loading && (
          <div className="py-12 flex justify-center items-center gap-2 text-xs font-mono text-[#6F6A60] dark:text-[#A8A196]">
            <div className="w-4 h-4 border-2 border-[#B99A5B] border-t-transparent rounded-full animate-spin" />
            <span>Loading verified collector stories...</span>
          </div>
        )}

        {!loading && reviews.length > 0 && (
          <div className="mt-10 sm:mt-14 w-full max-w-6xl">
            <ReviewSlideTrack
              items={reviews}
              variant="brutalist"
              ariaLabel="Verified collector reviews slider"
              renderItem={(rev) => (
                <div
                  className="w-full bg-white dark:bg-[#1A1917] border-2 sm:border-3 border-[#121110] p-5 sm:p-6 rounded-lg relative shadow-[4px_4px_0px_#121110] flex flex-col justify-between space-y-4 text-left transition-transform hover:-translate-y-1"
                >
                  {/* Center Washi Tape at Top */}
                  <div
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-3.5 bg-[#FEF08A]/85 border border-black/15 rounded-2xs transform -rotate-1 shadow-2xs pointer-events-none"
                    aria-hidden="true"
                  />

                  <div className="space-y-3">
                    {/* Rating Stars & Target Title */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-[#F59E0B]">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? "fill-[#F59E0B] text-[#F59E0B]" : "text-[#E8E1D4] dark:text-[#333]"
                            }`}
                          />
                        ))}
                      </div>
                      {rev.targetTitle && isHomepage && (
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#121110] dark:text-[#FAF8F5] bg-[#FAF8F5] dark:bg-[#20201D] px-2 py-0.5 rounded border border-[#121110]/20 truncate max-w-[130px]">
                          {rev.targetTitle}
                        </span>
                      )}
                    </div>

                    {/* Review Text */}
                    <p className="text-xs sm:text-sm text-[#121110] dark:text-[#FAF8F5] leading-relaxed italic font-serif">
                      &ldquo;{rev.reviewText}&rdquo;
                    </p>

                    {/* Uploaded Photos Gallery */}
                    {Array.isArray(rev.photos) && rev.photos.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] block mb-2 font-bold">
                          Collector Photos ({rev.photos.length})
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {rev.photos.map((photoUrl, pIdx) => (
                            <div
                              key={pIdx}
                              onClick={() => setEnlargedPhoto(photoUrl)}
                              className="w-16 h-16 rounded overflow-hidden border-2 border-[#121110] hover:scale-105 cursor-pointer transition-all bg-[#FAF8F5] group/photo relative shadow-xs"
                            >
                              <img
                                src={photoUrl}
                                alt={`Customer artwork photo ${pIdx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/photo:opacity-100 flex items-center justify-center transition-opacity">
                                <ImageIcon className="w-3.5 h-3.5 text-white" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Reviewer Details & Date */}
                  <div className="pt-4 border-t border-[#E8E1D4] dark:border-[#2D2B26] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-mono font-bold text-xs text-[#121110] dark:text-[#FAF8F5]">
                        {rev.authorName}
                      </p>
                      {rev.authorLocation && (
                        <p className="text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196]">
                          {rev.authorLocation}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800 font-bold">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Verified</span>
                      </span>
                      <p className="text-[9px] font-mono text-[#6F6A60] dark:text-[#A8A196] mt-1">
                        {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric"
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            />
          </div>
        )}

        {/* Empty State */}
        {!loading && reviews.length === 0 && (
          <div className="mt-8 text-center max-w-md mx-auto">
            <p className="text-xs font-mono text-[#6F6A60] dark:text-[#A8A196]">
              Be the first to share your experience with custom handmade art and gallery pieces from Artiste Viva.
            </p>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            4. MODAL: WRITE A CUSTOMER REVIEW
        ────────────────────────────────────────────────────────────── */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#FAF8F5] dark:bg-[#181816] border-3 sm:border-4 border-[#121110] w-full max-w-xl rounded-xl p-6 sm:p-8 space-y-6 text-left shadow-[10px_10px_0px_#121110] max-h-[90vh] overflow-y-auto relative">
              
              {/* Corner Washi Tape */}
              <div 
                className="absolute -top-3 left-6 w-14 h-4 bg-[#FEF08A]/90 border border-black/20 rounded-2xs transform -rotate-2 shadow-2xs pointer-events-none" 
                aria-hidden="true" 
              />

              <div className="flex items-center justify-between border-b-2 border-[#121110] pb-4">
                <div>
                  <span className="text-[10px] text-[#B99A5B] font-mono uppercase tracking-widest font-bold block">
                    Verified Customer Feedback
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#121110] dark:text-[#FAF8F5]">
                    Share Your Collector Review
                  </h3>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-[#6F6A60] hover:text-[#121110] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!isLoggedIn ? (
                <div className="p-6 bg-white dark:bg-[#20201D] border-2 border-[#121110] rounded-lg text-center space-y-4">
                  <Lock className="w-10 h-10 text-[#B99A5B] mx-auto" />
                  <h4 className="font-serif text-xl font-bold text-[#121110] dark:text-[#FAF8F5]">
                    Collector Login Required
                  </h4>
                  <p className="text-xs font-sans text-[#6F6A60] dark:text-[#A8A196]">
                    Only signed-in collectors can rate artworks and submit verified reviews.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      openLoginModal("customer");
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border-2 border-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login to Continue</span>
                  </button>
                </div>
              ) : submitSuccess ? (
                <div className="p-6 bg-white dark:bg-[#20201D] border-2 border-emerald-500 rounded-lg text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="font-serif text-xl font-bold text-[#121110] dark:text-[#FAF8F5]">Thank You for Your Review!</h4>
                  <p className="text-xs font-mono text-[#6F6A60] dark:text-[#A8A196]">
                    {submitMessage || "Your review has been submitted and is awaiting studio approval before appearing publicly."}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitError && (
                    <div className="p-3 bg-red-50 border border-red-300 rounded text-xs text-red-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Rating 1-5 Stars */}
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-2 font-bold">
                      Your Rating (1 to 5 Stars) *
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setRating(star)}
                          className="p-1 transition-transform hover:scale-110 focus:outline-none cursor-pointer"
                          aria-label={`${star} Stars`}
                        >
                          <Star
                            className={`w-7 h-7 ${
                              star <= (hoverRating || rating)
                                ? "fill-[#F59E0B] text-[#F59E0B]"
                                : "text-[#D1D5DB] dark:text-[#4B5563]"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs font-mono font-bold text-[#B99A5B] ml-2">
                        {rating === 5 && "Exceptional (5/5)"}
                        {rating === 4 && "Very Good (4/5)"}
                        {rating === 3 && "Satisfied (3/5)"}
                        {rating === 2 && "Could Be Better (2/5)"}
                        {rating === 1 && "Disappointed (1/5)"}
                      </span>
                    </div>
                  </div>

                  {/* Author Name & Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1 font-bold">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Priya Sharma"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        className="w-full bg-white dark:bg-[#141412] border-2 border-[#121110] text-xs text-[#121110] dark:text-[#FAF8F5] p-2.5 rounded font-mono focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1 font-bold">
                        City / Location (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Mumbai, Maharashtra"
                        value={authorLocation}
                        onChange={(e) => setAuthorLocation(e.target.value)}
                        className="w-full bg-white dark:bg-[#141412] border-2 border-[#121110] text-xs text-[#121110] dark:text-[#FAF8F5] p-2.5 rounded font-mono focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Written Review */}
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1 font-bold">
                      Your Written Feedback *
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Share your experience with the craftsmanship, packaging, likeness, or communication..."
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      className="w-full bg-white dark:bg-[#141412] border-2 border-[#121110] text-xs text-[#121110] dark:text-[#FAF8F5] p-2.5 rounded focus:outline-none font-sans"
                    />
                  </div>

                  {/* Multi-Photo Upload */}
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1 font-bold">
                      Upload Photos of Received Artwork (Multiple Allowed)
                    </label>
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-3 items-center">
                        {photos.map((url, idx) => (
                          <div
                            key={idx}
                            className="w-20 h-20 rounded overflow-hidden border-2 border-[#121110] relative group"
                          >
                            <img src={url} alt="Preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removePhoto(idx)}
                              className="absolute top-1 right-1 p-1 bg-black/80 rounded-full text-white hover:text-red-400 cursor-pointer"
                              title="Remove photo"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}

                        <label className="w-20 h-20 border-2 border-dashed border-[#121110] rounded flex flex-col items-center justify-center text-[10px] font-mono text-[#121110] dark:text-[#FAF8F5] cursor-pointer hover:bg-white dark:hover:bg-[#20201D] transition-colors shrink-0">
                          <Upload className="w-4 h-4 mb-1" />
                          <span>{uploadingPhotos ? "..." : "+ Add Photos"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            disabled={uploadingPhotos}
                            onChange={handlePhotoUpload}
                          />
                        </label>
                      </div>

                      {uploadingPhotos && (
                        <p className="text-[11px] font-mono text-[#B99A5B] animate-pulse">
                          Uploading artwork photo(s)...
                        </p>
                      )}
                      {uploadError && (
                        <p className="text-[11px] font-mono text-red-600">{uploadError}</p>
                      )}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting || uploadingPhotos}
                      className="w-full py-3.5 bg-[#ECC440] hover:bg-[#D4AC2B] border-2 border-[#121110] text-[#121110] text-xs font-mono font-bold uppercase tracking-widest rounded shadow-[4px_4px_0px_#121110] transition-all cursor-pointer active:translate-y-0.5"
                    >
                      {submitting ? "Submitting Review..." : "Publish Review"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Modal: Enlarged Photo View */}
        {enlargedPhoto && (
          <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setEnlargedPhoto(null)}
          >
            <div className="relative max-w-4xl max-h-[85vh] overflow-hidden rounded-lg border-3 border-[#121110]" onClick={(e) => e.stopPropagation()}>
              <img src={enlargedPhoto} alt="Customer artwork enlarged" className="max-w-full max-h-[80vh] object-contain" />
              <button
                onClick={() => setEnlargedPhoto(null)}
                className="absolute top-3 right-3 p-2 bg-black/80 rounded-full text-white hover:text-[#B99A5B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
