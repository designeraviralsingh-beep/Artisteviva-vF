"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Star,
  Search,
  Filter,
  CheckCircle2,
  Eye,
  EyeOff,
  Trash2,
  ExternalLink,
  Sparkles,
  ShoppingBag,
  User,
  Home,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import type { CustomerReview } from '@/lib/db';
import { emitLiveSync, subscribeLiveSync } from '@/lib/liveSync';

interface Props {
  initialReviews: CustomerReview[];
  showBanner: (type: 'success' | 'error', message: string) => void;
}

export default function ReviewsManagerSection({ initialReviews, showBanner }: Props) {
  const [reviews, setReviews] = useState<CustomerReview[]>(initialReviews || []);

  React.useEffect(() => {
    setReviews(initialReviews || []);
  }, [initialReviews]);
  const [activeSubsection, setActiveSubsection] = useState<'all' | 'pending' | 'artist' | 'product' | 'homepage'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Refresh reviews from API
  const refreshReviews = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/reviews', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && Array.isArray(data.reviews)) {
        setReviews(data.reviews);
      }
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to refresh reviews');
    } finally {
      setLoading(false);
    }
  }, [showBanner]);

  React.useEffect(() => {
    return subscribeLiveSync(['reviews', 'all'], refreshReviews);
  }, [refreshReviews]);

  // Publish to specific destination (Req 18)
  const handlePublishDestination = async (review: CustomerReview, destination: 'page' | 'homepage' | 'both') => {
    setUpdatingId(review.id);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update review destination');

      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? data.review : r))
      );
      const destText = destination === 'page' ? 'relevant page only'
        : destination === 'homepage' ? 'homepage only'
        : 'both relevant page and homepage';
      emitLiveSync(['reviews', 'artists', 'shop']);
      showBanner('success', `Review by ${review.authorName} approved and published to ${destText}.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to update review');
    } finally {
      setUpdatingId(null);
    }
  };

  // Reject / Hide Review
  const handleRejectReview = async (review: CustomerReview) => {
    setUpdatingId(review.id);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reject review');

      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? data.review : r))
      );
      emitLiveSync(['reviews']);
      showBanner('success', `Review by ${review.authorName} rejected.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to reject review');
    } finally {
      setUpdatingId(null);
    }
  };

  // Toggle Homepage display
  const handleToggleHomepage = async (review: CustomerReview) => {
    const nextVal = !(review.showOnHomepage ?? true);
    setUpdatingId(review.id);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showOnHomepage: nextVal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update review');

      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? { ...r, showOnHomepage: nextVal } : r))
      );
      emitLiveSync(['reviews']);
      showBanner(
        'success',
        nextVal
          ? `Review by ${review.authorName} is now featured on the homepage.`
          : `Review by ${review.authorName} removed from homepage display.`
      );
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to update homepage status');
    } finally {
      setUpdatingId(null);
    }
  };

  // Toggle Published / Hidden status
  const handleToggleStatus = async (review: CustomerReview) => {
    const nextStatus = review.status === 'published' ? 'hidden' : 'published';
    setUpdatingId(review.id);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status');

      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? { ...r, status: nextStatus } : r))
      );
      emitLiveSync(['reviews', 'artists', 'shop']);
      showBanner('success', `Review status changed to ${nextStatus}.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to toggle status');
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete Review
  const handleDeleteReview = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this customer review?')) {
      return;
    }
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete review');

      setReviews((prev) => prev.filter((r) => r.id !== id));
      emitLiveSync(['reviews', 'artists', 'shop']);
      showBanner('success', 'Customer review deleted permanently.');
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to delete review');
    } finally {
      setUpdatingId(null);
    }
  };

  const isArtistType = (type?: string) => type === 'artist' || type === 'portrait_artist';
  const pendingReviewsCount = reviews.filter((r) => r.status === 'pending').length;
  const artistReviewsCount = reviews.filter((r) => isArtistType(r.targetType)).length;
  const productReviewsCount = reviews.filter((r) => r.targetType === 'product').length;
  const homepageReviewsCount = reviews.filter(
    (r) => r.status === 'published' && Boolean(r.showOnHomepage)
  ).length;

  const filteredReviews = reviews.filter((review) => {
    // Subsection filter
    if (activeSubsection === 'pending' && review.status !== 'pending') return false;
    if (activeSubsection === 'artist' && !isArtistType(review.targetType)) return false;
    if (activeSubsection === 'product' && review.targetType !== 'product') return false;
    if (activeSubsection === 'homepage' && (!review.showOnHomepage || review.status !== 'published')) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchAuthor = (review.authorName || '').toLowerCase().includes(q);
      const matchLocation = (review.authorLocation || '').toLowerCase().includes(q);
      const matchText = (review.reviewText || '').toLowerCase().includes(q);
      const matchTarget = (review.targetTitle || review.targetSlug || '').toLowerCase().includes(q);
      if (!matchAuthor && !matchLocation && !matchText && !matchTarget) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            Customer Feedback &amp; Ratings
          </span>
          <h2 className="font-serif text-2xl text-[#171717] font-normal mt-1">
            Reviews Management
          </h2>
          <p className="text-xs text-[#6F6A60] mt-1 leading-relaxed">
            Manage submitted customer reviews. Distinguish between Artist and Product reviews, and toggle which verified reviews appear on the common homepage section.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={refreshReviews}
            disabled={loading}
            className="px-3.5 py-2 bg-[#FAF8F2] hover:bg-[#E8E1D4] border border-[#E8E1D4] text-[#171717] text-xs font-semibold rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#B99A5B] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Subsections & Filter Bar */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-3 rounded-sm shadow-2xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#E8E1D4] pb-3">
          <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
            {/* All Reviews */}
            <button
              onClick={() => setActiveSubsection('all')}
              className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubsection === 'all'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]'
              }`}
            >
              <span>All Reviews</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  activeSubsection === 'all'
                    ? 'bg-[#171717] text-[#FAF8F2]'
                    : 'bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4]'
                }`}
              >
                {reviews.length}
              </span>
            </button>

            {/* Pending Approval (Req 18) */}
            <button
              onClick={() => setActiveSubsection('pending')}
              className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubsection === 'pending'
                  ? 'bg-amber-500 text-white font-bold shadow-xs'
                  : 'text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Pending Approval</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  activeSubsection === 'pending'
                    ? 'bg-white text-amber-900 font-bold'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {pendingReviewsCount}
              </span>
            </button>

            {/* Artist Reviews */}
            <button
              onClick={() => setActiveSubsection('artist')}
              className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubsection === 'artist'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Artist Reviews</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  activeSubsection === 'artist'
                    ? 'bg-[#171717] text-[#FAF8F2]'
                    : 'bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4]'
                }`}
              >
                {artistReviewsCount}
              </span>
            </button>

            {/* Product Reviews */}
            <button
              onClick={() => setActiveSubsection('product')}
              className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubsection === 'product'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Product Reviews</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  activeSubsection === 'product'
                    ? 'bg-[#171717] text-[#FAF8F2]'
                    : 'bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4]'
                }`}
              >
                {productReviewsCount}
              </span>
            </button>

            {/* Homepage Featured */}
            <button
              onClick={() => setActiveSubsection('homepage')}
              className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubsection === 'homepage'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Featured on Homepage</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  activeSubsection === 'homepage'
                    ? 'bg-[#171717] text-[#FAF8F2]'
                    : 'bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4]'
                }`}
              >
                {homepageReviewsCount}
              </span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#6F6A60] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reviews by reviewer name, location, content, artist, or product title..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
          />
        </div>
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm space-y-2">
          <AlertCircle className="w-10 h-10 text-[#6F6A60] mx-auto opacity-40" />
          <p className="text-sm font-serif text-[#171717]">No customer reviews found.</p>
          <p className="text-xs text-[#6F6A60]">
            {searchQuery ? 'Try clearing your search keyword.' : 'Customer submissions for artists and shop products will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const isArtistReview = isArtistType(review.targetType);
            const isProductReview = review.targetType === 'product';
            const isHomepageActive = review.showOnHomepage ?? true;

            return (
              <div
                key={review.id}
                className="bg-[#FFFFFF] border border-[#E8E1D4] hover:border-[#B99A5B] transition-all rounded-sm p-5 space-y-4 shadow-2xs"
              >
                {/* Header: Review Type Badge, Target Link, Rating, Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E1D4] pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Category Tag */}
                    {isArtistReview ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-100 text-purple-900 border border-purple-300 rounded text-[11px] font-bold uppercase tracking-wider">
                        <User className="w-3 h-3 text-purple-700" />
                        <span>ARTIST REVIEW</span>
                      </span>
                    ) : isProductReview ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded text-[11px] font-bold uppercase tracking-wider">
                        <ShoppingBag className="w-3 h-3 text-emerald-700" />
                        <span>PRODUCT REVIEW</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-800 border border-gray-300 rounded text-[11px] font-bold uppercase tracking-wider">
                        <span>GENERAL ATELIER REVIEW</span>
                      </span>
                    )}

                    {/* Target Link */}
                    {review.targetTitle && (
                      <span className="text-xs font-semibold text-[#171717] flex items-center gap-1">
                        <span>For:</span>
                        {isArtistReview && review.targetSlug ? (
                          <Link
                            href={`/artists/${review.targetSlug}`}
                            target="_blank"
                            className="text-[#8C6D2B] hover:underline inline-flex items-center gap-1"
                          >
                            <span>{review.targetTitle}</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ) : isProductReview && review.targetSlug ? (
                          <Link
                            href={`/shop/${review.targetSlug}`}
                            target="_blank"
                            className="text-[#8C6D2B] hover:underline inline-flex items-center gap-1"
                          >
                            <span>{review.targetTitle}</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ) : (
                          <span className="text-[#171717]">{review.targetTitle}</span>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Stars & Published Badge */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= review.rating
                              ? 'fill-[#FACC15] text-[#CA8A04]'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>

                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                        review.status === 'published'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : review.status === 'pending'
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}
                    >
                      {review.status === 'pending' ? 'Pending Approval' : review.status}
                    </span>
                    {review.status === 'published' && (
                      <div className="flex items-center gap-1">
                        {review.showOnPage && (
                          <span className="text-[9px] font-mono bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded">
                            Page
                          </span>
                        )}
                        {review.showOnHomepage && (
                          <span className="text-[9px] font-mono bg-yellow-50 text-yellow-800 border border-yellow-200 px-1.5 py-0.5 rounded">
                            Homepage
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Author Info & Date */}
                <div className="flex items-center justify-between text-xs text-[#6F6A60]">
                  <div>
                    <strong className="text-[#171717]">{review.authorName}</strong>
                    {review.authorLocation && (
                      <span className="ml-1 text-[#6F6A60]">({review.authorLocation})</span>
                    )}
                  </div>
                  <span className="font-mono text-[11px]">
                    {new Date(review.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                {/* Review Text */}
                <p className="text-xs sm:text-sm text-[#171717] leading-relaxed bg-[#FAF8F2] p-3.5 rounded border border-[#E8E1D4]">
                  "{review.reviewText}"
                </p>

                {/* Review Photos if Any */}
                {review.photos && review.photos.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#6F6A60] uppercase tracking-wider font-semibold block">
                      Customer Attached Photos ({review.photos.length}):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {review.photos.map((pUrl, pIdx) => (
                        <a
                          key={pIdx}
                          href={pUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-16 h-16 rounded overflow-hidden border border-[#E8E1D4] hover:border-[#B99A5B] block"
                        >
                          <img src={pUrl} alt="Review attachment" className="w-full h-full object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Controls Bar: Destination Publishing Actions (Req 18), Hide & Delete */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-[#E8E1D4]">
                  {/* Approval / Destination Options */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono font-bold text-[#6F6A60] uppercase mr-1">
                      Publish To:
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePublishDestination(review, 'page')}
                      disabled={updatingId === review.id}
                      className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                        review.status === 'published' && review.showOnPage && !review.showOnHomepage
                          ? 'bg-blue-600 text-white border-blue-700 font-bold'
                          : 'bg-white hover:bg-blue-50 text-blue-900 border-blue-200'
                      }`}
                    >
                      Relevant Page Only
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePublishDestination(review, 'homepage')}
                      disabled={updatingId === review.id}
                      className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                        review.status === 'published' && review.showOnHomepage && !review.showOnPage
                          ? 'bg-amber-500 text-white border-amber-600 font-bold'
                          : 'bg-white hover:bg-amber-50 text-amber-900 border-amber-200'
                      }`}
                    >
                      Homepage Only
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePublishDestination(review, 'both')}
                      disabled={updatingId === review.id}
                      className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                        review.status === 'published' && review.showOnPage && review.showOnHomepage
                          ? 'bg-emerald-600 text-white border-emerald-700 font-bold'
                          : 'bg-white hover:bg-emerald-50 text-emerald-900 border-emerald-200'
                      }`}
                    >
                      Both Page &amp; Homepage
                    </button>
                  </div>

                  {/* Reject / Delete */}
                  <div className="flex items-center gap-2">
                    {review.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => handleRejectReview(review)}
                        disabled={updatingId === review.id}
                        className="px-3 py-1 bg-white hover:bg-red-50 text-red-700 border border-red-300 text-xs font-medium rounded transition-colors cursor-pointer"
                      >
                        Reject / Hide
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteReview(review.id)}
                      disabled={updatingId === review.id}
                      className="p-1.5 rounded border border-[#E8E1D4] hover:border-red-400 hover:text-red-600 text-[#6F6A60] transition-colors cursor-pointer"
                      title="Delete Review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
