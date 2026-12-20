"use client";
import React, { useState } from "react";
import { TESTIMONIALS } from "@/data/artistsData";
import { Star, CheckCircle2, MessageSquarePlus, X, Send } from "lucide-react";
import ReviewSlideTrack from "@/components/ReviewSlideTrack";

export default function Testimonials() {
  const [reviewsList, setReviewsList] = useState(TESTIMONIALS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newReview, setNewReview] = useState({ name: "", location: "", rating: 5, comment: "" });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!newReview.name || !newReview.comment) return;

    const added = {
      id: Date.now(),
      author: newReview.name,
      location: newReview.location || "India",
      rating: parseInt(newReview.rating),
      medium: "Custom Commission",
      artist: "Verified Artist",
      comment: newReview.comment,
      date: "Just Now",
      verified: true,
    };

    setReviewsList([added, ...reviewsList]);
    setReviewSubmitted(true);
    setTimeout(() => {
      setReviewSubmitted(false);
      setIsModalOpen(false);
      setNewReview({ name: "", location: "", rating: 5, comment: "" });
    }, 1500);
  };

  return (
    <section id="reviews" className="py-20 bg-[#0d0d11] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3 text-left">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Verified Client Experiences</p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
              What Our Clients <span className="gold-gradient-text italic font-normal">Say</span>
            </h2>
            <p className="text-neutral-400 text-sm max-w-xl">
              Real stories from families, couples, and art collectors across India who trusted Artiste Viva with their treasured memories.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-neutral-900 border border-amber-500/30 text-amber-300 hover:bg-amber-500/10 transition-all font-semibold text-xs sm:text-sm flex items-center gap-2 self-start md:self-auto"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Leave a Review</span>
          </button>
        </div>

        {/* Testimonials Slider */}
        <ReviewSlideTrack
          items={reviewsList}
          variant="dark"
          ariaLabel="Client testimonials slider"
          slideClassName="w-[86%] sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 snap-start"
          renderItem={(rev) => (
            <div className="w-full glass-panel p-6 rounded-2xl border border-neutral-800 hover:border-amber-500/30 transition-all flex flex-col justify-between space-y-4 text-left group">
              <div className="space-y-3">
                {/* Stars */}
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed italic">&ldquo;{rev.comment}&rdquo;</p>
              </div>

              <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs">
                <div>
                  <p className="font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                    {rev.author}
                  </p>
                  <p className="text-[10px] text-neutral-400">{rev.location}</p>
                </div>

                {rev.verified && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
            </div>
          )}
        />

        {/* Leave a Review Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="glass-panel w-full max-w-lg rounded-3xl border border-amber-500/30 overflow-hidden shadow-2xl text-left p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                <h3 className="text-lg font-serif font-bold text-white">Share Your Review</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {reviewSubmitted ? (
                <div className="text-center py-8 space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center text-xl">
                    ✓
                  </div>
                  <p className="text-white font-serif font-bold">Thank you for your feedback!</p>
                  <p className="text-xs text-neutral-400">Your review has been published on Artiste Viva.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-300 block mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g., Aarti Sharma"
                      value={newReview.name}
                      onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                      className="w-full p-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-300 block mb-1">City / Location</label>
                    <input
                      type="text"
                      placeholder="E.g., Mumbai, Noida"
                      value={newReview.location}
                      onChange={(e) => setNewReview({ ...newReview, location: e.target.value })}
                      className="w-full p-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-300 block mb-1">Rating</label>
                    <select
                      value={newReview.rating}
                      onChange={(e) => setNewReview({ ...newReview, rating: e.target.value })}
                      className="w-full p-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50"
                    >
                      <option value="5">5 Stars — Excellent</option>
                      <option value="4">4 Stars — Very Good</option>
                      <option value="3">3 Stars — Good</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-300 block mb-1">Your Experience & Feedback</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Tell us about the artwork quality, likeness, and delivery..."
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      className="w-full p-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl gold-gradient-bg text-neutral-950 font-bold text-xs hover:brightness-110 flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Review</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
