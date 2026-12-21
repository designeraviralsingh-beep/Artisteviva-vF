"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LogOut,
  Users,
  FileText,
  Plus,
  CheckCircle2,
  Eye,
  Edit,
  ExternalLink,
  Search,
  Star,
  MapPin,
  Check,
  AlertCircle,
  Archive,
  X,
  MessageSquare,
  Settings,
  Upload,
  Package,
  Sparkles,
  Store,
  Clock,
  Trash2,
  Palette,
  BookOpen,
  RefreshCw,
  CreditCard,
  Link2,
  Layers,
} from 'lucide-react';
import InquiriesSection from './InquiriesSection';
import ContactSettingsSection from './ContactSettingsSection';
import PaymentSettingsSection from './PaymentSettingsSection';
import CustomOrdersSection from './CustomOrdersSection';
import ShopOrdersSection from './ShopOrdersSection';
import ReportedIssuesSection from './ReportedIssuesSection';
import ShopApplicationsSection from './ShopApplicationsSection';
import ShopArtisansSection from './ShopArtisansSection';
import HomepageContentSection from './HomepageContentSection';
import ArtistStoryPagesSection from './ArtistStoryPagesSection';
import ReviewsManagerSection from './ReviewsManagerSection';
import ProjectRequestsSection from './ProjectRequestsSection';
import SimilarPieceRequestsSection from './SimilarPieceRequestsSection';
import type { CustomerReview, ProjectRequest } from '@/lib/db';
import { emitLiveSync, subscribeLiveSync } from '@/lib/liveSync';

