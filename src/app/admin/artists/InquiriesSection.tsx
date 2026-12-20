"use client";
import React, { useState } from 'react';
import {
  MessageSquare,
  Search,
  CheckCircle2,
  Clock,
  Check,
  Trash2,
  ExternalLink,
  Mail,
  Phone,
  AlertCircle,
  Sparkles,
  Calendar,
  Filter,
  User,
  Palette,
  Users,
} from 'lucide-react';
import { emitLiveSync } from '@/lib/liveSync';

interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  inquiryType: string;
  message: string;
  sourcePage: string;
  metadata?: any;
  status: 'new' | 'in_progress' | 'resolved';
  notificationStatus: 'sent' | 'skipped_no_config' | 'failed' | 'pending';
  notificationError?: string;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  initialInquiries: Inquiry[];
  showBanner: (type: 'success' | 'error', message: string) => void;
}

export default function InquiriesSection({ initialInquiries, showBanner }: Props) {
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);

  React.useEffect(() => {
    setInquiries(initialInquiries);
  }, [initialInquiries]);
  // Main Sections: Customer Support vs Artist Support (Req 20)
  const [activeSection, setActiveSection] = useState<'customer' | 'artist'>('customer');
  // Subsections: All, New, In Progress, Resolved, Unresolved (Req 20)
  const [subsection, setSubsection] = useState<'all' | 'new' | 'in_progress' | 'resolved' | 'unresolved'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; label: string } | null>(null);

  // Filter strictly to Contact Us requests only (Req 20: Do not mix Similar Piece Requests with Support tickets)
  const isSimilarPiece = (i: Inquiry) =>
    i.inquiryType === 'commission_this_piece' ||
    i.inquiryType === 'commission_similar_piece' ||
    i.sourcePage?.includes('/commission') ||
    i.metadata?.type === 'commission_similar_piece';

  const supportOnlyInquiries = inquiries.filter((i) => !isSimilarPiece(i));

  // Partition into Customer Support and Artist Support
  const isArtistInquiry = (i: Inquiry) => {
    const type = (i.inquiryType || '').toLowerCase();
    const cat = (i.metadata?.inquiryCategory || '').toLowerCase();
    return type.includes('artist') || cat.includes('artist') || type === 'artist inquiry';
  };

  const customerInquiries = supportOnlyInquiries.filter((i) => !isArtistInquiry(i));
  const artistInquiries = supportOnlyInquiries.filter((i) => isArtistInquiry(i));

  const currentSectionInquiries = activeSection === 'artist' ? artistInquiries : customerInquiries;

  // Subsection Counts for current section
  const allCount = currentSectionInquiries.length;
  const newCount = currentSectionInquiries.filter((i) => i.status === 'new').length;
  const inProgressCount = currentSectionInquiries.filter((i) => i.status === 'in_progress').length;
  const resolvedCount = currentSectionInquiries.filter((i) => i.status === 'resolved').length;
  const unresolvedCount = currentSectionInquiries.filter((i) => i.status !== 'resolved').length;

  const handleUpdateStatus = async (id: string, newStatus: 'new' | 'in_progress' | 'resolved') => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setInquiries((prev) => prev.map((item) => (item.id === id ? data.inquiry : item)));
      emitLiveSync(['inquiries']);
      showBanner('success', `Ticket status updated to ${newStatus.replace('_', ' ')}.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to update ticket status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this support inquiry? This action cannot be undone.')) {
      return;
    }
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setInquiries((prev) => prev.filter((item) => item.id !== id));
      showBanner('success', 'Support ticket deleted successfully.');
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to delete support ticket');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredInquiries = currentSectionInquiries.filter((item) => {
    if (subsection === 'new' && item.status !== 'new') return false;
    if (subsection === 'in_progress' && item.status !== 'in_progress') return false;
    if (subsection === 'resolved' && item.status !== 'resolved') return false;
    if (subsection === 'unresolved' && item.status === 'resolved') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchEmail = (item.email || '').toLowerCase().includes(q);
      const matchPhone = (item.phone || '').toLowerCase().includes(q);
      const matchMsg = item.message.toLowerCase().includes(q);
      const matchType = item.inquiryType.toLowerCase().includes(q);
      const matchSource = item.sourcePage.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchPhone && !matchMsg && !matchType && !matchSource) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top-Level Section Tabs: Customer Support vs Artist Support (Req 20) */}
      <div className="flex items-center gap-2 border-b border-[#E8E1D4] pb-3">
        <button
          onClick={() => {
            setActiveSection('customer');
            setSubsection('all');
          }}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm transition-all cursor-pointer flex items-center gap-2 ${
            activeSection === 'customer'
              ? 'bg-[#171717] text-[#FAF8F2] shadow-xs'
              : 'bg-white text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Customer Support ({customerInquiries.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveSection('artist');
            setSubsection('all');
          }}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm transition-all cursor-pointer flex items-center gap-2 ${
            activeSection === 'artist'
              ? 'bg-[#B99A5B] text-[#171717] shadow-xs'
              : 'bg-white text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Artist Support ({artistInquiries.length})</span>
        </button>
      </div>

      {/* Overview Header */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            {activeSection === 'artist' ? 'Studio // Artist Inquiries & Partnerships' : 'Helpdesk // Contact Us Submissions'}
          </span>
          <h2 className="font-serif text-2xl text-[#171717] font-normal mt-1">
            {activeSection === 'artist' ? 'Artist Support Desk' : 'Customer Support Desk'}
          </h2>
          <p className="text-xs text-[#6F6A60] mt-1 leading-relaxed">
            {activeSection === 'artist'
              ? 'Inquiries and support tickets submitted by artists, creators, and prospective atelier partners via Contact Us.'
              : 'Patron inquiries, general questions, and help tickets submitted via the atelier Contact Us page.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-3 py-1.5 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-center">
            <span className="text-[10px] text-[#6F6A60] uppercase tracking-wider block">Total</span>
            <span className="text-base font-bold text-[#171717]">{allCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-sm text-center">
            <span className="text-[10px] text-amber-800 uppercase tracking-wider block">New</span>
            <span className="text-base font-bold text-amber-800">{newCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-sm text-center">
            <span className="text-[10px] text-blue-800 uppercase tracking-wider block">In Progress</span>
            <span className="text-base font-bold text-blue-800">{inProgressCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-sm text-center">
            <span className="text-[10px] text-emerald-800 uppercase tracking-wider block">Resolved</span>
            <span className="text-base font-bold text-emerald-800">{resolvedCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-sm text-center">
            <span className="text-[10px] text-rose-800 uppercase tracking-wider block">Unresolved</span>
            <span className="text-base font-bold text-rose-800">{unresolvedCount}</span>
          </div>
        </div>
      </div>

      {/* Subsections Tab Bar & Search Bar (Req 20: All, New, In Progress, Resolved, Unresolved) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 bg-[#FFFFFF] p-1 rounded-sm border border-[#E8E1D4] overflow-x-auto shadow-2xs">
          {[
            { id: 'all' as const, label: `All (${allCount})` },
            { id: 'new' as const, label: `New (${newCount})` },
            { id: 'in_progress' as const, label: `In Progress (${inProgressCount})` },
            { id: 'resolved' as const, label: `Resolved (${resolvedCount})` },
            { id: 'unresolved' as const, label: `Unresolved (${unresolvedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubsection(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all whitespace-nowrap cursor-pointer ${
                subsection === tab.id
                  ? 'bg-[#B99A5B] text-[#171717]'
                  : 'text-[#6F6A60] hover:text-[#171717]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-[#6F6A60] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${activeSection === 'artist' ? 'artist' : 'customer'} tickets...`}
            className="w-full bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm pl-9 pr-4 py-2 text-xs text-[#171717] placeholder-[#6F6A60]/60 focus:outline-none focus:border-[#B99A5B] shadow-2xs"
          />
        </div>
      </div>

      {/* Inquiries List */}
      {filteredInquiries.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm space-y-3 shadow-xs">
          <MessageSquare className="w-10 h-10 text-[#6F6A60]/40 mx-auto" />
          <h3 className="font-serif text-lg text-[#171717]">No Support Tickets Found</h3>
          <p className="text-xs text-[#6F6A60] max-w-sm mx-auto">
            {searchQuery
              ? `No tickets match "${searchQuery}".`
              : subsection !== 'all'
              ? `There are currently no tickets in "${subsection.replace('_', ' ')}".`
              : `All ${activeSection === 'artist' ? 'artist' : 'customer'} tickets submitted via Contact Us will appear here.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInquiries.map((inquiry) => {
            const cleanPhone = (inquiry.phone || '').replace(/[^\d+]/g, '');

            return (
              <div
                key={inquiry.id}
                className={`bg-[#FFFFFF] border rounded-sm p-5 transition-all space-y-4 shadow-xs ${
                  inquiry.status === 'new'
                    ? 'border-l-4 border-l-[#B99A5B] border-[#E8E1D4]'
                    : inquiry.status === 'in_progress'
                    ? 'border-l-4 border-l-blue-600 border-[#E8E1D4]'
                    : 'border-[#E8E1D4]'
                }`}
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8E1D4] pb-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-serif text-lg text-[#171717] font-medium">
                      {inquiry.name}
                    </span>
                    <span className="px-2 py-0.5 bg-[#FAF8F2] border border-[#E8E1D4] text-[#B99A5B] text-[10px] uppercase font-semibold rounded-sm">
                      {inquiry.inquiryType}
                    </span>
                    <span className="text-[11px] text-[#6F6A60] font-mono">
                      #{inquiry.id}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-sm ${
                        inquiry.status === 'new'
                          ? 'bg-amber-100 border border-amber-300 text-amber-800'
                          : inquiry.status === 'in_progress'
                          ? 'bg-blue-100 border border-blue-300 text-blue-800'
                          : 'bg-emerald-100 border border-emerald-300 text-emerald-800'
                      }`}
                    >
                      {inquiry.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#6F6A60]">
                    <span className="flex items-center gap-1 text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-[#B99A5B]" />
                      <span>{new Date(inquiry.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}</span>
                    </span>
                  </div>
                </div>

                {/* Contact Info & Source Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#FAF8F2] p-3 rounded-sm border border-[#E8E1D4]">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#B99A5B] shrink-0" />
                    <a
                      href={`mailto:${inquiry.email}`}
                      className="text-[#171717] hover:text-[#B99A5B] transition-colors truncate"
                    >
                      {inquiry.email}
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#B99A5B] shrink-0" />
                    {inquiry.phone ? (
                      <div className="flex items-center gap-2 truncate">
                        {cleanPhone ? (
                          <a
                            href={`tel:${cleanPhone}`}
                            className="text-[#171717] hover:text-[#B99A5B] hover:underline"
                            title="Call customer"
                          >
                            {inquiry.phone}
                          </a>
                        ) : (
                          <span className="text-[#171717]">{inquiry.phone}</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-[#6F6A60]/60 italic">No phone provided</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[#6F6A60]">
                    <span className="font-semibold text-[#B99A5B]">Source:</span>
                    <span className="font-mono text-[11px] truncate text-[#171717]">{inquiry.sourcePage}</span>
                  </div>
                </div>

                {/* Message Body */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-[#6F6A60] uppercase tracking-wider font-semibold block">
                    Message / Inquiry Content:
                  </span>
                  <div className="p-3.5 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] whitespace-pre-wrap leading-relaxed">
                    {inquiry.message}
                  </div>
                </div>

                {/* Uploaded Attachments */}
                {(() => {
                  const meta = inquiry.metadata || {};
                  const photos: { url: string; label: string }[] = [];
                  if (Array.isArray(meta.attachments)) {
                    meta.attachments.forEach((u: string, idx: number) => {
                      if (u && typeof u === 'string' && !photos.some(p => p.url === u)) {
                        photos.push({ url: u, label: `Attachment #${idx + 1}` });
                      }
                    });
                  }
                  if (Array.isArray(meta.photos)) {
                    meta.photos.forEach((u: string, idx: number) => {
                      if (u && typeof u === 'string' && !photos.some(p => p.url === u)) {
                        photos.push({ url: u, label: `Attachment Photo #${idx + 1}` });
                      }
                    });
                  }

                  if (photos.length === 0) return null;

                  return (
                    <div className="space-y-2 p-3 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-sm">
                      <span className="text-[10px] text-amber-900 dark:text-amber-400 uppercase tracking-wider font-bold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#B99A5B]" />
                        <span>Customer Uploads &amp; Reference Photos ({photos.length}):</span>
                      </span>
                      <div className="flex flex-wrap gap-3 pt-1">
                        {photos.map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() => setPreviewPhoto(item)}
                            className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-sm overflow-hidden border-2 border-[#171717]/20 hover:border-[#B99A5B] bg-white cursor-pointer shadow-xs transition-all hover:scale-105"
                          >
                            <img
                              src={item.url}
                              alt={item.label}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-1 text-center">
                              <span className="text-[9px] text-white font-bold leading-tight line-clamp-2">
                                {item.label}
                              </span>
                              <span className="text-[8px] text-[#FACC15] mt-1 font-mono uppercase">
                                View Full
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E8E1D4]">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="text-[#6F6A60]">Status:</span>
                    <span className="font-semibold uppercase text-[#171717]">
                      {inquiry.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {inquiry.status !== 'in_progress' && (
                      <button
                        onClick={() => handleUpdateStatus(inquiry.id, 'in_progress')}
                        disabled={updatingId === inquiry.id}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-xs font-medium rounded-sm transition-colors cursor-pointer"
                      >
                        Mark In Progress
                      </button>
                    )}

                    {inquiry.status !== 'resolved' && (
                      <button
                        onClick={() => handleUpdateStatus(inquiry.id, 'resolved')}
                        disabled={updatingId === inquiry.id}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-sm transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark Resolved</span>
                      </button>
                    )}

                    {inquiry.status === 'resolved' && (
                      <button
                        onClick={() => handleUpdateStatus(inquiry.id, 'new')}
                        disabled={updatingId === inquiry.id}
                        className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-[#E8E1D4] border border-[#E8E1D4] text-[#171717] text-xs font-medium rounded-sm transition-colors cursor-pointer"
                      >
                        Reopen (New)
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(inquiry.id)}
                      disabled={updatingId === inquiry.id}
                      className="p-1.5 rounded-sm border border-[#E8E1D4] hover:border-red-400 hover:text-red-600 text-[#6F6A60] transition-colors cursor-pointer"
                      title="Delete Ticket"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Photo Preview Modal */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-[#171717] p-2 rounded-lg border border-white/20 shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-2 px-2 text-white">
              <span className="text-xs font-mono font-bold text-[#FACC15]">{previewPhoto.label}</span>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="text-white/80 hover:text-white text-lg font-bold px-2 py-0.5 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="overflow-auto max-h-[78vh] flex items-center justify-center bg-black/40 rounded">
              <img
                src={previewPhoto.url}
                alt={previewPhoto.label}
                className="max-w-full max-h-[75vh] object-contain rounded"
              />
            </div>
            <div className="pt-2 flex items-center gap-3">
              <a
                href={previewPhoto.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-[#FACC15] hover:underline inline-flex items-center gap-1"
              >
                <span>Open Full Size in New Tab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
