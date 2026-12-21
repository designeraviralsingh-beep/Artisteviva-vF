"use client";
import React, { useState } from 'react';
import {
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  ExternalLink,
  Check,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Mail,
  Phone,
  Package,
  Sparkles,
  Link2,
} from 'lucide-react';

interface Props {
  applications: any[];
  artisans?: any[];
  products?: any[];
  onStatusChange: (appId: string, newStatus: string, reason?: string) => Promise<void>;
  onCreateArtisanProfile?: (appData: any) => void;
  onOpenLinkedArtisan?: (artisan: any) => void;
  showBanner: (type: 'success' | 'error', message: string) => void;
}

export default function ShopApplicationsSection({
  applications,
  artisans = [],
  products = [],
  onStatusChange,
  onCreateArtisanProfile,
  onOpenLinkedArtisan,
  showBanner,
}: Props) {
  const [subsection, setSubsection] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Reject modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  // Image Viewer Modal State
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerImages, setViewerImages] = useState<string[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Filter only shop seller applications
  const shopApps = applications.filter((app) => {
    const type = app.applicationType || app.application_type;
    if (type === 'shop_seller') return true;
    if (type === 'portrait_artist') return false;
    return Boolean(app.formData?.productTitle || app.formData?.artStyleName);
  });

  const pendingApps = shopApps.filter((a) => a.status === 'pending');
  const approvedApps = shopApps.filter((a) => a.status === 'approved');
  const rejectedApps = shopApps.filter((a) => a.status === 'rejected');

  const filteredApps = shopApps.filter((app) => {
    if (subsection !== 'all' && app.status !== subsection) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const name = (app.name || '').toLowerCase();
      const email = (app.email || '').toLowerCase();
      const city = (app.city || '').toLowerCase();
      const style = (app.formData?.artStyleName || '').toLowerCase();
      const title = (app.formData?.productTitle || '').toLowerCase();
      if (!name.includes(q) && !email.includes(q) && !city.includes(q) && !style.includes(q) && !title.includes(q)) {
        return false;
      }
    }
    return true;
  });

  const openImageViewer = (images: string[], initialIndex: number = 0) => {
    setViewerImages(images);
    setViewerIndex(initialIndex);
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
    setIsExpanded(false);
    setViewerOpen(true);
  };

  const closeImageViewer = () => {
    setViewerOpen(false);
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
    setIsExpanded(false);
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => {
      const next = Math.max(prev - 0.5, 0.5);
      if (next === 1) setPanPosition({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
  };

  const handlePrevImage = () => {
    setViewerIndex((prev) => (prev > 0 ? prev - 1 : viewerImages.length - 1));
    handleResetZoom();
  };

  const handleNextImage = () => {
    setViewerIndex((prev) => (prev < viewerImages.length - 1 ? prev + 1 : 0));
    handleResetZoom();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - panPosition.x, y: e.clientY - panPosition.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomLevel <= 1) return;
    setPanPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleApprove = async (app: any) => {
    setActionLoading(true);
    try {
      await onStatusChange(app.id, 'approved');
      showBanner('success', `Application for "${app.name}" approved successfully.`);
      setSelectedApp((prev: any) => (prev?.id === app.id ? { ...prev, status: 'approved' } : prev));
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to approve application');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!selectedApp) return;
    setActionLoading(true);
    try {
      await onStatusChange(selectedApp.id, 'rejected', rejectionReason);
      showBanner('success', `Application for "${selectedApp.name}" marked as rejected.`);
      setSelectedApp((prev: any) =>
        prev?.id === selectedApp.id ? { ...prev, status: 'rejected', rejectionReason } : prev
      );
      setRejectModalOpen(false);
      setRejectionReason('');
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to reject application');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header & Subsections Bar */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-sm shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            Artisan Verification Queue
          </span>
          <h2 className="font-serif text-2xl text-[#171717] mt-0.5">Artisan Applications</h2>
          <p className="text-xs text-[#6F6A60] mt-1">
            Carefully inspect high-res photos to verify original handcrafted work with zero watermarks or signatures.
          </p>
        </div>

        {/* Subsections: Pending, Approved, Rejected */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSubsection('pending')}
            className={`px-3.5 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              subsection === 'pending'
                ? 'bg-[#B99A5B] text-[#171717] shadow-xs'
                : 'bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
            }`}
          >
            <span>Pending</span>
            {pendingApps.length > 0 && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  subsection === 'pending' ? 'bg-[#171717] text-[#FAF8F2]' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {pendingApps.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setSubsection('approved')}
            className={`px-3.5 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              subsection === 'approved'
                ? 'bg-[#B99A5B] text-[#171717] shadow-xs'
                : 'bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
            }`}
          >
            <span>Approved</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                subsection === 'approved' ? 'bg-[#171717] text-[#FAF8F2]' : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {approvedApps.length}
            </span>
          </button>

          <button
            onClick={() => setSubsection('rejected')}
            className={`px-3.5 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              subsection === 'rejected'
                ? 'bg-[#B99A5B] text-[#171717] shadow-xs'
                : 'bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
            }`}
          >
            <span>Rejected</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                subsection === 'rejected' ? 'bg-[#171717] text-[#FAF8F2]' : 'bg-red-100 text-red-800'
              }`}
            >
              {rejectedApps.length}
            </span>
          </button>

          <button
            onClick={() => setSubsection('all')}
            className={`px-3.5 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer ${
              subsection === 'all'
                ? 'bg-[#B99A5B] text-[#171717] shadow-xs'
                : 'bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
            }`}
          >
            <span>All ({shopApps.length})</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-3 rounded-sm flex items-center justify-between gap-4 shadow-xs">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-[#6F6A60] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by artisan name, art style, product title, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-xs text-[#171717] placeholder-[#6F6A60]/60 pl-9 pr-3 py-2 rounded-sm focus:outline-none"
          />
        </div>
        <span className="text-xs text-[#6F6A60]">
          Showing <strong>{filteredApps.length}</strong> applications
        </span>
      </div>

      {/* Applications Grid */}
      {filteredApps.length === 0 ? (
        <div className="py-20 text-center bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm space-y-3 shadow-xs">
          <FileText className="w-10 h-10 text-[#6F6A60]/40 mx-auto" />
          <h3 className="font-serif text-lg text-[#171717]">No Shop Artisan Applications</h3>
          <p className="text-xs text-[#6F6A60] max-w-sm mx-auto">
            {subsection === 'pending'
              ? 'All shop artisan submissions have been reviewed. New submissions from artisans will appear here.'
              : `No applications found in the "${subsection}" subsection.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredApps.map((app) => {
            const formData = app.formData || {};
            const photos = app.sampleImages || [];
            const artStyleName = formData.artStyleName || app.artForms?.[0] || 'Handmade Artwork';
            const productTitle = formData.productTitle || 'Ready-to-Ship Artwork';
            const price = formData.price || formData.startingPrice || 0;
            const linkedArtisan = artisans.find((a) => a.applicationId === app.id);
            const linkedProductsCount = linkedArtisan
              ? products.filter((p) => p.artisanId === linkedArtisan.id).length
              : 0;

            return (
              <div
                key={app.id}
                className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-sm hover:border-[#B99A5B]/70 transition-all flex flex-col justify-between space-y-4 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-[#6F6A60] font-mono">
                        {new Date(app.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <h3 className="font-serif text-xl text-[#171717] mt-0.5">{app.name}</h3>
                      {formData.contactPerson && formData.contactPerson !== app.name && (
                        <span className="text-xs text-[#6F6A60] block">Contact: {formData.contactPerson}</span>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded-sm border ${
                          app.status === 'pending'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : app.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-red-100 text-red-800 border-red-300'
                        }`}
                      >
                        {app.status}
                      </span>

                      {linkedArtisan && (
                        <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded-sm border bg-[#FAF8F2] text-[#8C6D2B] border-[#B99A5B]/50 flex items-center gap-1">
                          <Link2 className="w-2.5 h-2.5" />
                          <span>Profile Linked</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {linkedArtisan && (
                    <div className="mt-2.5 px-2.5 py-1.5 bg-emerald-50/70 border border-emerald-200 rounded-sm flex items-center justify-between text-[11px] text-emerald-900">
                      <span className="truncate font-medium">
                        Linked: <strong>{linkedArtisan.name}</strong> ({linkedProductsCount}{' '}
                        {linkedProductsCount === 1 ? 'listing' : 'listings'})
                      </span>
                      {onOpenLinkedArtisan && (
                        <button
                          onClick={() => onOpenLinkedArtisan(linkedArtisan)}
                          className="text-[10px] uppercase tracking-wider font-bold text-emerald-800 hover:underline shrink-0 ml-2 cursor-pointer"
                        >
                          Open
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 text-xs text-[#6F6A60] mt-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B99A5B]" />
                    <span>{app.city || formData.city || 'Pan-India'}</span>
                  </div>

                  {/* Art Style & Product Highlights */}
                  <div className="mt-3 p-3 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[10px] text-[#6F6A60] uppercase font-semibold">Art Style:</span>
                      <span className="font-medium text-[#171717] px-2 py-0.5 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm">
                        {artStyleName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[10px] text-[#6F6A60] uppercase font-semibold">Listing Piece:</span>
                      <span className="font-medium text-[#171717] truncate max-w-[150px]">{productTitle}</span>
                    </div>
                    {price > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[10px] text-[#6F6A60] uppercase font-semibold">Price:</span>
                        <span className="font-bold text-[#B99A5B]">₹{Number(price).toLocaleString()}</span>
                      </div>
                    )}
                    {(formData.takesMadeToOrderCommissions !== undefined ||
                      formData.acceptsMadeToOrderCommissions !== undefined) && (
                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <span className="text-[10px] text-[#6F6A60] uppercase font-semibold">Made-to-Order:</span>
                        <span
                          className={`font-semibold text-[11px] ${
                            formData.takesMadeToOrderCommissions === 'Yes' ||
                            formData.acceptsMadeToOrderCommissions === true
                              ? 'text-emerald-700'
                              : 'text-[#6F6A60]'
                          }`}
                        >
                          {formData.takesMadeToOrderCommissions === 'Yes' ||
                          formData.acceptsMadeToOrderCommissions === true
                            ? 'Yes'
                            : 'No'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Photo Thumbnails */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] text-[#6F6A60] uppercase font-semibold">
                        Submitted Photos ({photos.length})
                      </span>
                      <button
                        onClick={() => openImageViewer(photos, 0)}
                        className="text-[10px] text-[#B99A5B] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Inspect in High-Res</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {photos.slice(0, 4).map((img: string, idx: number) => (
                        <div
                          key={idx}
                          onClick={() => openImageViewer(photos, idx)}
                          className="relative aspect-[3/4] rounded-sm overflow-hidden border border-[#E8E1D4] bg-[#FAF8F2] cursor-pointer group hover:opacity-90"
                        >
                          <img src={img} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                          {idx === 3 && photos.length > 4 && (
                            <div className="absolute inset-0 bg-[#171717]/70 flex items-center justify-center text-white text-[10px] font-bold">
                              +{photos.length - 3}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rejection Reason Display if Rejected */}
                  {app.status === 'rejected' && (app.rejectionReason || formData.rejectionReason) && (
                    <div className="mt-3 p-2.5 bg-red-50 border border-red-200 rounded-sm text-xs text-red-800 space-y-1">
                      <span className="text-[10px] uppercase font-bold block text-red-700">Rejection Reason:</span>
                      <p className="italic text-[11px] leading-relaxed">
                        "{app.rejectionReason || formData.rejectionReason}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="pt-3 border-t border-[#E8E1D4] flex items-center justify-between">
                  <span className="text-[11px] text-[#6F6A60]">
                    {photos.length >= 6 ? (
                      <span className="text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{photos.length} Photos Verified</span>
                      </span>
                    ) : (
                      <span className="text-amber-700">{photos.length} Photos</span>
                    )}
                  </span>

                  <button
                    onClick={() => setSelectedApp(app)}
                    className="px-3.5 py-1.5 bg-[#FAF8F2] hover:bg-[#B99A5B] hover:text-[#171717] text-[#171717] text-xs font-semibold uppercase tracking-wider border border-[#E8E1D4] rounded-sm transition-colors cursor-pointer"
                  >
                    Review Dossier
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* --- REVIEW DOSSIER MODAL --- */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-[#171717]/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl relative text-left">
            <button
              onClick={() => setSelectedApp(null)}
              className="absolute top-6 right-6 text-[#6F6A60] hover:text-[#171717] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
                Shop Ready Artisan Application Dossier
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] uppercase font-semibold text-[#B99A5B] bg-[#FAF8F2] px-2.5 py-0.5 rounded-sm border border-[#E8E1D4]">
                  Artisan &amp; Physical Stock Verification
                </span>
                <span
                  className={`px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded-sm border ${
                    selectedApp.status === 'pending'
                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                      : selectedApp.status === 'approved'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-red-100 text-red-800 border-red-300'
                  }`}
                >
                  {selectedApp.status}
                </span>
              </div>
              <h2 className="font-serif text-3xl text-[#171717] mt-1">{selectedApp.name}</h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#6F6A60] mt-1.5">
                <span>Contact: {selectedApp.formData?.contactPerson || selectedApp.name}</span>
                <span>•</span>
                <span>{selectedApp.email}</span>
                <span>•</span>
                <span>{selectedApp.phone}</span>
              </div>
            </div>

            {/* Application Data Grid */}
            <div className="space-y-4 text-xs">
              {/* Studio & Dispatch Address */}
              <div className="p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4] space-y-2">
                <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
                  Studio &amp; Dispatch Logistics
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Studio Address</span>
                    <span className="text-[#171717] font-medium">
                      {selectedApp.formData?.streetAddress || 'Not specified'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">City &amp; State</span>
                    <span className="text-[#171717] font-medium">
                      {selectedApp.city || selectedApp.formData?.city},{' '}
                      {selectedApp.formData?.state || selectedApp.state || 'India'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Postal PIN Code</span>
                    <span className="text-[#171717] font-medium">
                      {selectedApp.formData?.pincode || 'Not provided'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Product Listing Details */}
              <div className="p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4] space-y-3">
                <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
                  Handcrafted Product Listing Details
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Art Style Name</span>
                    <span className="text-[#171717] font-bold">
                      {selectedApp.formData?.artStyleName || selectedApp.artForms?.[0] || 'Original Art'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Product Title</span>
                    <span className="text-[#171717] font-semibold">
                      {selectedApp.formData?.productTitle || 'Untitled Handcrafted Work'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Medium</span>
                    <span className="text-[#171717] font-medium">
                      {selectedApp.formData?.medium || selectedApp.artForms?.join(', ') || 'Handmade'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Dimensions</span>
                    <span className="text-[#171717] font-medium">
                      {selectedApp.formData?.dimensions || 'Standard'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Selling Price</span>
                    <span className="text-[#B99A5B] font-bold text-sm">
                      ₹{Number(selectedApp.formData?.price || selectedApp.formData?.startingPrice || 0).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Ready Stock</span>
                    <span className="text-[#171717] font-medium">
                      {selectedApp.formData?.stock ?? selectedApp.formData?.availableStock ?? 1} Units
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Dispatch Time</span>
                    <span className="text-[#171717] font-medium">
                      {selectedApp.formData?.dispatchDays || 2} Days
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Made-to-Order Commissions</span>
                    <span className="text-[#171717] font-semibold">
                      {selectedApp.formData?.takesMadeToOrderCommissions
                        ? selectedApp.formData.takesMadeToOrderCommissions === 'Yes'
                          ? 'Yes (Accepts Commissions)'
                          : 'No (Ready Stock Only)'
                        : selectedApp.formData?.acceptsMadeToOrderCommissions === true
                        ? 'Yes (Accepts Commissions)'
                        : selectedApp.formData?.acceptsMadeToOrderCommissions === false
                        ? 'No (Ready Stock Only)'
                        : 'Not specified'}
                    </span>
                  </div>
                </div>

                {(selectedApp.formData?.packagingDetails || selectedApp.formData?.packagingStandard) && (
                  <div className="pt-2 border-t border-[#E8E1D4]">
                    <span className="text-[10px] text-[#6F6A60] uppercase block font-semibold">
                      Packaging &amp; Protection Standard:
                    </span>
                    <p className="text-[#171717] text-xs mt-0.5">
                      {selectedApp.formData.packagingDetails || selectedApp.formData.packagingStandard}
                    </p>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold mb-1">
                  Product &amp; Technique Description
                </h4>
                <p className="p-3 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4] text-[#171717] leading-relaxed whitespace-pre-wrap">
                  {selectedApp.formData?.description || selectedApp.about || 'No detailed description provided.'}
                </p>
              </div>

              {/* High-Resolution Artwork Photos (Minimum 6 required) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
                    Submitted Artwork &amp; Product Photos ({selectedApp.sampleImages?.length || 0} Photos)
                  </h4>
                  <button
                    onClick={() => openImageViewer(selectedApp.sampleImages || [], 0)}
                    className="text-xs text-[#B99A5B] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Open Interactive Image Viewer</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(selectedApp.sampleImages || []).map((img: string, i: number) => (
                    <div
                      key={i}
                      onClick={() => openImageViewer(selectedApp.sampleImages, i)}
                      className="group relative h-36 rounded-sm overflow-hidden border border-[#E8E1D4] bg-[#FAF8F2] cursor-pointer hover:border-[#B99A5B]"
                    >
                      <img
                        src={img}
                        alt={`Artisan product photo ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-[#171717]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs gap-1 font-semibold">
                        <ZoomIn className="w-4 h-4" />
                        <span>Inspect #{i + 1}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rejection Reason if Rejected */}
              {selectedApp.status === 'rejected' && (selectedApp.rejectionReason || selectedApp.formData?.rejectionReason) && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-red-800 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-red-700 block">Rejection Feedback Given:</span>
                  <p className="italic leading-relaxed">
                    "{selectedApp.rejectionReason || selectedApp.formData?.rejectionReason}"
                  </p>
                </div>
              )}
            </div>

            {/* Decision Controls */}
            <div className="pt-4 border-t border-[#E8E1D4] flex flex-col sm:flex-row items-center justify-between gap-3">
              {(() => {
                const linkedArtisan = artisans.find((a) => a.applicationId === selectedApp.id);
                const linkedProductsCount = linkedArtisan
                  ? products.filter((p) => p.artisanId === linkedArtisan.id).length
                  : 0;
                return (
                  <>
                    <div className="text-xs text-[#6F6A60] flex flex-wrap items-center gap-2">
                      <span>
                        Current Status: <strong className="uppercase text-[#171717]">{selectedApp.status}</strong>
                      </span>
                      {linkedArtisan && (
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-sm text-[11px] font-medium flex items-center gap-1">
                          <Link2 className="w-3 h-3" />
                          <span>
                            Linked to <strong>{linkedArtisan.name}</strong> ({linkedProductsCount}{' '}
                            {linkedProductsCount === 1 ? 'product' : 'products'})
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                      {selectedApp.status !== 'rejected' && (
                        <button
                          onClick={() => setRejectModalOpen(true)}
                          disabled={actionLoading}
                          className="px-4 py-2 border border-red-300 text-red-700 hover:bg-red-50 text-xs uppercase tracking-wider rounded-sm transition-colors font-semibold cursor-pointer"
                        >
                          Reject Application
                        </button>
                      )}

                      {selectedApp.status !== 'approved' && (
                        <button
                          onClick={() => handleApprove(selectedApp)}
                          disabled={actionLoading}
                          className="px-6 py-2 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Approve Application</span>
                        </button>
                      )}

                      {selectedApp.status === 'approved' && linkedArtisan && (
                        <button
                          onClick={() => {
                            if (onOpenLinkedArtisan) {
                              onOpenLinkedArtisan(linkedArtisan);
                            } else if (onCreateArtisanProfile) {
                              onCreateArtisanProfile(selectedApp);
                            }
                            setSelectedApp(null);
                          }}
                          className="px-6 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Link2 className="w-4 h-4" />
                          <span>Open Linked Artisan Profile</span>
                        </button>
                      )}

                      {selectedApp.status === 'approved' && !linkedArtisan && onCreateArtisanProfile && (
                        <button
                          onClick={() => {
                            onCreateArtisanProfile(selectedApp);
                            setSelectedApp(null);
                          }}
                          className="px-6 py-2 bg-[#171717] hover:bg-[#2A2A2A] text-[#FAF8F2] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4 text-[#B99A5B]" />
                          <span>Create Artisan Profile &amp; Product</span>
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* --- REJECT REASON MODAL --- */}
      {rejectModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 bg-[#171717]/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-md w-full p-6 space-y-4 shadow-2xl text-left">
            <h3 className="font-serif text-xl text-[#171717]">Reject Artisan Application</h3>
            <p className="text-xs text-[#6F6A60]">
              Specify the reason for rejecting <strong className="text-[#171717]">{selectedApp.name}</strong>. This
              reason will be stored and recorded on the application dossier.
            </p>
            <textarea
              rows={3}
              placeholder="e.g. Artwork photos contain visible watermarks or identifying text..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-red-500 text-xs text-[#171717] p-3 rounded-sm focus:outline-none"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 text-xs text-[#6F6A60] hover:text-[#171717] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                disabled={actionLoading}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white font-semibold text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- IMAGE VIEWER MODAL WITH ZOOM & EXPAND CONTROLS (Requirement 4) --- */}
      {viewerOpen && viewerImages.length > 0 && (
        <div
          className={`fixed inset-0 z-[100] bg-[#0A0A0A]/95 backdrop-blur-lg flex flex-col justify-between transition-all select-none ${
            isExpanded ? 'p-0' : 'p-4 sm:p-6'
          }`}
        >
          {/* Top Control Bar */}
          <div className="flex items-center justify-between text-white px-4 py-3 bg-[#171717]/80 rounded-t-sm border-b border-[#2A2A2A] z-10">
            <div className="flex items-center gap-3">
              <span className="font-serif text-sm text-[#FAF8F2]">Inspect Artwork Photo</span>
              <span className="text-xs font-mono text-[#B99A5B] bg-[#222222] px-2.5 py-0.5 rounded-sm border border-[#333333]">
                {viewerIndex + 1} / {viewerImages.length}
              </span>
            </div>

            {/* Zoom & View Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleZoomIn}
                className="p-1.5 rounded-sm bg-[#222222] hover:bg-[#333333] text-white border border-[#333333] transition-colors cursor-pointer"
                title="Zoom In (+)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                onClick={handleZoomOut}
                className="p-1.5 rounded-sm bg-[#222222] hover:bg-[#333333] text-white border border-[#333333] transition-colors cursor-pointer"
                title="Zoom Out (-)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <button
                onClick={handleResetZoom}
                className="px-2 py-1.5 rounded-sm bg-[#222222] hover:bg-[#333333] text-xs font-mono text-[#B99A5B] border border-[#333333] transition-colors cursor-pointer flex items-center gap-1"
                title="Reset Zoom (100%)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{Math.round(zoomLevel * 100)}%</span>
              </button>

              <div className="h-4 w-px bg-[#333333] mx-1" />

              <button
                onClick={() => setIsExpanded((prev) => !prev)}
                className="p-1.5 rounded-sm bg-[#222222] hover:bg-[#333333] text-white border border-[#333333] transition-colors cursor-pointer"
                title={isExpanded ? 'Collapse View' : 'Expand Full Screen'}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                onClick={closeImageViewer}
                className="p-1.5 rounded-sm bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800 transition-colors cursor-pointer ml-2"
                title="Close Viewer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Image Display Viewport */}
          <div
            className="flex-1 relative overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* Previous Image Button */}
            <button
              onClick={handlePrevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-[#171717]/80 hover:bg-[#B99A5B] hover:text-[#171717] text-white border border-[#333333] transition-all cursor-pointer shadow-lg"
              title="Previous Photo"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Displayed Image with Zoom & Pan */}
            <div
              className="max-w-full max-h-full transition-transform duration-100 ease-out flex items-center justify-center"
              style={{
                transform: `scale(${zoomLevel}) translate(${panPosition.x / zoomLevel}px, ${
                  panPosition.y / zoomLevel
                }px)`,
              }}
            >
              <img
                src={viewerImages[viewerIndex]}
                alt={`Artwork photo ${viewerIndex + 1}`}
                className="max-h-[80vh] max-w-[85vw] object-contain rounded-sm pointer-events-none shadow-2xl"
              />
            </div>

            {/* Next Image Button */}
            <button
              onClick={handleNextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-[#171717]/80 hover:bg-[#B99A5B] hover:text-[#171717] text-white border border-[#333333] transition-all cursor-pointer shadow-lg"
              title="Next Photo"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Bottom Thumbnails Strip */}
          <div className="bg-[#171717]/90 px-4 py-3 border-t border-[#2A2A2A] rounded-b-sm flex items-center justify-center gap-2 overflow-x-auto z-10">
            {viewerImages.map((thumb, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setViewerIndex(idx);
                  handleResetZoom();
                }}
                className={`relative w-14 h-14 rounded-sm overflow-hidden border transition-all cursor-pointer shrink-0 ${
                  viewerIndex === idx ? 'border-[#B99A5B] ring-2 ring-[#B99A5B]/40 scale-105' : 'border-[#333333] opacity-60 hover:opacity-100'
                }`}
              >
                <img src={thumb} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