function slugifyArtistValue(val: string): string {
  return String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeSurfacesList(raw: unknown, fallback: string[] = []): string[] {
  const list = Array.isArray(raw)
    ? raw.map((s) => String(s || '').trim()).filter(Boolean)
    : typeof raw === 'string' && raw.trim()
    ? raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const unique = Array.from(new Set(list));
  return unique.length > 0 ? unique : fallback;
}

function resolveAppSurfaces(formData: any, fallback: string[] = []): string[] {
  const fromSurfaces = normalizeSurfacesList(formData?.surfaces);
  if (fromSurfaces.length > 0) return fromSurfaces;
  const fromArtworkSurfaces = normalizeSurfacesList(formData?.artworkSurfaces);
  if (fromArtworkSurfaces.length > 0) return fromArtworkSurfaces;
  return fallback;
}

function extractLowestStartingPrice(sizesAndRates: unknown, fallback = 2000): number {
  if (typeof sizesAndRates !== 'string' || !sizesAndRates.trim()) return fallback;
  const prices: number[] = [];
  for (const rawLine of sizesAndRates.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const sepMatch = line.match(/[–\-:](.+)$/);
    const segment = sepMatch ? sepMatch[1] : line;
    const rupeeMatch = segment.match(/₹\s*([\d,]+)/);
    const numMatch = rupeeMatch || segment.match(/([\d,]{3,})/);
    if (numMatch) {
      const parsed = Number(numMatch[1].replace(/,/g, ''));
      if (Number.isFinite(parsed) && parsed > 0) prices.push(parsed);
    }
  }
  return prices.length > 0 ? Math.min(...prices) : fallback;
}

interface Props {
  ownerEmail: string;
  initialArtists: any[];
  initialApplications: any[];
  initialInquiries?: any[];
  initialSettings?: any;
  initialPaymentSettings?: any;
  initialDiagnostics?: any;
  initialCustomOrders?: any[];
  initialCustomStats?: any;
  initialShopOrders?: any[];
  initialShopStats?: any;
  initialIssues?: any[];
  initialShopArtisans?: any[];
  initialShopProducts?: any[];
  initialReviews?: CustomerReview[];
  initialProjectRequests?: ProjectRequest[];
  initialProjectStats?: any;
}

export default function AdminArtistsManager({
  ownerEmail,
  initialArtists,
  initialApplications,
  initialInquiries,
  initialSettings,
  initialPaymentSettings,
  initialDiagnostics,
  initialCustomOrders = [],
  initialCustomStats = null,
  initialShopOrders = [],
  initialShopStats = null,
  initialIssues = [],
  initialShopArtisans = [],
  initialShopProducts = [],
  initialReviews = [],
  initialProjectRequests = [],
  initialProjectStats = null,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    | 'custom_orders'
    | 'project_requests'
    | 'shop_orders'
    | 'portrait_applications'
    | 'profiles'
    | 'shop_applications'
    | 'shop_artisans'
    | 'artist_stories'
    | 'reviews'
    | 'similar_piece_requests'
    | 'inquiries'
    | 'issues'
    | 'settings'
    | 'payments'
    | 'homepage'
  >('custom_orders');

  const [artists, setArtists] = useState<any[]>(initialArtists);
  const [applications, setApplications] = useState<any[]>(initialApplications);
  const [reviews, setReviews] = useState<CustomerReview[]>(initialReviews);
  const [projectRequests, setProjectRequests] = useState<ProjectRequest[]>(initialProjectRequests);
  const [projectStats, setProjectStats] = useState<any>(initialProjectStats);
  const [refreshingApps, setRefreshingApps] = useState(false);
  const [inquiries, setInquiries] = useState<any[]>(initialInquiries || []);
  const [customOrders, setCustomOrders] = useState<any[]>(initialCustomOrders);
  const [customStats, setCustomStats] = useState<any>(initialCustomStats);
  const [shopOrders, setShopOrders] = useState<any[]>(initialShopOrders);
  const [shopStats, setShopStats] = useState<any>(initialShopStats);
  const [issues, setIssues] = useState<any[]>(initialIssues);
  const [shopArtisans, setShopArtisans] = useState<any[]>(initialShopArtisans);
  const [shopProducts, setShopProducts] = useState<any[]>(initialShopProducts);
  const [pendingArtisanApp, setPendingArtisanApp] = useState<any | null>(null);
  const [initialEditArtisanId, setInitialEditArtisanId] = useState<string | null>(null);
  const [contactSettings, setContactSettings] = useState<any>(initialSettings || {});
  const [paymentSettings, setPaymentSettings] = useState<any>(initialPaymentSettings || null);
  const [diagnostics] = useState<any>(initialDiagnostics || null);

  React.useEffect(() => {
    if (!paymentSettings) {
      fetch('/api/admin/payment-settings', { cache: 'no-store' })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.settings) {
            setPaymentSettings(data.settings);
          }
        })
        .catch(() => {});
    }
  }, [paymentSettings]);

  const pendingProjectRequestsCount = projectRequests.filter((r) => r.status === 'new').length;
  const pendingCustomInquiriesCount = customOrders.filter((o: any) => o.status === 'inquiry').length;
  const pendingShopOrdersCount = shopOrders.filter((o: any) => o.status === 'order_placed').length;
  const pendingIssuesCount = issues.filter((i: any) => i.status === 'pending').length;

  // Refresh applications from server to ensure newly submitted artist applications appear immediately
  const refreshApplications = React.useCallback(async () => {
    setRefreshingApps(true);
    try {
      const res = await fetch('/api/admin/applications', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && Array.isArray(data.applications)) {
        setApplications(data.applications);
      }
    } catch (err) {
      console.error('Failed to refresh applications:', err);
    } finally {
      setRefreshingApps(false);
    }
  }, []);

  const refreshLiveSections = React.useCallback(async (tab?: string) => {
    try {
      const targetTab = tab || activeTab;
      if (targetTab === 'portrait_applications') {
        const [, artistsRes] = await Promise.all([
          refreshApplications(),
          fetch('/api/admin/artists', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
        ]);
        if (artistsRes && Array.isArray(artistsRes.artists)) {
          setArtists(artistsRes.artists);
        }
      } else if (targetTab === 'shop_applications') {
        const [, artRes, prodRes] = await Promise.all([
          refreshApplications(),
          fetch('/api/admin/shop/artisans', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
          fetch('/api/admin/shop/products', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
        ]);
        if (artRes && Array.isArray(artRes.artisans)) setShopArtisans(artRes.artisans);
        if (prodRes && Array.isArray(prodRes.products)) setShopProducts(prodRes.products);
      } else if (targetTab === 'custom_orders') {
        const res = await fetch('/api/admin/orders/custom?status=all', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && Array.isArray(data.orders)) {
          setCustomOrders(data.orders);
          if (data.stats) setCustomStats(data.stats);
        }
      } else if (targetTab === 'shop_orders') {
        const res = await fetch('/api/admin/orders/shop?status=all', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && Array.isArray(data.orders)) {
          setShopOrders(data.orders);
          if (data.stats) setShopStats(data.stats);
        }
      } else if (targetTab === 'project_requests') {
        const res = await fetch('/api/admin/project-requests', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && Array.isArray(data.projectRequests)) {
          setProjectRequests(data.projectRequests);
          if (data.stats) setProjectStats(data.stats);
        }
      } else if (targetTab === 'inquiries') {
        const res = await fetch('/api/admin/inquiries', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && Array.isArray(data.inquiries)) {
          setInquiries(data.inquiries);
        }
      } else if (targetTab === 'issues') {
        const res = await fetch('/api/admin/issues?status=all', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && Array.isArray(data.issues)) {
          setIssues(data.issues);
        }
      } else if (targetTab === 'reviews') {
        const res = await fetch('/api/admin/reviews', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      } else if (targetTab === 'profiles' || targetTab === 'artist_stories') {
        const [res] = await Promise.all([
          fetch('/api/admin/artists', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
          refreshApplications(),
        ]);
        if (res && Array.isArray(res.artists)) {
          setArtists(res.artists);
        }
      } else if (targetTab === 'shop_artisans') {
        const [artRes, prodRes] = await Promise.all([
          fetch('/api/admin/shop/artisans', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
          fetch('/api/admin/shop/products', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
        ]);
        if (artRes && Array.isArray(artRes.artisans)) setShopArtisans(artRes.artisans);
        if (prodRes && Array.isArray(prodRes.products)) setShopProducts(prodRes.products);
      }
    } catch {}
  }, [activeTab, refreshApplications]);

  React.useEffect(() => {
    refreshApplications();
  }, [refreshApplications]);

  React.useEffect(() => {
    refreshLiveSections(activeTab);
  }, [activeTab, refreshLiveSections]);

  React.useEffect(() => {
    return subscribeLiveSync(
      ['all', 'orders', 'project_requests', 'inquiries', 'issues', 'reviews', 'applications', 'artists', 'shop'],
      () => {
        refreshLiveSections();
      }
    );
  }, [refreshLiveSections]);

  // Separate artist applications vs artisan applications
  const isShopApp = (app: any) => {
    const type = app.applicationType || app.application_type;
    if (type === 'shop_seller') return true;
    if (type === 'portrait_artist') return false;
    return Boolean(app.formData?.productTitle) || Boolean(app.formData?.artStyleName);
  };

  const portraitApps = applications.filter((app) => !isShopApp(app));
  const pendingPortraitAppsCount = portraitApps.filter((a) => a.status === 'pending').length;

  const shopApps = applications.filter((app) => isShopApp(app));
  const pendingShopAppsCount = shopApps.filter((a) => a.status === 'pending').length;

  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  const handleNavigateToOrder = (orderId: string, orderType: 'custom_portrait' | 'shop') => {
    if (orderType === 'custom_portrait') {
      setActiveTab('custom_orders');
    } else {
      setActiveTab('shop_orders');
    }
  };

  // Independent filter states for Applications vs Artist Profiles so filtering one never hides the other
  const [appStatusFilter, setAppStatusFilter] = useState<string>('all');
  const [appSurfaceFilter, setAppSurfaceFilter] = useState<string>('all');
  const [appSearchQuery, setAppSearchQuery] = useState<string>('');
  const [profileStatusFilter, setProfileStatusFilter] = useState<string>('all');
  const [profileSurfaceFilter, setProfileSurfaceFilter] = useState<string>('all');
  const [profileSearchQuery, setProfileSearchQuery] = useState<string>('');

  const statusFilter = activeTab === 'portrait_applications' ? appStatusFilter : profileStatusFilter;
  const setStatusFilter = (val: string) => {
    if (activeTab === 'portrait_applications') setAppStatusFilter(val);
    else if (activeTab === 'profiles') setProfileStatusFilter(val);
  };
  const surfaceFilter = activeTab === 'portrait_applications' ? appSurfaceFilter : profileSurfaceFilter;
  const setSurfaceFilter = (val: string) => {
    if (activeTab === 'portrait_applications') setAppSurfaceFilter(val);
    else if (activeTab === 'profiles') setProfileSurfaceFilter(val);
  };
  const searchQuery = activeTab === 'portrait_applications' ? appSearchQuery : profileSearchQuery;
  const setSearchQuery = (val: string) => {
    if (activeTab === 'portrait_applications') setAppSearchQuery(val);
    else if (activeTab === 'profiles') setProfileSearchQuery(val);
  };

  // Application Review Modal
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [appRejectModalOpen, setAppRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  // Artist Edit / Create Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArtist, setEditingArtist] = useState<any | null>(null);

  // Preview Modal
  const [previewArtist, setPreviewArtist] = useState<any | null>(null);

  // Status feedback
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const showBanner = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
    setTimeout(() => setBanner(null), 5000);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch {
      router.push('/admin/login');
    }
  };

  // --- Application Status Update ---
  const handleUpdateAppStatus = async (appId: string, newStatus: string, reason?: string) => {
    const res = await fetch(`/api/admin/applications/${appId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, rejectionReason: reason }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    setApplications((prev) => prev.map((a) => (a.id === appId ? data.application : a)));
    emitLiveSync(['applications']);
    return data.application;
  };

  const handleApprovePortraitApp = async (app: any) => {
    setActionLoading(true);
    try {
      const updatedApp = await handleUpdateAppStatus(app.id, 'approved');
      setSelectedApp(null);
      showBanner('success', `Application for "${app.name}" approved! Now create and publish their artist profile.`);
      handleOpenCreateFromApplication(updatedApp);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to approve application');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectPortraitApp = async () => {
    if (!selectedApp) return;
    setActionLoading(true);
    try {
      await handleUpdateAppStatus(selectedApp.id, 'rejected', rejectionReason);
      setAppRejectModalOpen(false);
      setSelectedApp(null);
      setRejectionReason('');
      showBanner('success', `Application for "${selectedApp.name}" rejected.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to reject application');
    } finally {
      setActionLoading(false);
    }
  };

  // --- Artist Profile Actions ---
  const handleToggleStatus = async (artist: any, newStatus: string) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/artists/${artist.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setArtists((prev) => prev.map((a) => (a.id === artist.id ? data.artist : a)));
      emitLiveSync(['artists']);
      showBanner('success', `Artist "${artist.name}" status updated to ${newStatus}.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleFeatured = async (artist: any) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/artists/${artist.id}/feature`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !artist.isFeatured }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setArtists((prev) => prev.map((a) => (a.id === artist.id ? data.artist : a)));
      emitLiveSync(['artists']);
      showBanner('success', `Featured status for "${artist.name}" updated.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to toggle featured status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveArtist = async (formData: any) => {
    setActionLoading(true);
    try {
      const isNew = !formData.id || formData.isNewFromApp;
      const { isNewFromApp: _ignoreNewFlag, ...payload } = formData;
      const url = isNew ? '/api/admin/artists' : `/api/admin/artists/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (isNew) {
        setArtists((prev) => [data.artist, ...prev.filter((a) => a.id !== data.artist.id)]);
        // Ensure the newly created profile is never hidden by leftover filters/search
        setProfileStatusFilter('all');
        setProfileSurfaceFilter('all');
        setProfileSearchQuery('');
        setActiveTab('profiles');
        showBanner('success', `New artist "${data.artist.name}" created (${data.artist.status}).`);
      } else {
        setArtists((prev) => prev.map((a) => (a.id === data.artist.id ? data.artist : a)));
        if (profileStatusFilter !== 'all' && data.artist.status !== profileStatusFilter) {
          setProfileStatusFilter('all');
        }
        showBanner('success', `Artist "${data.artist.name}" updated successfully.`);
      }

      setEditorOpen(false);
      setEditingArtist(null);
      emitLiveSync(['artists', 'homepage']);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to save artist profile');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenCreateFromApplication = (app: any) => {
    setProfileStatusFilter('all');
    setProfileSurfaceFilter('all');
    setProfileSearchQuery('');

    const existingLinked = artists.find((a) => a.applicationId === app.id);
    if (existingLinked) {
      setEditingArtist(existingLinked);
      setActiveTab('profiles');
      setEditorOpen(true);
      showBanner('success', `Opened existing linked artist profile for "${existingLinked.name}".`);
      return;
    }

    const cityParts = (app.city || '').split(',');
    const city = (app.formData?.city || cityParts[0] || '').trim();
    const state = (app.formData?.state || cityParts[1] || '').trim();

    const avatar =
      app.formData?.avatar ||
      app.formData?.avatarUrl ||
      app.sampleImages?.[0] ||
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80';
    const coverImage =
      app.formData?.coverPhoto ||
      app.formData?.coverPhotoUrl ||
      app.sampleImages?.[1] ||
      app.sampleImages?.[0] ||
      'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80';

    const cardPhotos = Array.isArray(app.sampleImages)
      ? app.sampleImages.filter(Boolean).slice(0, 4)
      : [];

    const normalizedAppSurfaces = resolveAppSurfaces(app.formData, ['Paper', 'Canvas']);
    const appArtStyle = app.formData?.artStyle || app.formData?.preferredStyle;
    const derivedStartingPrice = extractLowestStartingPrice(
      app.formData?.sizesAndRates,
      Number(app.formData?.startingPrice) || 2000
    );

    setEditingArtist({
      isNewFromApp: true,
      name: app.name,
      slug: slugifyArtistValue(app.name),
      avatar,
      coverImage,
      cardPhotos,
      city,
      state,
      badge: 'Verified Artist',
      verified: true,
      rating: 0,
      reviewsCount: 0,
      startingPrice: derivedStartingPrice,
      extraHeadCharge: Number(app.formData?.extraHeadCharge) || 0,
      turnaroundDays: Number(app.formData?.turnaroundDays) || 7,
      acceptsCommissions: true,
      availableForCommissions: true,
      waitlistDays: 14,
      sizesAndRates:
        app.formData?.sizesAndRates ||
        'A4 (8" × 10") – ₹1,500\nA3 (12" × 16") – ₹2,500\nA2 (16" × 20") – ₹3,800',
      artworkSurfaces: normalizedAppSurfaces,
      canWorkFromPhotos: true,
      isDigital: false,
      mediums: appArtStyle
        ? [appArtStyle]
        : app.artForms?.length
        ? app.artForms
        : ['Charcoal & Graphite'],
      styles: ['Realistic', 'Contemporary'],
      portraitTypes: ['Custom Portrait', 'Self Portrait'],
      bestFor: `Handcrafted ${appArtStyle || 'portraiture'} and personalized creations`,
      bio: app.about || '',
      portfolio: (app.sampleImages || []).map((img: string, i: number) => ({
        id: i + 1,
        title: `Portfolio Piece ${i + 1}`,
        image: img,
      })),
      socialLinks: {
        instagram: app.instagram || '',
        website: app.portfolioLink || '',
      },
      status: 'published',
      isFeatured: false,
      applicationId: app.id,
    });
    setActiveTab('profiles');
    setEditorOpen(true);
  };

  // Filtered Artists
  const filteredArtists = artists.filter((artist) => {
    if (profileStatusFilter !== 'all' && artist.status !== profileStatusFilter) return false;
    const artistSurfaces = normalizeSurfacesList(artist.artworkSurfaces);
    if (profileSurfaceFilter !== 'all') {
      const needle = profileSurfaceFilter.toLowerCase();
      if (!artistSurfaces.some((s) => s.toLowerCase() === needle)) return false;
    }
    if (profileSearchQuery.trim()) {
      const q = profileSearchQuery.toLowerCase();
      const matchName = (artist.name || '').toLowerCase().includes(q);
      const matchCity = (artist.city || '').toLowerCase().includes(q);
      const matchMedium = artist.mediums?.some((m: string) => m.toLowerCase().includes(q));
      const matchSurface = artistSurfaces.some((s) => s.toLowerCase().includes(q));
      if (!matchName && !matchCity && !matchMedium && !matchSurface) return false;
    }
    return true;
  });

  // Filtered Portrait Applications
  const filteredPortraitApplications = portraitApps.filter((app) => {
    if (appStatusFilter !== 'all' && app.status !== appStatusFilter) return false;
    const appSurfaces = resolveAppSurfaces(app.formData);
    if (appSurfaceFilter !== 'all') {
      const needle = appSurfaceFilter.toLowerCase();
      if (!appSurfaces.some((s) => s.toLowerCase() === needle)) return false;
    }
    if (appSearchQuery.trim()) {
      const q = appSearchQuery.toLowerCase();
      const matchName = (app.name || '').toLowerCase().includes(q);
      const matchEmail = (app.email || '').toLowerCase().includes(q);
      const matchCity = (app.city || '').toLowerCase().includes(q);
      const matchSurface = appSurfaces.some((s) => s.toLowerCase().includes(q));
      if (!matchName && !matchEmail && !matchCity && !matchSurface) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled text-[#171717] pb-24 text-left">
      {/* Top Admin Navbar */}
      <header className="sticky top-0 z-40 bg-[#171717] border-b border-[#2A2A2A] px-6 sm:px-10 lg:px-16 py-4">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-3">
              <img src="/logo.png" alt="Artiste Viva Logo" className="h-10 w-auto object-contain" />
              <div>
                <span className="font-serif text-lg font-bold text-[#FAF8F2] tracking-wider block">
                  Artiste Viva
                </span>
                <span className="text-[10px] tracking-widest text-[#B99A5B] uppercase font-semibold">
                  Owner Admin Console
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/commissions/portrait-artists"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#E8E1D4]/80 hover:text-[#B99A5B] transition-colors"
            >
              <span>View Live Directory</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="h-6 w-px bg-[#2A2A2A] hidden sm:block" />

            <div className="flex items-center gap-2 text-xs text-[#E8E1D4]/80">
              <span className="hidden md:inline">{ownerEmail}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-sm border border-[#333333] hover:border-red-400 hover:text-red-300 text-xs flex items-center gap-1.5 transition-colors bg-[#222222] cursor-pointer"
                title="Sign out of owner console"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-8 space-y-6">
        {/* Banner Alert */}
        {banner && (
          <div
            className={`p-4 rounded-sm border flex items-center justify-between text-xs transition-all shadow-xs ${
              banner.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-red-50 border-red-300 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{banner.message}</span>
            </div>
            <button onClick={() => setBanner(null)} className="opacity-70 hover:opacity-100 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8E1D4] pb-4">
          <div className="flex items-center gap-2 flex-wrap">
            {/* 1. Custom Orders */}
            <button
              onClick={() => {
                setActiveTab('custom_orders');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'custom_orders'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Custom Orders</span>
              {pendingCustomInquiriesCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeTab === 'custom_orders'
                      ? 'bg-[#171717] text-[#FAF8F2]'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {pendingCustomInquiriesCount}
                </span>
              )}
            </button>

            {/* 2. Project Requests ("Let Us Find Your Artist") */}
            <button
              onClick={() => {
                setActiveTab('project_requests');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'project_requests'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>Project Requests</span>
              {pendingProjectRequestsCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeTab === 'project_requests'
                      ? 'bg-[#171717] text-[#FAF8F2]'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {pendingProjectRequestsCount}
                </span>
              )}
            </button>

            {/* 3. Shop Orders */}
            <button
              onClick={() => {
                setActiveTab('shop_orders');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'shop_orders'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Shop Orders</span>
              {pendingShopOrdersCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeTab === 'shop_orders'
                      ? 'bg-[#171717] text-[#FAF8F2]'
                      : 'bg-[#B99A5B] text-[#171717]'
                  }`}
                >
                  {pendingShopOrdersCount}
                </span>
              )}
            </button>

            {/* 3. Artist Applications */}
            <button
              onClick={() => {
                setActiveTab('portrait_applications');
                setAppStatusFilter('all');
                setAppSurfaceFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'portrait_applications'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Artist Applications</span>
              {pendingPortraitAppsCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeTab === 'portrait_applications'
                      ? 'bg-[#171717] text-[#FAF8F2]'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {pendingPortraitAppsCount}
                </span>
              )}
            </button>

            {/* 4. Artist Profiles (Swapped position with Artisan Applications) */}
            <button
              onClick={() => {
                setActiveTab('profiles');
                setProfileStatusFilter('all');
                setProfileSurfaceFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'profiles'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Artist Profiles ({artists.length})</span>
            </button>

            {/* 5. Artisan Applications (Swapped position with Artist Profiles) */}
            <button
              onClick={() => {
                setActiveTab('shop_applications');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'shop_applications'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Artisan Applications</span>
              {pendingShopAppsCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeTab === 'shop_applications'
                      ? 'bg-[#171717] text-[#FAF8F2]'
                      : 'bg-[#B99A5B] text-[#171717]'
                  }`}
                >
                  {pendingShopAppsCount}
                </span>
              )}
            </button>

            {/* 6. Artisan Profiles */}
            <button
              onClick={() => {
                setActiveTab('shop_artisans');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'shop_artisans'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Artisan Profiles ({shopArtisans.length})</span>
            </button>

            {/* 7. Artist Story Pages */}
            <button
              onClick={() => {
                setActiveTab('artist_stories');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'artist_stories'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Artist Story Pages</span>
            </button>

            {/* 8. Reviews Management */}
            <button
              onClick={() => {
                setActiveTab('reviews');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'reviews'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Star className="w-4 h-4" />
              <span>Reviews ({reviews.length})</span>
            </button>

            {/* 9. Similar Piece Requests (Req 21) */}
            <button
              onClick={() => {
                setActiveTab('similar_piece_requests');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'similar_piece_requests'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Similar Piece Requests</span>
            </button>

            {/* 10. Support Desk (Req 20) */}
            <button
              onClick={() => {
                setActiveTab('inquiries');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'inquiries'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Support</span>
              {newInquiriesCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeTab === 'inquiries'
                      ? 'bg-[#171717] text-[#FAF8F2]'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {newInquiriesCount}
                </span>
              )}
            </button>

            {/* 10. Reported Issues (Moved right above Contact Settings) */}
            <button
              onClick={() => {
                setActiveTab('issues');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'issues'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Reported Issues</span>
              {pendingIssuesCount > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeTab === 'issues'
                      ? 'bg-[#171717] text-[#FAF8F2]'
                      : 'bg-red-100 text-red-800 border border-red-300'
                  }`}
                >
                  {pendingIssuesCount}
                </span>
              )}
            </button>

            {/* 11. Contact Settings */}
            <button
              onClick={() => {
                setActiveTab('settings');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Contact Settings</span>
            </button>

            {/* 12. Payment Settings */}
            <button
              onClick={() => {
                setActiveTab('payments');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'payments'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Payment Settings</span>
            </button>

            {/* 13. Homepage Content */}
            <button
              onClick={() => {
                setActiveTab('homepage');
                setStatusFilter('all');
              }}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'homepage'
                  ? 'bg-[#B99A5B] text-[#171717] font-bold shadow-xs'
                  : 'bg-[#FFFFFF] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>Homepage &amp; Art Styles</span>
            </button>
          </div>

          {activeTab === 'profiles' && (
            <button
              onClick={() => {
                setEditingArtist(null);
                setEditorOpen(true);
              }}
              className="btn-editorial-primary px-4 py-2 text-xs uppercase tracking-wider inline-flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Create Artist Profile</span>
            </button>
          )}
        </div>

        {/* Filter & Search Bar for Portrait Applications & Profiles */}
        {(activeTab === 'portrait_applications' || activeTab === 'profiles') && (
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-4 rounded-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] uppercase tracking-wider text-[#6F6A60] mr-1 font-semibold">
                  Filter:
                </span>

                {activeTab === 'portrait_applications' ? (
                  ['all', 'pending', 'approved', 'rejected'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-sm text-xs capitalize transition-colors cursor-pointer ${
                        statusFilter === status
                          ? 'bg-[#B99A5B] text-[#171717] font-semibold'
                          : 'bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
                      }`}
                    >
                      {status}
                    </button>
                  ))
                ) : (
                  ['all', 'published', 'draft', 'unpublished', 'archived'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-sm text-xs capitalize transition-colors cursor-pointer ${
                        statusFilter === status
                          ? 'bg-[#B99A5B] text-[#171717] font-semibold'
                          : 'bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
                      }`}
                    >
                      {status}
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] uppercase tracking-wider text-[#6F6A60] mr-1 font-semibold">
                  Surface:
                </span>
                {['all', 'Paper', 'Canvas'].map((surface) => (
                  <button
                    key={surface}
                    onClick={() => setSurfaceFilter(surface)}
                    className={`px-2.5 py-1 rounded-sm text-xs capitalize transition-colors cursor-pointer ${
                      surfaceFilter === surface
                        ? 'bg-[#171717] text-[#FAF8F2] font-semibold'
                        : 'bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
                    }`}
                  >
                    {surface === 'all' ? 'All Surfaces' : surface}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-full md:w-64">
                <Search className="w-4 h-4 text-[#6F6A60] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={
                    activeTab === 'portrait_applications'
                      ? 'Search name, email, paper/canvas...'
                      : 'Search artist, city, style, surface...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-xs text-[#171717] placeholder-[#6F6A60]/50 pl-9 pr-3 py-2 rounded-sm focus:outline-none"
                />
              </div>

              {activeTab === 'portrait_applications' && (
                <button
                  onClick={refreshApplications}
                  disabled={refreshingApps}
                  title="Refresh Applications"
                  className="p-2 border border-[#E8E1D4] bg-[#FAF8F2] hover:bg-white text-[#6F6A60] hover:text-[#171717] rounded-sm transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshingApps ? 'animate-spin text-[#B99A5B]' : ''}`} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB: PORTRAIT ARTIST APPLICATIONS (Requirement 4) */}
        {activeTab === 'portrait_applications' && (
          <div className="space-y-4">
            {filteredPortraitApplications.length === 0 ? (
              <div className="py-20 text-center bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm space-y-3 shadow-xs">
                <FileText className="w-10 h-10 text-[#6F6A60]/40 mx-auto" />
                <h3 className="font-serif text-lg text-[#171717]">No Portrait Applications Found</h3>
                <p className="text-xs text-[#6F6A60] max-w-sm mx-auto">
                  {statusFilter === 'pending'
                    ? 'All pending portrait artist applications have been reviewed.'
                    : 'No submissions match your active filter.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredPortraitApplications.map((app) => {
                  const formData = app.formData || {};
                  const cover = formData.coverPhoto || formData.coverPhotoUrl || app.sampleImages?.[1] || app.sampleImages?.[0];
                  const avatar = formData.avatar || formData.avatarUrl || app.sampleImages?.[0];
                  const appSurfaces = resolveAppSurfaces(formData);
                  const linkedArtist = artists.find((a) => a.applicationId === app.id);

                  return (
                    <div
                      key={app.id}
                      className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm overflow-hidden flex flex-col justify-between hover:border-[#B99A5B]/70 transition-all shadow-xs"
                    >
                      {/* Top Visual Header showing cover and avatar */}
                      <div className="relative h-32 w-full bg-[#FAF8F2] overflow-hidden">
                        {cover ? (
                          <img src={cover} alt="Cover" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-[#171717]" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/80 via-transparent to-transparent" />

                        {/* Status & Linked Profile badges */}
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                          {linkedArtist && (
                            <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded-sm border bg-[#FAF8F2] text-[#8C6D2B] border-[#B99A5B]/60 flex items-center gap-1">
                              <Link2 className="w-2.5 h-2.5" />
                              <span>Profile ({linkedArtist.status})</span>
                            </span>
                          )}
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
                        </div>
                      </div>

                      <div className="p-5 pt-0 space-y-3 flex-1 flex flex-col justify-between -mt-8 relative z-10">
                        <div>
                          <div className="flex items-end gap-3">
                            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-md bg-white shrink-0">
                              <img
                                src={
                                  avatar ||
                                  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80'
                                }
                                alt={app.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1 mb-1">
                              <h3 className="font-serif text-xl text-[#171717] truncate">{app.name}</h3>
                              <div className="flex items-center gap-1 text-xs text-[#6F6A60]">
                                <MapPin className="w-3 h-3 text-[#B99A5B]" />
                                <span className="truncate">{app.city}</span>
                              </div>
                            </div>
                          </div>

                          {linkedArtist && (
                            <div className="mt-2.5 px-2.5 py-1.5 bg-emerald-50/80 border border-emerald-200 rounded-sm flex items-center justify-between text-[11px] text-emerald-900">
                              <span className="truncate font-medium">
                                Profile: <strong>{linkedArtist.name}</strong> ({linkedArtist.status})
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setProfileStatusFilter('all');
                                  setProfileSurfaceFilter('all');
                                  setProfileSearchQuery('');
                                  setEditingArtist(linkedArtist);
                                  setActiveTab('profiles');
                                  setEditorOpen(true);
                                }}
                                className="text-[10px] uppercase tracking-wider font-bold text-emerald-800 hover:underline shrink-0 ml-2 cursor-pointer"
                              >
                                Edit Profile
                              </button>
                            </div>
                          )}

                          <div className="mt-3 flex flex-wrap gap-1">
                            <span className="text-[10px] bg-[#FAF8F2] text-[#171717] border border-[#E8E1D4] px-2 py-0.5 rounded-sm font-semibold">
                              Style: {formData.artStyle || formData.preferredStyle || app.artForms?.[0] || 'Handmade'}
                            </span>
                            {appSurfaces.length > 0 ? (
                              appSurfaces.map((surface) => (
                                <span
                                  key={surface}
                                  className="text-[10px] bg-[#FAF6EE] text-[#8C6D2B] border border-[#B99A5B]/40 px-2 py-0.5 rounded-sm font-semibold"
                                >
                                  {surface}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4] px-2 py-0.5 rounded-sm">
                                Surfaces: Not specified
                              </span>
                            )}
                          </div>

                          {formData.sizesAndRates && (
                            <div className="mt-2 text-[10px] text-[#6F6A60] font-mono bg-[#FAF8F2] p-2 rounded-sm border border-[#E8E1D4] truncate">
                              {formData.sizesAndRates.split('\n')[0]}
                            </div>
                          )}

                          <p className="text-xs text-[#6F6A60] mt-2 line-clamp-2 leading-relaxed italic">
                            "{app.about}"
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#E8E1D4] flex items-center justify-between gap-2">
                          <span className="text-[10px] text-[#6F6A60] font-mono">
                            {app.sampleImages?.length || 0} Photos Submitted
                          </span>

                          <div className="flex items-center gap-1.5">
                            {app.status === 'approved' && !linkedArtist && (
                              <button
                                type="button"
                                onClick={() => handleOpenCreateFromApplication(app)}
                                className="px-2.5 py-1.5 bg-[#171717] hover:bg-[#2A2A2A] text-[#FAF8F2] text-[10px] font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
                              >
                                Create Profile
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedApp(app)}
                              className="px-3.5 py-1.5 bg-[#FAF8F2] hover:bg-[#B99A5B] hover:text-[#171717] text-[#171717] text-xs font-semibold uppercase tracking-wider border border-[#E8E1D4] rounded-sm transition-colors cursor-pointer"
                            >
                              Review Dossier
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB: SHOP READY ARTISAN APPLICATIONS (Requirement 4) */}
        {activeTab === 'shop_applications' && (
          <ShopApplicationsSection
            applications={applications}
            artisans={shopArtisans}
            products={shopProducts}
            onStatusChange={handleUpdateAppStatus}
            onCreateArtisanProfile={(app) => {
              setPendingArtisanApp(app);
              setActiveTab('shop_artisans');
            }}
            onOpenLinkedArtisan={(artisan) => {
              setInitialEditArtisanId(artisan.id);
              setActiveTab('shop_artisans');
            }}
            showBanner={showBanner}
          />
        )}

        {/* TAB: PORTRAIT ARTIST PROFILES (Requirement 5) */}
        {activeTab === 'profiles' && (
          <div className="space-y-4">
            {filteredArtists.length === 0 ? (
              <div className="py-20 text-center bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm space-y-3 shadow-xs">
                <Users className="w-10 h-10 text-[#6F6A60]/40 mx-auto" />
                <h3 className="font-serif text-lg text-[#171717]">No Artist Profiles Found</h3>
                <p className="text-xs text-[#6F6A60] max-w-sm mx-auto">
                  {statusFilter === 'all'
                    ? 'No artists currently match your search.'
                    : `No artist profiles with status "${statusFilter}".`}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredArtists.map((artist) => (
                  <div
                    key={artist.id}
                    className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm overflow-hidden flex flex-col justify-between group hover:border-[#B99A5B]/60 transition-all shadow-xs"
                  >
                    {/* Header Image & Avatar */}
                    <div className="relative h-44 w-full bg-[#FAF8F2] overflow-hidden">
                      <img
                        src={artist.coverImage || artist.avatar}
                        alt={artist.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] via-transparent to-transparent opacity-80" />

                      {/* Status Pill & Waitlist badge */}
                      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded-sm border ${
                            artist.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : artist.status === 'draft'
                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                              : artist.status === 'unpublished'
                              ? 'bg-neutral-100 text-neutral-800 border-neutral-300'
                              : 'bg-red-100 text-red-800 border-red-300'
                          }`}
                        >
                          {artist.status}
                        </span>

                        {artist.acceptsCommissions === false ? (
                          <span className="px-2 py-0.5 text-[10px] bg-stone-100 text-stone-700 border border-stone-300 rounded-sm font-semibold">
                            Studio Only (No Commissions)
                          </span>
                        ) : (
                          artist.availableForCommissions === false && (
                            <span className="px-2 py-0.5 text-[10px] bg-amber-50 text-amber-900 border border-amber-300 rounded-sm font-semibold flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>Queue – {artist.waitlistDays || 14} Days</span>
                            </span>
                          )
                        )}

                        {artist.isFeatured && (
                          <span className="px-2 py-0.5 text-[10px] bg-[#B99A5B] text-[#171717] font-bold rounded-sm flex items-center gap-1 shadow-2xs">
                            <Star className="w-3 h-3 fill-current" />
                            <span>Spotlight</span>
                          </span>
                        )}
                      </div>

                      {/* Starting Price on Card (Requirement 5) */}
                      <div className="absolute bottom-3 right-3 bg-[#FFFFFF]/95 backdrop-blur-xs px-2.5 py-1 text-xs text-[#171717] font-semibold rounded-sm border border-[#E8E1D4] shadow-2xs">
                        Starting at ₹{Number(artist.startingPrice || 0).toLocaleString()}
                      </div>
                    </div>

                    {/* Artist Details */}
                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#B99A5B]/40 shrink-0 bg-[#FAF8F2]">
                            <img src={artist.avatar} alt={artist.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-serif text-xl text-[#171717] group-hover:text-[#B99A5B] transition-colors truncate">
                              {artist.name}
                            </h3>
                            <div className="flex items-center gap-1 text-xs text-[#6F6A60]">
                              <MapPin className="w-3 h-3 text-[#B99A5B]" />
                              <span>
                                {artist.city}, {artist.state}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1">
                          {artist.mediums?.slice(0, 3).map((m: string) => (
                            <span
                              key={m}
                              className="text-[10px] bg-[#FAF8F2] text-[#6F6A60] px-2 py-0.5 rounded-sm border border-[#E8E1D4]"
                            >
                              {m}
                            </span>
                          ))}
                          {normalizeSurfacesList(artist.artworkSurfaces).map((surface) => (
                            <span
                              key={surface}
                              className="text-[10px] bg-[#FAF6EE] text-[#8C6D2B] px-2 py-0.5 rounded-sm border border-[#B99A5B]/40 font-semibold"
                            >
                              {surface}
                            </span>
                          ))}
                        </div>

                        {/* Card slideshow photos status indicator */}
                        <div className="mt-2 text-[10px] text-[#6F6A60] flex items-center justify-between">
                          <span>
                            Card Slideshow: <strong>{artist.cardPhotos?.length || 0}</strong> photos
                          </span>
                          {artist.cardPhotos?.length >= 3 ? (
                            <span className="text-emerald-700 font-semibold">Active</span>
                          ) : (
                            <span className="text-amber-700">Needs min 3</span>
                          )}
                        </div>

                        <p className="text-xs text-[#6F6A60] mt-2 line-clamp-2 leading-relaxed">
                          {artist.bio}
                        </p>
                      </div>

                      {/* Action Controls */}
                      <div className="pt-4 border-t border-[#E8E1D4] space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingArtist(artist);
                                setEditorOpen(true);
                              }}
                              className="px-2.5 py-1 text-[11px] bg-[#FAF8F2] hover:bg-[#E8E1D4] text-[#171717] border border-[#E8E1D4] rounded-sm flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Edit className="w-3 h-3 text-[#B99A5B]" />
                              <span>Edit</span>
                            </button>

                            <button
                              onClick={() => setPreviewArtist(artist)}
                              className="px-2.5 py-1 text-[11px] bg-[#FAF8F2] hover:bg-[#E8E1D4] text-[#6F6A60] border border-[#E8E1D4] rounded-sm flex items-center gap-1 transition-colors cursor-pointer"
                              title="Preview profile"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Preview</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleToggleFeatured(artist)}
                              title={artist.isFeatured ? 'Remove spotlight' : 'Feature in spotlight'}
                              className={`p-1.5 rounded-sm border transition-colors cursor-pointer ${
                                artist.isFeatured
                                  ? 'bg-[#B99A5B] text-[#171717] border-[#B99A5B]'
                                  : 'text-neutral-400 border-[#E8E1D4] hover:text-[#B99A5B]'
                              }`}
                            >
                              <Star className="w-3.5 h-3.5 fill-current" />
                            </button>

                            {artist.status !== 'published' ? (
                              <button
                                onClick={() => handleToggleStatus(artist, 'published')}
                                className="px-2 py-1 text-[11px] bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] font-semibold rounded-sm cursor-pointer"
                              >
                                Publish
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleStatus(artist, 'unpublished')}
                                className="px-2 py-1 text-[11px] text-[#6F6A60] hover:text-red-700 border border-[#E8E1D4] rounded-sm cursor-pointer"
                              >
                                Unpublish
                              </button>
                            )}
                          </div>
                        </div>

                        {artist.status === 'published' && (
                          <Link
                            href={`/artists/${artist.slug}`}
                            target="_blank"
                            className="block text-center text-[10px] text-[#6F6A60] hover:text-[#B99A5B] hover:underline pt-1"
                          >
                            Live URL: /artists/{artist.slug} ↗
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: ARTIST STORY PAGES (Meet the Artist Management) */}
        {activeTab === 'artist_stories' && (
          <ArtistStoryPagesSection
            artists={artists}
            onArtistUpdated={(updated) => {
              setArtists((prev) =>
                prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a))
              );
              showBanner('success', `Story page for "${updated.name}" updated successfully!`);
            }}
          />
        )}

        {/* TAB: SHOP READY ARTISAN PROFILES (Requirement 6) */}
        {activeTab === 'shop_artisans' && (
          <ShopArtisansSection
            initialArtisans={shopArtisans}
            initialProducts={shopProducts}
            applications={shopApps}
            pendingApplication={pendingArtisanApp}
            onClearPendingApplication={() => setPendingArtisanApp(null)}
            initialEditArtisanId={initialEditArtisanId}
            onClearInitialEditArtisan={() => setInitialEditArtisanId(null)}
            onArtisansChange={setShopArtisans}
            onProductsChange={setShopProducts}
            showBanner={showBanner}
          />
        )}

        {/* TAB: CUSTOM PORTRAIT ORDERS */}
        {activeTab === 'custom_orders' && (
          <CustomOrdersSection
            initialOrders={customOrders}
            initialStats={customStats}
            ownerEmail={ownerEmail}
          />
        )}

        {/* TAB: PROJECT REQUESTS ("Let Us Find Your Artist") */}
        {activeTab === 'project_requests' && (
          <ProjectRequestsSection
            initialRequests={projectRequests}
            initialStats={projectStats}
            registeredArtists={artists}
            showBanner={showBanner}
          />
        )}

        {/* TAB: SHOP ORDERS */}
        {activeTab === 'shop_orders' && (
          <ShopOrdersSection
            initialOrders={shopOrders}
            initialStats={shopStats}
            ownerEmail={ownerEmail}
          />
        )}

        {/* TAB: REVIEWS MANAGEMENT */}
        {activeTab === 'reviews' && (
          <ReviewsManagerSection
            initialReviews={reviews}
            showBanner={showBanner}
          />
        )}

        {/* TAB: REPORTED ISSUES */}
        {activeTab === 'issues' && (
          <ReportedIssuesSection
            initialIssues={issues}
            ownerEmail={ownerEmail}
            onNavigateToOrder={handleNavigateToOrder}
          />
        )}

        {/* TAB: SIMILAR PIECE REQUESTS (Req 21) */}
        {activeTab === 'similar_piece_requests' && (
          <SimilarPieceRequestsSection showBanner={showBanner} />
        )}

        {/* TAB: CUSTOMER INQUIRIES / SUPPORT */}
        {activeTab === 'inquiries' && (
          <InquiriesSection initialInquiries={inquiries} showBanner={showBanner} />
        )}

        {/* TAB: CONTACT SETTINGS */}
        {activeTab === 'settings' && (
          <ContactSettingsSection
            initialSettings={contactSettings}
            diagnostics={diagnostics}
            onSettingsUpdated={(newSet) => setContactSettings(newSet)}
            onNavigateToPayments={() => setActiveTab('payments')}
            showBanner={showBanner}
          />
        )}

        {/* TAB: PAYMENT SETTINGS (Editable in Owner Portal) */}
        {activeTab === 'payments' && paymentSettings && (
          <PaymentSettingsSection
            initialSettings={paymentSettings}
            onSettingsUpdated={(newSet) => setPaymentSettings(newSet)}
            showBanner={showBanner}
          />
        )}

        {/* TAB: HOMEPAGE ELEMENTS & HERO CONTENT EDITOR */}
        {activeTab === 'homepage' && (
          <HomepageContentSection
            artists={artists}
            showBanner={showBanner}
          />
        )}
      </main>

      {/* --- MODAL 1: REVIEW PORTRAIT APPLICATION (Requirement 4) --- */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-[#171717]/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl relative text-left">
            <button
              onClick={() => setSelectedApp(null)}
              className="absolute top-6 right-6 text-[#6F6A60] hover:text-[#171717] transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile Picture and Cover Photo Visual Dossier (Requirement 4) */}
            <div className="relative rounded-sm overflow-hidden border border-[#E8E1D4] bg-[#FAF8F2]">
              <div className="h-44 w-full bg-[#171717] overflow-hidden relative">
                <img
                  src={
                    selectedApp.formData?.coverPhoto ||
                    selectedApp.formData?.coverPhotoUrl ||
                    selectedApp.sampleImages?.[1] ||
                    selectedApp.sampleImages?.[0] ||
                    'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80'
                  }
                  alt="Cover Banner"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute top-3 right-3 bg-[#171717]/80 backdrop-blur-xs px-2.5 py-1 rounded-sm text-[10px] text-[#FAF8F2] font-semibold uppercase tracking-wider border border-white/20">
                  {selectedApp.formData?.coverPhoto || selectedApp.formData?.coverPhotoUrl ? 'Submitted Cover Photo' : 'Header Artwork'}
                </div>
              </div>

              <div className="px-6 pb-4 pt-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 relative z-10">
                <div className="flex items-end gap-4">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-3 border-[#FFFFFF] shadow-xl bg-[#FFFFFF] shrink-0">
                    <img
                      src={
                        selectedApp.formData?.avatar ||
                        selectedApp.formData?.avatarUrl ||
                        selectedApp.sampleImages?.[0] ||
                        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80'
                      }
                      alt={selectedApp.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mb-1">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#B99A5B] block">
                      Portrait Artist Application
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] leading-tight">
                      {selectedApp.name}
                    </h2>
                    <span className="text-xs text-[#6F6A60]">
                      Submitted on{' '}
                      {new Date(selectedApp.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <span
                  className={`self-start sm:self-auto px-3 py-1 text-xs uppercase tracking-wider font-semibold rounded-sm border ${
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
            </div>

            {/* Detailed Submission Fields */}
            <div className="space-y-4 text-xs">
              <div className="p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4] space-y-3">
                <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
                  Applicant Contact &amp; Studio Logistics
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Email Address</span>
                    <span className="text-[#171717] font-medium break-all">{selectedApp.email}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Phone / WhatsApp</span>
                    <span className="text-[#171717] font-medium">{selectedApp.phone}</span>
                  </div>
                  {selectedApp.formData?.dob && (
                    <div>
                      <span className="text-[10px] text-[#6F6A60] uppercase block">Date of Birth</span>
                      <span className="text-[#171717] font-medium">{selectedApp.formData.dob}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">City &amp; State</span>
                    <span className="text-[#171717] font-medium">
                      {selectedApp.city || selectedApp.formData?.city}
                    </span>
                  </div>
                </div>

                {(selectedApp.formData?.streetAddress || selectedApp.formData?.pincode) && (
                  <div className="pt-2 border-t border-[#E8E1D4] grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {selectedApp.formData?.streetAddress && (
                      <div>
                        <span className="text-[10px] text-[#6F6A60] uppercase block">Street Address</span>
                        <span className="text-[#171717]">{selectedApp.formData.streetAddress}</span>
                      </div>
                    )}
                    {selectedApp.formData?.pincode && (
                      <div>
                        <span className="text-[10px] text-[#6F6A60] uppercase block">PIN Code</span>
                        <span className="text-[#171717] font-mono">{selectedApp.formData.pincode}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Preferred Style, Artwork Surfaces & Sizes & Rates (Requirement 1 & 4) */}
              <div className="p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4] space-y-3">
                <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
                  Art Style, Surfaces &amp; Rates
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Preferred Art Style</span>
                    <span className="text-[#171717] font-bold">
                      {selectedApp.formData?.artStyle || selectedApp.formData?.preferredStyle || selectedApp.artForms?.[0] || 'Handmade Art'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Artwork Surfaces</span>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {(() => {
                        const surfaces = resolveAppSurfaces(selectedApp.formData);
                        if (surfaces.length === 0) {
                          return <span className="text-[#6F6A60]">Not specified</span>;
                        }
                        return surfaces.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 bg-[#FFFFFF] border border-[#B99A5B]/50 text-[#8C6D2B] font-semibold rounded-sm text-[11px]"
                          >
                            {s}
                          </span>
                        ));
                      })()}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Turnaround Time</span>
                    <span className="text-[#171717] font-medium">
                      {selectedApp.formData?.turnaroundDays || 7} Days
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#6F6A60] uppercase block">Extra per Head</span>
                    <span className="text-[#B99A5B] font-bold">
                      ₹{Number(selectedApp.formData?.extraHeadCharge || 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                {selectedApp.formData?.sizesAndRates && (
                  <div className="pt-2 border-t border-[#E8E1D4]">
                    <span className="text-[10px] text-[#6F6A60] uppercase block font-semibold mb-1">
                      Sizes &amp; Rates (Submitted Multi-Tier Rates):
                    </span>
                    <div className="bg-[#FFFFFF] p-3 rounded-sm border border-[#E8E1D4] font-mono text-xs text-[#171717] whitespace-pre-wrap leading-relaxed">
                      {selectedApp.formData.sizesAndRates}
                    </div>
                  </div>
                )}

                {selectedApp.formData?.additionalCharges && (
                  <div className="pt-2 border-t border-[#E8E1D4]">
                    <span className="text-[10px] text-[#8C6D2B] uppercase block font-semibold mb-1">
                      Additional Charges for Extra Services / Requirements:
                    </span>
                    <div className="bg-[#FFFFFF] p-3 rounded-sm border border-[#E8E1D4] text-xs text-[#171717] whitespace-pre-wrap leading-relaxed">
                      {selectedApp.formData.additionalCharges}
                    </div>
                  </div>
                )}
              </div>

              {/* Bio Statement */}
              <div>
                <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold mb-1">
                  Artistic Journey &amp; Statement
                </h4>
                <p className="p-3 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4] text-[#171717] leading-relaxed whitespace-pre-wrap">
                  {selectedApp.about || 'No statement provided.'}
                </p>
              </div>

              {/* Social / Portfolio Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
                  <span className="text-[10px] text-[#6F6A60] uppercase tracking-wider block font-semibold">
                    Instagram Handle
                  </span>
                  <span className="text-[#171717] font-medium block mt-0.5 truncate">
                    {selectedApp.instagram || 'Not provided'}
                  </span>
                </div>

                <div className="p-3 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
                  <span className="text-[10px] text-[#6F6A60] uppercase tracking-wider block font-semibold">
                    Portfolio / Website Link
                  </span>
                  {selectedApp.portfolioLink ? (
                    <a
                      href={selectedApp.portfolioLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#B99A5B] hover:underline flex items-center gap-1 mt-0.5 truncate font-medium"
                    >
                      <span>{selectedApp.portfolioLink}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-[#6F6A60] mt-0.5 block">Not provided</span>
                  )}
                </div>
              </div>

              {/* Artwork Photos (Minimum 6 Photos Required) */}
              {selectedApp.sampleImages?.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
                      Submitted Artwork Photos ({selectedApp.sampleImages.length} Photos)
                    </h4>
                    <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Certified Watermark-Free</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {selectedApp.sampleImages.map((img: string, i: number) => (
                      <div
                        key={i}
                        className="h-36 rounded-sm overflow-hidden border border-[#E8E1D4] bg-[#FAF8F2] relative group"
                      >
                        <img
                          src={img}
                          alt={`Sample artwork ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <a
                          href={img}
                          target="_blank"
                          rel="noreferrer"
                          className="absolute inset-0 bg-[#171717]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs gap-1 font-semibold"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View Photo #{i + 1}</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Decision Controls */}
            <div className="pt-4 border-t border-[#E8E1D4] flex flex-col sm:flex-row items-center justify-between gap-3">
              {(() => {
                const linkedArtist = artists.find((a) => a.applicationId === selectedApp.id);
                return (
                  <>
                    <div className="text-xs text-[#6F6A60] flex flex-wrap items-center gap-2">
                      <span>
                        Status: <strong className="uppercase text-[#171717]">{selectedApp.status}</strong>
                      </span>
                      {linkedArtist && (
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-sm text-[11px] font-medium flex items-center gap-1">
                          <Link2 className="w-3 h-3" />
                          <span>
                            Linked to <strong>{linkedArtist.name}</strong> ({linkedArtist.status})
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                      {selectedApp.status !== 'rejected' && (
                        <button
                          onClick={() => setAppRejectModalOpen(true)}
                          disabled={actionLoading}
                          className="flex-1 sm:flex-none px-4 py-2 border border-red-300 text-red-700 hover:bg-red-50 text-xs uppercase tracking-wider rounded-sm transition-colors font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      )}

                      {selectedApp.status !== 'approved' && (
                        <button
                          onClick={() => handleApprovePortraitApp(selectedApp)}
                          disabled={actionLoading}
                          className="flex-1 sm:flex-none px-6 py-2 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Approve &amp; Setup Profile</span>
                        </button>
                      )}

                      {selectedApp.status === 'approved' && linkedArtist && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApp(null);
                            setProfileStatusFilter('all');
                            setProfileSurfaceFilter('all');
                            setProfileSearchQuery('');
                            setEditingArtist(linkedArtist);
                            setActiveTab('profiles');
                            setEditorOpen(true);
                          }}
                          className="flex-1 sm:flex-none px-6 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Link2 className="w-4 h-4" />
                          <span>Open Linked Profile</span>
                        </button>
                      )}

                      {selectedApp.status === 'approved' && !linkedArtist && (
                        <button
                          type="button"
                          onClick={() => {
                            const appCopy = selectedApp;
                            setSelectedApp(null);
                            handleOpenCreateFromApplication(appCopy);
                          }}
                          className="flex-1 sm:flex-none px-6 py-2 bg-[#171717] hover:bg-[#2A2A2A] text-[#FAF8F2] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4 text-[#B99A5B]" />
                          <span>Create Artist Profile</span>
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

      {/* --- MODAL 2: REJECT REASON --- */}
      {appRejectModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 bg-[#171717]/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-md w-full p-6 space-y-4 shadow-2xl text-left">
            <h3 className="font-serif text-xl text-[#171717]">Reject Portrait Application</h3>
            <p className="text-xs text-[#6F6A60]">
              Are you sure you want to reject the application from{' '}
              <strong className="text-[#171717]">{selectedApp.name}</strong>?
            </p>
            <textarea
              rows={3}
              placeholder="e.g. Portfolio does not meet watermark-free guidelines..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-red-500 text-xs text-[#171717] p-3 rounded-sm focus:outline-none"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setAppRejectModalOpen(false)}
                className="px-4 py-2 text-xs text-[#6F6A60] hover:text-[#171717] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectPortraitApp}
                disabled={actionLoading}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white font-semibold text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 3: ARTIST PROFILE EDITOR (Requirement 5) --- */}
      {editorOpen && (
        <ArtistProfileEditorModal
          artist={editingArtist}
          applications={portraitApps}
          existingArtists={artists}
          onClose={() => {
            setEditorOpen(false);
            setEditingArtist(null);
          }}
          onSave={handleSaveArtist}
          isLoading={actionLoading}
        />
      )}

      {/* --- MODAL 4: PROFILE PREVIEW --- */}
      {previewArtist && (
        <ArtistPreviewModal artist={previewArtist} onClose={() => setPreviewArtist(null)} />
      )}
    </div>
  );
}

// ==========================================
// SUBCOMPONENT: ARTIST PROFILE EDITOR MODAL (Requirement 5)
// ==========================================
function ArtistProfileEditorModal({
  artist,
  applications = [],
  existingArtists = [],
  onClose,
  onSave,
  isLoading,
}: {
  artist: any | null;
  applications?: any[];
  existingArtists?: any[];
  onClose: () => void;
  onSave: (data: any) => void;
  isLoading: boolean;
}) {
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(artist?.id && artist?.slug));
  const [formData, setFormData] = useState({
    id: artist?.id || '',
    name: artist?.name || '',
    slug: artist?.slug || (artist?.name ? slugifyArtistValue(artist.name) : ''),
    avatar:
      artist?.avatar ||
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    coverImage:
      artist?.coverImage ||
      'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80',
    city: artist?.city || '',
    state: artist?.state || '',
    badge: artist?.badge || 'Verified Artist',
    startingPrice: String(artist?.startingPrice ?? 2000),
    extraHeadCharge: String(
      artist?.extraHeadCharge !== undefined && artist?.extraHeadCharge !== null
        ? Number(artist.extraHeadCharge)
        : 0
    ),
    turnaroundDays: artist?.turnaroundDays || 7,
    acceptsCommissions: artist?.acceptsCommissions !== false,
    availableForCommissions: artist?.availableForCommissions !== false,
    waitlistDays: artist?.waitlistDays || 14,
    canWorkFromPhotos: artist?.canWorkFromPhotos !== false,
    isDigital: Boolean(artist?.isDigital),
    bestFor: artist?.bestFor || '',
    bio: artist?.bio || '',
    mediums: Array.isArray(artist?.mediums) ? artist.mediums.join(', ') : (artist?.mediums || 'Charcoal, Pencil'),
    styles: Array.isArray(artist?.styles) ? artist.styles.join(', ') : (artist?.styles || 'Realistic, Contemporary'),
    portraitTypes: Array.isArray(artist?.portraitTypes)
      ? artist.portraitTypes.join(', ')
      : (artist?.portraitTypes || 'Custom Portrait'),
    sizesAndRates:
      artist?.sizesAndRates ||
      'A4 (8" × 10") – ₹1,500\nA3 (12" × 16") – ₹2,500\nA2 (16" × 20") – ₹3,800',
    artworkSurfaces: normalizeSurfacesList(
      artist?.artworkSurfaces ?? artist?.surfaces,
      artist ? [] : ['Paper', 'Canvas']
    ),
    status: artist?.status || 'published',
    isFeatured: Boolean(artist?.isFeatured),
    instagram: artist?.socialLinks?.instagram || '',
    website: artist?.socialLinks?.website || '',
    cardPhotos:
      artist?.cardPhotos && artist.cardPhotos.length >= 3
        ? artist.cardPhotos
        : (artist?.portfolio || [])
            .map((p: any) => (typeof p === 'string' ? p : p.image))
            .filter(Boolean)
            .slice(0, 4),
    portfolio: artist?.portfolio || [
      {
        id: 1,
        title: 'Sample Masterwork 1',
        image: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 2,
        title: 'Sample Masterwork 2',
        image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      },
    ],
    applicationId: artist?.applicationId || '',
    isNewFromApp: Boolean(artist?.isNewFromApp),
  });

  const linkableApplications = applications.filter((app) => {
    if (app.id === formData.applicationId) return true;
    if (app.status !== 'approved' && app.status !== 'pending') return false;
    const claimedByOther = existingArtists.some(
      (a) => a.applicationId === app.id && a.id !== formData.id
    );
    return !claimedByOther;
  });

  const linkedAppDetails = formData.applicationId
    ? applications.find((a) => a.id === formData.applicationId)
    : null;

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingCardPhoto, setUploadingCardPhoto] = useState(false);
  const [newCardPhotoUrl, setNewCardPhotoUrl] = useState('');

  // Portfolio add piece state
  const [newGalleryTitle, setNewGalleryTitle] = useState('');
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [uploadingPortfolioPiece, setUploadingPortfolioPiece] = useState(false);

  // File upload helper
  const handleFileUpload = async (file: File, target: 'avatar' | 'coverImage') => {
    if (target === 'avatar') setUploadingAvatar(true);
    else setUploadingCover(true);

    try {
      const data = new FormData();
      data.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setFormData((prev) => ({ ...prev, [target]: result.url }));
    } catch (err: any) {
      alert(err.message || 'Image upload failed');
    } finally {
      if (target === 'avatar') setUploadingAvatar(false);
      else setUploadingCover(false);
    }
  };

  // Upload Card Slideshow Photo
  const handleUploadCardPhoto = async (file: File) => {
    setUploadingCardPhoto(true);
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setFormData((prev) => ({ ...prev, cardPhotos: [...prev.cardPhotos, result.url] }));
    } catch (err: any) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploadingCardPhoto(false);
    }
  };

  const handleAddCardPhotoUrl = () => {
    if (!newCardPhotoUrl.trim()) return;
    setFormData((prev) => ({ ...prev, cardPhotos: [...prev.cardPhotos, newCardPhotoUrl.trim()] }));
    setNewCardPhotoUrl('');
  };

  const handleRemoveCardPhoto = (index: number) => {
    setFormData((prev) => ({ ...prev, cardPhotos: prev.cardPhotos.filter((_, i) => i !== index) }));
  };

  // Upload and Add Portfolio Piece
  const handleUploadPortfolioFile = async (file: File) => {
    setUploadingPortfolioPiece(true);
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);

      setFormData((prev) => ({
        ...prev,
        portfolio: [
          ...prev.portfolio,
          {
            id: Date.now(),
            title: newGalleryTitle.trim() || `Portfolio Artwork ${prev.portfolio.length + 1}`,
            image: result.url,
          },
        ],
      }));
      setNewGalleryTitle('');
      setNewGalleryUrl('');
    } catch (err: any) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploadingPortfolioPiece(false);
    }
  };

  const handleAddPortfolioItem = () => {
    if (!newGalleryUrl.trim()) {
      alert('Please enter an image URL or upload an image file.');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      portfolio: [
        ...prev.portfolio,
        {
          id: Date.now(),
          title: newGalleryTitle.trim() || `Portfolio Artwork ${prev.portfolio.length + 1}`,
          image: newGalleryUrl.trim(),
        },
      ],
    }));
    setNewGalleryTitle('');
    setNewGalleryUrl('');
  };

  const handleRemovePortfolioItem = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      portfolio: prev.portfolio.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.artworkSurfaces || formData.artworkSurfaces.length === 0) {
      alert('Please select at least one Artwork Surface (Paper and/or Canvas).');
      return;
    }

    // Supplement card slideshow photos strictly from portfolio artwork photos (never auto-add cover/spotlight or profile avatar)
    let effectiveCardPhotos = [...(formData.cardPhotos || [])];
    if (effectiveCardPhotos.length < 3) {
      const candidates = formData.portfolio.map((p: any) => p.image).filter(Boolean);
      for (const img of candidates) {
        if (!effectiveCardPhotos.includes(img) && effectiveCardPhotos.length < 3) {
          effectiveCardPhotos.push(img);
        }
      }
    }

    const parsedStartingPrice = Number(formData.startingPrice);
    const computedSlug =
      slugifyArtistValue(formData.slug) || slugifyArtistValue(formData.name) || `artist-${Date.now().toString(36)}`;

    const preparedData = {
      ...formData,
      slug: computedSlug,
      cardPhotos: effectiveCardPhotos,
      mediums: formData.mediums.split(',').map((s: string) => s.trim()).filter(Boolean),
      styles: formData.styles.split(',').map((s: string) => s.trim()).filter(Boolean),
      portraitTypes: formData.portraitTypes.split(',').map((s: string) => s.trim()).filter(Boolean),
      artworkSurfaces: formData.artworkSurfaces,
      startingPrice: Number.isFinite(parsedStartingPrice) && parsedStartingPrice > 0 ? parsedStartingPrice : 2000,
      extraHeadCharge: Math.max(0, Number(formData.extraHeadCharge) || 0),
      turnaroundDays: Number(formData.turnaroundDays) || 7,
      waitlistDays: Number(formData.waitlistDays) || 14,
      applicationId: formData.applicationId || null,
      socialLinks: {
        instagram: formData.instagram,
        website: formData.website,
      },
    };

    onSave(preparedData);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#171717]/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl relative text-left">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-[#6F6A60] hover:text-[#171717] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            Portrait Artist Curation &amp; Publishing
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mt-1">
            {formData.id && !formData.isNewFromApp ? 'Edit Portrait Artist Profile' : 'Create New Portrait Artist Profile'}
          </h2>
          <p className="text-xs text-[#6F6A60] mt-1">
            Configures public directory card slideshow, starting price, artwork surfaces (Paper / Canvas), waitlist duration, and sizes &amp; rates.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          {/* Linked Application Mapping */}
          <div className="p-3 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[#6F6A60] font-semibold uppercase text-[10px] flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#B99A5B]" />
                <span>Linked Portrait Application</span>
              </label>
              {formData.applicationId && (
                <span className="px-2 py-0.5 text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-sm font-semibold">
                  Linked ({formData.applicationId})
                </span>
              )}
            </div>
            <select
              value={formData.applicationId}
              onChange={(e) => {
                const appId = e.target.value;
                const matchedApp = applications.find((a) => a.id === appId);
                const appSurfaces = matchedApp ? resolveAppSurfaces(matchedApp.formData) : [];
                setFormData((prev) => ({
                  ...prev,
                  applicationId: appId,
                  artworkSurfaces: appSurfaces.length > 0 ? appSurfaces : prev.artworkSurfaces,
                }));
              }}
              className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2 rounded-sm focus:outline-none cursor-pointer"
            >
              <option value="">-- No Application Linked (Manual Profile) --</option>
              {linkableApplications.map((app) => {
                const surfaces = resolveAppSurfaces(app.formData);
                return (
                  <option key={app.id} value={app.id}>
                    {app.name} — {app.city || 'India'} ({surfaces.length > 0 ? surfaces.join(' & ') : 'Paper/Canvas'}) [{app.status}]
                  </option>
                );
              })}
            </select>
            {linkedAppDetails && (
              <p className="text-[11px] text-[#6F6A60]">
                Applicant: <strong className="text-[#171717]">{linkedAppDetails.email}</strong> • Submitted Surfaces:{' '}
                <strong className="text-[#8C6D2B]">
                  {resolveAppSurfaces(linkedAppDetails.formData).join(', ') || 'Not specified'}
                </strong>
              </p>
            )}
          </div>

          {/* Identity & Basic Info */}
          <div className="space-y-3 p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
            <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
              1. Basic Information
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                  Artist Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      name,
                      slug: slugManuallyEdited ? prev.slug : slugifyArtistValue(name),
                    }));
                  }}
                  className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                  URL Slug (/artists/...) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setFormData({ ...formData, slug: e.target.value });
                  }}
                  className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                  City *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Delhi"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                  State *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Delhi NCR"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                  Badge Label
                </label>
                <input
                  type="text"
                  value={formData.badge}
                  onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                  className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Profile Picture & Cover Photo (Requirement 5) */}
          <div className="space-y-3 p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
            <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
              2. Profile Picture &amp; Cover Photo Banner
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Avatar */}
              <div className="space-y-2">
                <label className="block text-[#6F6A60] font-semibold uppercase text-[10px]">
                  Profile Picture (Avatar)
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full overflow-hidden border border-[#B99A5B]/40 shrink-0 bg-[#FFFFFF]">
                    <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <input
                      type="text"
                      value={formData.avatar}
                      onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                      placeholder="Paste image URL..."
                      className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2 text-xs rounded-sm focus:outline-none"
                    />
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-wider border border-[#E8E1D4] hover:border-[#B99A5B] rounded-sm cursor-pointer bg-[#FFFFFF] text-[#6F6A60] transition-colors">
                      <Upload className="w-3 h-3" />
                      <span>{uploadingAvatar ? 'Uploading...' : 'Upload File'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'avatar')}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Cover Photo */}
              <div className="space-y-2">
                <label className="block text-[#6F6A60] font-semibold uppercase text-[10px]">
                  Cover Photo Banner
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-20 rounded-sm overflow-hidden border border-[#E8E1D4] shrink-0 bg-[#FFFFFF]">
                    <img src={formData.coverImage} alt="Cover" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <input
                      type="text"
                      value={formData.coverImage}
                      onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                      placeholder="Paste image URL..."
                      className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2 text-xs rounded-sm focus:outline-none"
                    />
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-wider border border-[#E8E1D4] hover:border-[#B99A5B] rounded-sm cursor-pointer bg-[#FFFFFF] text-[#6F6A60] transition-colors">
                      <Upload className="w-3 h-3" />
                      <span>{uploadingCover ? 'Uploading...' : 'Upload Cover'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'coverImage')}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Artist Card Slideshow Photos (Requirement 5: min 3, supports 4+) */}
          <div className="space-y-3 p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
                  3. Artist Card Automatic Slideshow Photos
                </h4>
                <p className="text-[11px] text-[#6F6A60]">
                  Controls the 4-image rotating slider displayed on the artist's public card (supports 4+).
                </p>
              </div>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm border ${
                  formData.cardPhotos.length >= 4
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-amber-50 text-amber-800 border-amber-300'
                }`}
              >
                {formData.cardPhotos.length} / 4 Slider Photos
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {formData.cardPhotos.map((photoUrl: string, idx: number) => (
                <div key={idx} className="relative aspect-[3/4] rounded-sm overflow-hidden border border-[#E8E1D4] group">
                  <img src={photoUrl} alt={`Slideshow ${idx + 1}`} className="w-full h-full object-cover" />
                  <div className="absolute top-1 left-1 bg-[#171717]/80 text-white text-[9px] px-1 rounded-xs">
                    #{idx + 1}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveCardPhoto(idx)}
                    className="absolute top-1 right-1 p-1 bg-red-100 text-red-700 rounded-sm hover:bg-red-200 transition-colors"
                    title="Remove slideshow photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                placeholder="Paste slideshow image URL..."
                value={newCardPhotoUrl}
                onChange={(e) => setNewCardPhotoUrl(e.target.value)}
                className="flex-1 bg-[#FFFFFF] border border-[#E8E1D4] text-[#171717] p-2 text-xs rounded-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCardPhotoUrl}
                className="px-3 py-2 bg-[#FAF8F2] hover:bg-[#E8E1D4] text-[#171717] border border-[#E8E1D4] text-xs font-semibold rounded-sm cursor-pointer"
              >
                Add URL
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] text-xs font-bold uppercase rounded-sm cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingCardPhoto ? 'Uploading...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleUploadCardPhoto(e.target.files[0])}
                />
              </label>
            </div>
          </div>

          {/* Pricing, Commission Status & Waitlist (Requirement 5) */}
          <div className="space-y-3 p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
            <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
              4. Pricing, Starting Price Setting &amp; Commission Availability
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Starting Price Setting (Added ₹7,500 option preserving choices) */}
              <div>
                <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                  Starting Price (₹) *
                </label>
                <div className="space-y-1.5">
                  <select
                    value={
                      [1000, 1500, 1800, 2000, 2500, 3500, 5000, 7500].includes(Number(formData.startingPrice))
                        ? String(formData.startingPrice)
                        : 'custom'
                    }
                    onChange={(e) => {
                      if (e.target.value !== 'custom') {
                        setFormData({ ...formData, startingPrice: e.target.value });
                      }
                    }}
                    className="w-full bg-[#FFFFFF] border border-[#E8E1D4] text-[#171717] p-2 rounded-sm focus:outline-none cursor-pointer font-medium"
                  >
                    <option value="1000">₹1,000</option>
                    <option value="1500">₹1,500</option>
                    <option value="1800">₹1,800</option>
                    <option value="2000">₹2,000</option>
                    <option value="2500">₹2,500</option>
                    <option value="3500">₹3,500</option>
                    <option value="5000">₹5,000</option>
                    <option value="7500">₹7,500 (Premium Tier)</option>
                    <option value="custom">Custom Amount...</option>
                  </select>

                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.startingPrice}
                    onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
                    placeholder="Exact starting amount"
                    className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2 rounded-sm focus:outline-none font-mono"
                  />
                </div>
                <p className="text-[10px] text-[#6F6A60] mt-1">
                  Displayed on the artist card before customer opens the profile.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                    Typical Turnaround (Days)
                  </label>
                  <input
                    type="number"
                    value={formData.turnaroundDays}
                    onChange={(e) => setFormData({ ...formData, turnaroundDays: Number(e.target.value) })}
                    className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2 rounded-sm focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                    Extra Head Charge (₹ / Additional Person)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.extraHeadCharge}
                    onChange={(e) =>
                      setFormData({ ...formData, extraHeadCharge: e.target.value })
                    }
                    placeholder="e.g. 800 (0 for none)"
                    className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2 rounded-sm focus:outline-none font-mono"
                  />
                  <p className="text-[10px] text-[#6F6A60] mt-1">
                    Used per additional head in Request a Quote. Set 0 for no auto fee.
                  </p>
                </div>
              </div>

              {/* Optional Custom Commission Toggle & Availability */}
              <div>
                <div className="mb-2.5 p-2.5 bg-[#FAF8F5] border border-[#E8E1D4] rounded-sm">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#171717]">
                    <input
                      type="checkbox"
                      checked={formData.acceptsCommissions !== false}
                      onChange={(e) =>
                        setFormData({ ...formData, acceptsCommissions: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#B99A5B]"
                    />
                    <span>Commission Artist (Optional)</span>
                  </label>
                  <p className="text-[10px] text-[#6F6A60] mt-1">
                    Enable if this artist takes custom commissions. Uncheck for gallery/studio-only profiles.
                  </p>
                </div>

                {formData.acceptsCommissions !== false && (
                  <>
                    <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                      Commission Status *
                    </label>
                    <select
                      value={formData.availableForCommissions ? 'yes' : 'no'}
                      onChange={(e) => {
                        const isAvail = e.target.value === 'yes';
                        setFormData({
                          ...formData,
                          availableForCommissions: isAvail,
                          waitlistDays: isAvail ? 0 : formData.waitlistDays || 14,
                        });
                      }}
                      className="w-full bg-[#FFFFFF] border border-[#E8E1D4] text-[#171717] p-2 rounded-sm focus:outline-none cursor-pointer"
                    >
                      <option value="yes">Commissions Open (Available)</option>
                      <option value="no">Queue – Unavailable for X Days</option>
                    </select>

                    {!formData.availableForCommissions && (
                      <div className="mt-2 p-2 bg-amber-50 border border-amber-300 rounded-sm space-y-1">
                        <label className="block text-[10px] font-bold text-amber-900 uppercase">
                          Queue Wait Period (Days) *
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={formData.waitlistDays || 14}
                          onChange={(e) =>
                            setFormData({ ...formData, waitlistDays: Number(e.target.value) || 1 })
                          }
                          placeholder="e.g. 14"
                          className="w-full bg-[#FFFFFF] border border-amber-300 text-[#171717] p-1.5 rounded-sm font-mono text-xs focus:outline-none"
                        />
                        <span className="text-[9px] text-amber-800 block">
                          Shown publicly as Queue – {formData.waitlistDays || 14} Days until ongoing projects finish.
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Sizes & Rates Multiline Pricing (Requirement 5) */}
            <div>
              <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                Sizes &amp; Rates (Multiline Pricing Tiers)
              </label>
              <textarea
                rows={4}
                value={formData.sizesAndRates}
                onChange={(e) => setFormData({ ...formData, sizesAndRates: e.target.value })}
                placeholder={'A4 (8" × 10") – ₹1,500\nA3 (12" × 16") – ₹2,500\nA2 (16" × 20") – ₹3,800'}
                className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-3 rounded-sm focus:outline-none font-mono leading-relaxed"
              />
              <p className="text-[10px] text-[#6F6A60] mt-1">
                Displayed on the artist's public profile page exactly as entered, preserving all lines, formatting, currency, and symbols.
              </p>
            </div>

            {/* Artwork Surfaces: Paper & Canvas */}
            <div className="p-3 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="text-[#6F6A60] font-semibold uppercase text-[10px] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#B99A5B]" />
                  <span>Artwork Surfaces (Paper &amp; Canvas) *</span>
                </label>
                <span className="text-[10px] text-[#8C6D2B] font-semibold">
                  {formData.artworkSurfaces.length > 0
                    ? `Selected: ${formData.artworkSurfaces.join(', ')}`
                    : 'Select at least one surface'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {['Paper', 'Canvas'].map((surface) => {
                  const checked = formData.artworkSurfaces.includes(surface);
                  return (
                    <label
                      key={surface}
                      className={`flex items-center justify-center gap-2 p-2.5 border rounded-sm cursor-pointer transition-all text-xs font-semibold uppercase tracking-wider ${
                        checked
                          ? 'bg-[#B99A5B]/15 border-[#B99A5B] text-[#171717] shadow-2xs'
                          : 'bg-[#FAF8F2] border-[#E8E1D4] text-[#6F6A60] hover:border-[#B99A5B]/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setFormData((prev) => {
                            const exists = prev.artworkSurfaces.includes(surface);
                            const next = exists
                              ? prev.artworkSurfaces.filter((s: string) => s !== surface)
                              : [...prev.artworkSurfaces, surface];
                            return { ...prev, artworkSurfaces: next };
                          });
                        }}
                        className="accent-[#B99A5B] w-4 h-4"
                      />
                      <span>{surface}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                  Art Mediums (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Charcoal, Graphite, Watercolor"
                  value={formData.mediums}
                  onChange={(e) => setFormData({ ...formData, mediums: e.target.value })}
                  className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                  Styles (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Realistic, Contemporary, Minimal"
                  value={formData.styles}
                  onChange={(e) => setFormData({ ...formData, styles: e.target.value })}
                  className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                Specialty / Best For Tagline
              </label>
              <input
                type="text"
                placeholder="e.g. Sensitive monochrome portraiture and memorial sketches"
                value={formData.bestFor}
                onChange={(e) => setFormData({ ...formData, bestFor: e.target.value })}
                className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
              />
            </div>
          </div>

          {/* Biography */}
          <div className="space-y-3 p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
            <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
              5. Biography &amp; Studio Statement
            </h4>
            <textarea
              rows={4}
              required
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Artist credentials, style history, artistic philosophies..."
              className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-3 rounded-sm focus:outline-none leading-relaxed"
            />
          </div>

          {/* Profile Portfolio Gallery (Requirement 5: Add Piece Works) */}
          <div className="space-y-3 p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] uppercase tracking-wider text-[#B99A5B] font-semibold">
                6. Profile Portfolio Gallery ({formData.portfolio.length} pieces)
              </h4>
              <span className="text-[10px] text-[#6F6A60]">
                Add, manage, and edit individual masterwork portfolio pieces.
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {formData.portfolio.map((item: any, idx: number) => (
                <div key={idx} className="relative bg-[#FFFFFF] p-2 border border-[#E8E1D4] rounded-sm group">
                  <div className="aspect-[3/4] rounded-sm overflow-hidden bg-[#FAF8F2]">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const updated = [...formData.portfolio];
                      updated[idx].title = e.target.value;
                      setFormData({ ...formData, portfolio: updated });
                    }}
                    className="w-full text-[11px] text-[#171717] mt-1.5 p-1 bg-[#FAF8F2] border border-transparent hover:border-[#E8E1D4] focus:border-[#B99A5B] rounded-xs"
                    title="Click to edit artwork title"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePortfolioItem(idx)}
                    className="absolute top-3 right-3 p-1 bg-red-100 text-red-700 rounded-sm hover:bg-red-200 transition-colors"
                    title="Remove piece"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {/* Fixed Add Piece Section */}
            <div className="pt-2 p-3 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm space-y-2">
              <span className="text-[10px] text-[#B99A5B] uppercase font-bold block">
                + Add Portfolio Masterwork
              </span>
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="text"
                  placeholder="Artwork title (e.g. Royal Oil Portrait)..."
                  value={newGalleryTitle}
                  onChange={(e) => setNewGalleryTitle(e.target.value)}
                  className="w-full sm:w-1/3 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] p-2 text-xs rounded-sm focus:outline-none focus:border-[#B99A5B]"
                />
                <input
                  type="text"
                  placeholder="Artwork image URL..."
                  value={newGalleryUrl}
                  onChange={(e) => setNewGalleryUrl(e.target.value)}
                  className="w-full sm:flex-1 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] p-2 text-xs rounded-sm focus:outline-none focus:border-[#B99A5B]"
                />
                <button
                  type="button"
                  onClick={handleAddPortfolioItem}
                  className="w-full sm:w-auto px-4 py-2 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] text-xs font-bold rounded-sm transition-colors cursor-pointer shrink-0"
                >
                  + Add Piece
                </button>
                <label className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs border border-[#E8E1D4] hover:border-[#B99A5B] rounded-sm cursor-pointer bg-[#FAF8F2] text-[#6F6A60] shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingPortfolioPiece ? 'Uploading...' : 'Upload File'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      e.target.files?.[0] && handleUploadPortfolioFile(e.target.files[0])
                    }
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Publishing Controls */}
          <div className="space-y-3 p-4 bg-[#FAF8F2] rounded-sm border border-[#B99A5B]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
                Publishing Controls
              </span>
              <p className="text-xs text-[#6F6A60] mt-0.5">
                Only published profiles are visible to public visitors.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div>
                <label className="block text-[10px] text-[#6F6A60] uppercase tracking-wider mb-1 font-semibold">
                  Publish State
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="bg-[#FFFFFF] border border-[#E8E1D4] text-[#171717] px-3 py-2 rounded-sm focus:outline-none cursor-pointer"
                >
                  <option value="published">Published (Visible Publicly)</option>
                  <option value="draft">Draft (Private)</option>
                  <option value="unpublished">Unpublished (Hidden)</option>
                  <option value="archived">Archived (Hidden)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-4">
                <label className="flex items-center gap-2 text-xs text-[#171717] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="accent-[#B99A5B]"
                  />
                  <span>Feature in Spotlight</span>
                </label>
              </div>
            </div>
          </div>

          {/* Form Submit */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs text-[#6F6A60] hover:text-[#171717] transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3 bg-[#B99A5B] hover:bg-[#A8894A] disabled:opacity-50 text-[#171717] font-bold text-xs uppercase tracking-widest rounded-sm transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#171717] border-t-transparent rounded-full animate-spin" />
                  <span>Saving Artist Profile...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save &amp; {formData.status === 'published' ? 'Publish Profile' : 'Save State'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// SUBCOMPONENT: ARTIST PREVIEW MODAL
// ==========================================
function ArtistPreviewModal({ artist, onClose }: { artist: any; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-[#171717]/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl relative text-left">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-[#6F6A60] hover:text-[#171717] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-4">
          <div>
            <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
              Curator Live Preview
            </span>
            <h2 className="font-serif text-2xl text-[#171717]">How this profile renders</h2>
          </div>
          <span
            className={`px-3 py-1 text-xs uppercase tracking-wider font-semibold rounded-sm border ${
              artist.status === 'published'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-amber-50 text-amber-800 border-amber-300'
            }`}
          >
            {artist.status}
          </span>
        </div>

        {/* Live Profile Header Preview */}
        <div className="relative h-60 rounded-sm overflow-hidden bg-[#171717]">
          <img
            src={artist.coverImage || artist.avatar}
            alt={artist.name}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/40 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 flex items-end gap-5">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#B99A5B] shadow-2xl bg-[#171717] shrink-0">
              <img src={artist.avatar} alt={artist.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#B99A5B] font-semibold block">
                {artist.badge}
              </span>
              <h3 className="font-serif text-3xl text-[#FAF8F2] font-normal">{artist.name}</h3>
              <p className="text-xs text-[#E8E1D4]/80 mt-0.5">
                {artist.city}, {artist.state} • Starting at ₹{Number(artist.startingPrice || 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Sizes and Rates Preview */}
        {artist.sizesAndRates && (
          <div className="space-y-2 text-xs">
            <h4 className="font-serif text-base text-[#171717] font-medium">Sizes &amp; Rates</h4>
            <div className="bg-[#FAF8F2] p-3 rounded-sm border border-[#E8E1D4] font-mono text-xs text-[#171717] whitespace-pre-wrap leading-relaxed">
              {artist.sizesAndRates}
            </div>
          </div>
        )}

        {/* Bio */}
        <div className="space-y-2 text-xs">
          <h4 className="font-serif text-base text-[#171717] font-medium">Artist Biography</h4>
          <p className="text-[#6F6A60] leading-relaxed whitespace-pre-wrap">{artist.bio}</p>
        </div>

        {/* Mediums & Surfaces */}
        <div className="flex flex-wrap gap-1.5">
          {artist.mediums?.map((m: string) => (
            <span
              key={m}
              className="text-[10px] uppercase tracking-wider px-2.5 py-1 bg-[#FAF8F2] text-[#171717] border border-[#E8E1D4] rounded-sm font-medium"
            >
              {m}
            </span>
          ))}
          {normalizeSurfacesList(artist.artworkSurfaces).map((surface) => (
            <span
              key={surface}
              className="text-[10px] uppercase tracking-wider px-2.5 py-1 bg-[#FAF6EE] text-[#8C6D2B] border border-[#B99A5B]/40 rounded-sm font-semibold"
            >
              Surface: {surface}
            </span>
          ))}
        </div>

        {/* Gallery */}
        {artist.portfolio?.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-serif text-base text-[#171717] font-medium">Portfolio Masterworks</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {artist.portfolio.map((p: any, i: number) => (
                <div key={i} className="aspect-[3/4] rounded-sm overflow-hidden bg-[#FAF8F2] border border-[#E8E1D4]">
                  <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
