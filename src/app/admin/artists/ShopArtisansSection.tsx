"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import {
  Store,
  Package,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Upload,
  Check,
  Search,
  ExternalLink,
  MapPin,
  Tag,
  Eye,
  RefreshCw,
  Link2,
} from 'lucide-react';
import { emitLiveSync } from '@/lib/liveSync';

function slugifyValue(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface Props {
  initialArtisans?: any[];
  initialProducts?: any[];
  applications?: any[];
  pendingApplication?: any | null;
  onClearPendingApplication?: () => void;
  initialEditArtisanId?: string | null;
  onClearInitialEditArtisan?: () => void;
  onArtisansChange?: (artisans: any[]) => void;
  onProductsChange?: (products: any[]) => void;
  showBanner: (type: 'success' | 'error', message: string) => void;
}

export default function ShopArtisansSection({
  initialArtisans = [],
  initialProducts = [],
  applications = [],
  pendingApplication = null,
  onClearPendingApplication,
  initialEditArtisanId = null,
  onClearInitialEditArtisan,
  onArtisansChange,
  onProductsChange,
  showBanner,
}: Props) {
  const [artisans, setArtisans] = useState<any[]>(initialArtisans);
  const [products, setProducts] = useState<any[]>(initialProducts);

  React.useEffect(() => {
    setArtisans(initialArtisans);
  }, [initialArtisans]);

  React.useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);
  const [activeSubTab, setActiveSubTab] = useState<'artisans' | 'products'>('artisans');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedArtisanId, setSelectedArtisanId] = useState<string | null>(null);

  // Artisan Modal State
  const [artisanModalOpen, setArtisanModalOpen] = useState(false);
  const [editingArtisan, setEditingArtisan] = useState<any | null>(null);

  // Product Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [pendingProductDraft, setPendingProductDraft] = useState<any | null>(null);

  const [actionLoading, setActionLoading] = useState(false);

  // Shop-seller applications for linking dropdown/badges
  const shopApplications = React.useMemo(
    () =>
      applications.filter((app) => {
        const type = app.applicationType || app.application_type;
        if (type === 'shop_seller') return true;
        if (type === 'portrait_artist') return false;
        return Boolean(app.formData?.productTitle) || Boolean(app.formData?.artStyleName);
      }),
    [applications]
  );

  // Handle incoming approved application to create Artisan Profile + Product
  React.useEffect(() => {
    if (!pendingApplication) return;

    const existingLinked = artisans.find((a) => a.applicationId === pendingApplication.id);
    if (existingLinked) {
      setStatusFilter('all');
      setSearchQuery('');
      setActiveSubTab('artisans');
      setEditingArtisan(existingLinked);
      setArtisanModalOpen(true);
      setPendingProductDraft(null);
      showBanner('success', `Opened linked artisan profile for "${existingLinked.name}".`);
      onClearPendingApplication?.();
      return;
    }

    const fd = pendingApplication.formData || {};
    const cityParts = (pendingApplication.city || '').split(',');
    const city = (fd.city || cityParts[0] || '').trim();
    const state = (fd.state || cityParts[1] || '').trim();
    const photos = Array.isArray(pendingApplication.sampleImages)
      ? pendingApplication.sampleImages.filter(Boolean)
      : [];
    const artStyleName = fd.artStyleName || pendingApplication.artForms?.[0] || '';

    const artisanPrefill = {
      name: pendingApplication.name || '',
      slug: slugifyValue(pendingApplication.name || ''),
      artStyleName,
      city,
      state,
      bio: pendingApplication.about || fd.description || '',
      avatar:
        fd.avatar ||
        photos[0] ||
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
      coverImage:
        fd.coverPhoto ||
        photos[1] ||
        photos[0] ||
        'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80',
      portfolioImages: photos,
      status: 'published',
      applicationId: pendingApplication.id,
    };

    const productDraft = {
      title: fd.productTitle || `${pendingApplication.name || 'Artisan'} Original`,
      slug: slugifyValue(fd.productTitle || ''),
      artStyleName,
      price: Number(fd.price || fd.startingPrice) || 5000,
      stock: Number(fd.stock) || 1,
      acceptsMadeToOrder:
        fd.takesMadeToOrderCommissions !== undefined
          ? fd.takesMadeToOrderCommissions === 'Yes'
          : fd.acceptsMadeToOrderCommissions !== false,
      dimensions: fd.dimensions || '20" × 24"',
      medium: fd.medium || 'Handmade Original',
      dispatchDays: Number(fd.dispatchDays) || 3,
      description: pendingApplication.about || fd.description || '',
      packagingDetails:
        fd.packagingDetails ||
        fd.packagingStandard ||
        'Reinforced acid-free foam wrap with corner protectors and moisture barrier.',
      status: 'published',
      images:
        photos.length > 0
          ? photos
          : ['https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80'],
    };

    setPendingProductDraft(productDraft);
    setStatusFilter('all');
    setSearchQuery('');
    setActiveSubTab('artisans');
    setEditingArtisan(artisanPrefill);
    setArtisanModalOpen(true);
    onClearPendingApplication?.();
  }, [pendingApplication, artisans, onClearPendingApplication, showBanner]);

  // Handle direct request to open a linked artisan profile
  React.useEffect(() => {
    if (!initialEditArtisanId) return;
    const target = artisans.find((a) => a.id === initialEditArtisanId);
    if (target) {
      setStatusFilter('all');
      setSearchQuery('');
      setActiveSubTab('artisans');
      setEditingArtisan(target);
      setArtisanModalOpen(true);
    }
    onClearInitialEditArtisan?.();
  }, [initialEditArtisanId, artisans, onClearInitialEditArtisan]);

  // Filtered Artisans
  const filteredArtisans = artisans.filter((artisan) => {
    if (statusFilter !== 'all' && artisan.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (artisan.name || '').toLowerCase().includes(q);
      const matchCity = (artisan.city || '').toLowerCase().includes(q);
      const matchStyle = (artisan.artStyleName || '').toLowerCase().includes(q);
      if (!matchName && !matchCity && !matchStyle) return false;
    }
    return true;
  });

  // Filtered Products
  const filteredProducts = products.filter((prod) => {
    if (selectedArtisanId && prod.artisanId !== selectedArtisanId) return false;
    if (statusFilter !== 'all' && prod.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (prod.title || '').toLowerCase().includes(q);
      const matchStyle = (prod.artStyleName || '').toLowerCase().includes(q);
      const matchMedium = (prod.medium || '').toLowerCase().includes(q);
      if (!matchTitle && !matchStyle && !matchMedium) return false;
    }
    return true;
  });

  // Toggle Out of Stock
  const handleToggleStock = async (product: any) => {
    const newStockStatus = !product.isOutOfStock;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/shop/products/${product.id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOutOfStock: newStockStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setProducts((prev) => {
        const next = prev.map((p) => (p.id === product.id ? { ...p, isOutOfStock: newStockStatus } : p));
        onProductsChange?.(next);
        return next;
      });
      showBanner(
        'success',
        `"${product.title}" is now ${newStockStatus ? 'marked as OUT OF STOCK' : 'RESTORED AS IN STOCK'}.`
      );
      emitLiveSync(['shop']);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to update stock status');
    } finally {
      setActionLoading(false);
    }
  };

  // Save Artisan
  const handleSaveArtisan = async (formData: any) => {
    setActionLoading(true);
    try {
      const isNew = !formData.id;
      const url = isNew ? '/api/admin/shop/artisans' : `/api/admin/shop/artisans/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (isNew) {
        setArtisans((prev) => {
          const next = [data.artisan, ...prev];
          onArtisansChange?.(next);
          return next;
        });
        setStatusFilter('all');
        setSearchQuery('');
      } else {
        setArtisans((prev) => {
          const next = prev.map((a) => (a.id === data.artisan.id ? data.artisan : a));
          onArtisansChange?.(next);
          return next;
        });
        if (statusFilter !== 'all' && data.artisan.status !== statusFilter) {
          setStatusFilter('all');
        }
      }

      setArtisanModalOpen(false);
      setEditingArtisan(null);
      emitLiveSync(['shop']);

      if (isNew && pendingProductDraft) {
        const draft = pendingProductDraft;
        setPendingProductDraft(null);
        setSelectedArtisanId(data.artisan.id);
        setActiveSubTab('products');
        setEditingProduct({
          ...draft,
          artisanId: data.artisan.id,
          artisanName: data.artisan.name,
        });
        setProductModalOpen(true);
        showBanner(
          'success',
          `Artisan "${data.artisan.name}" created & linked! Review and save their ready-to-ship product.`
        );
      } else {
        setPendingProductDraft(null);
        showBanner(
          'success',
          isNew
            ? `Artisan profile "${data.artisan.name}" created successfully.`
            : `Artisan profile "${data.artisan.name}" updated successfully.`
        );
      }
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to save artisan profile');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Artisan
  const handleDeleteArtisan = async (artisanId: string, artisanName: string) => {
    if (!confirm(`Are you sure you want to delete artisan "${artisanName}" and all associated products?`)) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/shop/artisans/${artisanId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setArtisans((prev) => {
        const next = prev.filter((a) => a.id !== artisanId);
        onArtisansChange?.(next);
        return next;
      });
      setProducts((prev) => {
        const next = prev.filter((p) => p.artisanId !== artisanId);
        onProductsChange?.(next);
        return next;
      });
      emitLiveSync(['shop']);
      showBanner('success', `Artisan profile "${artisanName}" deleted.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to delete artisan');
    } finally {
      setActionLoading(false);
    }
  };

  // Save Product
  const handleSaveProduct = async (formData: any) => {
    setActionLoading(true);
    try {
      const isNew = !formData.id;
      const url = isNew ? '/api/admin/shop/products' : `/api/admin/shop/products/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (isNew) {
        setProducts((prev) => {
          const next = [data.product, ...prev];
          onProductsChange?.(next);
          return next;
        });
        setStatusFilter('all');
        setSearchQuery('');
        showBanner('success', `Product "${data.product.title}" created successfully.`);
      } else {
        setProducts((prev) => {
          const next = prev.map((p) => (p.id === data.product.id ? data.product : p));
          onProductsChange?.(next);
          return next;
        });
        if (statusFilter !== 'all' && data.product.status !== statusFilter) {
          setStatusFilter('all');
        }
        showBanner('success', `Product "${data.product.title}" updated successfully.`);
      }

      setProductModalOpen(false);
      setEditingProduct(null);
      emitLiveSync(['shop']);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to save product');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (productId: string, productTitle: string) => {
    if (!confirm(`Are you sure you want to delete product "${productTitle}"?`)) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/shop/products/${productId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== productId);
        onProductsChange?.(next);
        return next;
      });
      emitLiveSync(['shop']);
      showBanner('success', `Product "${productTitle}" deleted.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to delete product');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Overview Header & Subtabs */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-sm shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            Independent Artisan Directory &amp; Catalog
          </span>
          <h2 className="font-serif text-2xl text-[#171717] mt-0.5">Shop Ready Artisan Profiles</h2>
          <p className="text-xs text-[#6F6A60] mt-1">
            Manage artisan profiles, physical artwork listings, pricing, and live inventory status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-[#FAF8F2] p-1 border border-[#E8E1D4] rounded-sm">
            <button
              onClick={() => {
                setActiveSubTab('artisans');
                setSelectedArtisanId(null);
              }}
              className={`px-3.5 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'artisans'
                  ? 'bg-[#B99A5B] text-[#171717] shadow-xs'
                  : 'text-[#6F6A60] hover:text-[#171717]'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Artisans ({artisans.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('products')}
              className={`px-3.5 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'products'
                  ? 'bg-[#B99A5B] text-[#171717] shadow-xs'
                  : 'text-[#6F6A60] hover:text-[#171717]'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Products ({products.length})</span>
            </button>
          </div>

          {activeSubTab === 'artisans' ? (
            <button
              onClick={() => {
                setEditingArtisan(null);
                setArtisanModalOpen(true);
              }}
              className="btn-editorial-primary px-4 py-2 text-xs uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ Create Artisan Profile</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setEditingProduct(null);
                setProductModalOpen(true);
              }}
              className="btn-editorial-primary px-4 py-2 text-xs uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Ready-to-Ship Product</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-3 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wider text-[#6F6A60] font-semibold mr-1">
            Status:
          </span>
          {['all', 'published', 'draft', 'archived'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded-sm text-xs capitalize transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#B99A5B] text-[#171717] font-semibold'
                  : 'bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]'
              }`}
            >
              {status}
            </button>
          ))}

          {activeSubTab === 'products' && selectedArtisanId && (
            <button
              onClick={() => setSelectedArtisanId(null)}
              className="px-2.5 py-1 text-xs bg-amber-50 text-amber-800 border border-amber-300 rounded-sm flex items-center gap-1 hover:bg-amber-100"
            >
              <span>Filtering by Artisan</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#6F6A60] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              activeSubTab === 'artisans'
                ? 'Search artisan name, style, city...'
                : 'Search product title, style, medium...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-xs text-[#171717] placeholder-[#6F6A60]/50 pl-9 pr-3 py-2 rounded-sm focus:outline-none"
          />
        </div>
      </div>

      {/* VIEW 1: ARTISANS LIST */}
      {activeSubTab === 'artisans' && (
        <div className="space-y-4">
          {filteredArtisans.length === 0 ? (
            <div className="py-20 text-center bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm space-y-3 shadow-xs">
              <Store className="w-10 h-10 text-[#6F6A60]/40 mx-auto" />
              <h3 className="font-serif text-lg text-[#171717]">No Artisans Found</h3>
              <p className="text-xs text-[#6F6A60] max-w-sm mx-auto">
                No artisan profiles match your search filter. Create a new artisan profile or clear the filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArtisans.map((artisan) => {
                const artisanProducts = products.filter((p) => p.artisanId === artisan.id);
                const linkedApp = artisan.applicationId
                  ? shopApplications.find((a) => a.id === artisan.applicationId)
                  : null;
                return (
                  <div
                    key={artisan.id}
                    className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm overflow-hidden flex flex-col justify-between group hover:border-[#B99A5B]/70 transition-all shadow-xs"
                  >
                    {/* Cover & Avatar Header */}
                    <div className="relative h-40 w-full bg-[#FAF8F2] overflow-hidden">
                      <img
                        src={artisan.coverImage || artisan.avatar || 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80'}
                        alt={artisan.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] via-transparent to-transparent opacity-80" />

                      {/* Status Pill */}
                      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pr-3">
                        <span
                          className={`px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded-sm border ${
                            artisan.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : artisan.status === 'draft'
                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                              : 'bg-neutral-100 text-neutral-800 border-neutral-300'
                          }`}
                        >
                          {artisan.status}
                        </span>

                        {artisan.artStyleName && (
                          <span className="px-2 py-0.5 text-[10px] bg-[#FAF8F2]/90 backdrop-blur-xs text-[#171717] font-medium rounded-sm border border-[#E8E1D4]">
                            {artisan.artStyleName}
                          </span>
                        )}

                        {artisan.applicationId && (
                          <span
                            title={`Linked Application ID: ${artisan.applicationId}`}
                            className="px-2 py-0.5 text-[10px] bg-emerald-50/95 text-emerald-800 font-semibold rounded-sm border border-emerald-300 flex items-center gap-1"
                          >
                            <Link2 className="w-2.5 h-2.5" />
                            <span>App Linked</span>
                          </span>
                        )}
                      </div>

                      {/* Products Count Badge */}
                      <div className="absolute bottom-3 right-3 bg-[#FFFFFF]/95 backdrop-blur-xs px-2.5 py-1 text-xs text-[#171717] font-semibold rounded-sm border border-[#E8E1D4]">
                        {artisanProducts.length} {artisanProducts.length === 1 ? 'Product' : 'Products'}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#B99A5B]/40 shrink-0 bg-[#FAF8F2]">
                            <img
                              src={artisan.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80'}
                              alt={artisan.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-serif text-xl text-[#171717] group-hover:text-[#B99A5B] transition-colors truncate">
                              {artisan.name}
                            </h3>
                            <div className="flex items-center gap-1 text-xs text-[#6F6A60]">
                              <MapPin className="w-3 h-3 text-[#B99A5B]" />
                              <span>
                                {artisan.city}, {artisan.state || 'India'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {artisan.applicationId && (
                          <div className="mt-2.5 px-2.5 py-1 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-[11px] text-[#6F6A60] flex items-center gap-1.5 truncate">
                            <Link2 className="w-3 h-3 text-[#B99A5B] shrink-0" />
                            <span className="truncate">
                              Application: <strong className="text-[#171717]">{linkedApp?.name || artisan.applicationId}</strong>
                            </span>
                          </div>
                        )}

                        <p className="text-xs text-[#6F6A60] mt-3 line-clamp-2 leading-relaxed">
                          {artisan.bio || 'Authentic artisan crafting handmade originals for the Artiste Viva Shop.'}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="pt-4 border-t border-[#E8E1D4] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedArtisanId(artisan.id);
                              setActiveSubTab('products');
                            }}
                            className="px-2.5 py-1 text-[11px] bg-[#FAF8F2] hover:bg-[#E8E1D4] text-[#171717] border border-[#E8E1D4] rounded-sm transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <Package className="w-3 h-3 text-[#B99A5B]" />
                            <span>View Products ({artisanProducts.length})</span>
                          </button>

                          <button
                            onClick={() => {
                              setEditingArtisan(artisan);
                              setArtisanModalOpen(true);
                            }}
                            className="px-2.5 py-1 text-[11px] bg-[#FAF8F2] hover:bg-[#E8E1D4] text-[#171717] border border-[#E8E1D4] rounded-sm transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <Edit className="w-3 h-3 text-[#B99A5B]" />
                            <span>Edit</span>
                          </button>
                        </div>

                        <button
                          onClick={() => handleDeleteArtisan(artisan.id, artisan.name)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="Delete Artisan"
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
        </div>
      )}

      {/* VIEW 2: PRODUCTS CATALOG WITH OUT-OF-STOCK TOGGLES */}
      {activeSubTab === 'products' && (
        <div className="space-y-4">
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm space-y-3 shadow-xs">
              <Package className="w-10 h-10 text-[#6F6A60]/40 mx-auto" />
              <h3 className="font-serif text-lg text-[#171717]">No Products Found</h3>
              <p className="text-xs text-[#6F6A60] max-w-sm mx-auto">
                {selectedArtisanId
                  ? 'This artisan has no products listed yet. Click "+ Add Ready-to-Ship Product" to add one.'
                  : 'No products match your active search filters.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const artisan = artisans.find((a) => a.id === product.artisanId);
                const isOutOfStock = Boolean(product.isOutOfStock);

                return (
                  <div
                    key={product.id}
                    className={`bg-[#FFFFFF] border rounded-sm overflow-hidden flex flex-col justify-between transition-all shadow-xs ${
                      isOutOfStock ? 'border-amber-300 opacity-90' : 'border-[#E8E1D4] hover:border-[#B99A5B]/70'
                    }`}
                  >
                    {/* Product Image & Badges */}
                    <div className="relative aspect-[3/4] w-full bg-[#FAF8F2] overflow-hidden">
                      <img
                        src={product.images?.[0] || 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80'}
                        alt={product.title}
                        className={`w-full h-full object-cover transition-transform duration-300 ${
                          isOutOfStock ? 'grayscale-50' : 'group-hover:scale-105'
                        }`}
                      />

                      {/* Stock Status Badge */}
                      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pr-3">
                        {isOutOfStock ? (
                          <span className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider bg-red-700 text-white rounded-sm shadow-md">
                            Out of Stock
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 text-[10px] uppercase font-semibold tracking-wider bg-emerald-700 text-white rounded-sm shadow-md">
                            In Stock ({product.stock ?? 1} Available)
                          </span>
                        )}

                        <span
                          className={`px-2 py-0.5 text-[10px] uppercase font-semibold rounded-sm border ${
                            product.status === 'published'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-amber-50 text-amber-800 border-amber-300'
                          }`}
                        >
                          {product.status}
                        </span>

                        <span
                          className={`px-2 py-0.5 text-[10px] uppercase font-semibold rounded-sm border ${
                            product.acceptsMadeToOrder !== false
                              ? 'bg-[#FAF8F2]/95 text-[#8C6D2B] border-[#B99A5B]/50'
                              : 'bg-stone-100 text-stone-700 border-stone-300'
                          }`}
                        >
                          {product.acceptsMadeToOrder !== false ? 'Made-to-Order: Yes' : 'Ready Stock Only'}
                        </span>
                      </div>

                      {/* Price Badge */}
                      <div className="absolute bottom-3 right-3 bg-[#FAF8F2]/95 backdrop-blur-xs px-3 py-1 rounded-sm text-xs text-[#171717] font-bold border border-[#E8E1D4] shadow-xs">
                        ₹{Number(product.price || 0).toLocaleString()}
                      </div>
                    </div>

                    {/* Product Details */}
                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        {artisan && (
                          <span className="text-[10px] text-[#B99A5B] uppercase tracking-wider font-semibold block">
                            By {artisan.name}
                          </span>
                        )}
                        <h3 className="font-serif text-lg text-[#171717] mt-0.5 leading-snug">
                          {product.title}
                        </h3>

                        <div className="mt-2.5 flex flex-wrap gap-1 text-[10px]">
                          <span className="bg-[#FAF8F2] text-[#171717] px-2 py-0.5 rounded-sm border border-[#E8E1D4] font-medium">
                            Style: {product.artStyleName}
                          </span>
                          {product.medium && (
                            <span className="bg-[#FAF8F2] text-[#6F6A60] px-2 py-0.5 rounded-sm border border-[#E8E1D4]">
                              {product.medium}
                            </span>
                          )}
                          {product.dimensions && (
                            <span className="bg-[#FAF8F2] text-[#6F6A60] px-2 py-0.5 rounded-sm border border-[#E8E1D4]">
                              {product.dimensions}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#6F6A60] mt-2.5 line-clamp-2 leading-relaxed">
                          {product.description || 'Authentic handmade original piece.'}
                        </p>
                      </div>

                      {/* Stock Toggle & Action Controls (Requirement 6) */}
                      <div className="pt-4 border-t border-[#E8E1D4] space-y-2">
                        {/* One-click Out of Stock Toggle */}
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => handleToggleStock(product)}
                            disabled={actionLoading}
                            className={`w-full py-1.5 px-3 text-xs uppercase tracking-wider font-bold rounded-sm border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                              isOutOfStock
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-400'
                                : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                            }`}
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>{isOutOfStock ? 'Restore Available / In Stock' : 'Mark Out of Stock'}</span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingProduct(product);
                                setProductModalOpen(true);
                              }}
                              className="px-2.5 py-1 text-[11px] bg-[#FAF8F2] hover:bg-[#E8E1D4] text-[#171717] border border-[#E8E1D4] rounded-sm transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <Edit className="w-3 h-3 text-[#B99A5B]" />
                              <span>Edit Details</span>
                            </button>

                            <Link
                              href={`/shop/${product.slug}`}
                              target="_blank"
                              className="px-2 py-1 text-[11px] text-[#6F6A60] hover:text-[#B99A5B] flex items-center gap-0.5"
                            >
                              <span>View</span>
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                          </div>

                          <button
                            onClick={() => handleDeleteProduct(product.id, product.title)}
                            className="p-1 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

      {/* --- MODAL: CREATE / EDIT ARTISAN PROFILE --- */}
      {artisanModalOpen && (
        <ArtisanProfileModal
          artisan={editingArtisan}
          applications={shopApplications}
          existingArtisans={artisans}
          onClose={() => {
            setArtisanModalOpen(false);
            setEditingArtisan(null);
            setPendingProductDraft(null);
          }}
          onSave={handleSaveArtisan}
          isLoading={actionLoading}
        />
      )}

      {/* --- MODAL: CREATE / EDIT SHOP PRODUCT --- */}
      {productModalOpen && (
        <ShopProductModal
          product={editingProduct}
          artisans={artisans}
          defaultArtisanId={selectedArtisanId || artisans[0]?.id}
          onClose={() => {
            setProductModalOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
          isLoading={actionLoading}
        />
      )}
    </div>
  );
}

// ==========================================
// SUBCOMPONENT: ARTISAN PROFILE MODAL
// ==========================================
function ArtisanProfileModal({
  artisan,
  applications = [],
  existingArtisans = [],
  onClose,
  onSave,
  isLoading,
}: {
  artisan: any | null;
  applications?: any[];
  existingArtisans?: any[];
  onClose: () => void;
  onSave: (data: any) => void;
  isLoading: boolean;
}) {
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(artisan?.id && artisan?.slug));
  const [formData, setFormData] = useState({
    id: artisan?.id || '',
    name: artisan?.name || '',
    slug: artisan?.slug || (artisan?.name ? slugifyValue(artisan.name) : ''),
    artStyleName: artisan?.artStyleName || '',
    city: artisan?.city || '',
    state: artisan?.state || '',
    bio: artisan?.bio || '',
    avatar: artisan?.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    coverImage: artisan?.coverImage || 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80',
    portfolioImages: Array.isArray(artisan?.portfolioImages) ? artisan.portfolioImages : [],
    status: artisan?.status || 'published',
    applicationId: artisan?.applicationId || '',
  });

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const linkableApplications = applications.filter((app) => {
    if (app.id === formData.applicationId) return true;
    if (app.status !== 'approved') return false;
    const claimedByOther = existingArtisans.some(
      (a) => a.applicationId === app.id && a.id !== formData.id
    );
    return !claimedByOther;
  });

  const linkedAppDetails = formData.applicationId
    ? applications.find((a) => a.id === formData.applicationId)
    : null;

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Artisan / Studio Name is required');
      return;
    }
    const slug = slugifyValue(formData.slug) || slugifyValue(formData.name) || 'artisan';
    onSave({
      ...formData,
      slug,
      applicationId: formData.applicationId || null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#171717]/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl relative text-left">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-[#6F6A60] hover:text-[#171717] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            Artisan Profiles
          </span>
          <h2 className="font-serif text-2xl text-[#171717] mt-1">
            {formData.id ? 'Edit Artisan Profile' : 'Create Artisan Profile'}
          </h2>
          <p className="text-xs text-[#6F6A60] mt-1">
            Artisans created here are independent from custom portrait artists.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Linked Application Mapping */}
          <div className="p-3 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[#6F6A60] font-semibold uppercase text-[10px] flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#B99A5B]" />
                <span>Linked Artisan Application</span>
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
                setFormData((prev) => ({ ...prev, applicationId: appId }));
              }}
              className="w-full bg-[#FFFFFF] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2 rounded-sm focus:outline-none cursor-pointer"
            >
              <option value="">-- No Application Linked (Manual Profile) --</option>
              {linkableApplications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name} — {app.city || 'India'} ({app.formData?.artStyleName || 'Craft'}) [{app.status}]
                </option>
              ))}
            </select>
            {linkedAppDetails && (
              <p className="text-[11px] text-[#6F6A60]">
                Applicant: <strong className="text-[#171717]">{linkedAppDetails.email}</strong> • Listing:{' '}
                <strong className="text-[#171717]">{linkedAppDetails.formData?.productTitle || 'Artwork'}</strong>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Artisan / Studio Name *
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
                    slug: slugManuallyEdited ? prev.slug : slugifyValue(name),
                  }));
                }}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Art Style Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Pithora Folk Art, Tanjore Gold Leaf"
                value={formData.artStyleName}
                onChange={(e) => setFormData({ ...formData, artStyleName: e.target.value })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
              URL Slug (Auto-generated from Name)
            </label>
            <input
              type="text"
              placeholder="e.g. kashi-craftworks"
              value={formData.slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setFormData({ ...formData, slug: e.target.value });
              }}
              className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2 rounded-sm focus:outline-none font-mono text-[11px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Udaipur"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                State
              </label>
              <input
                type="text"
                placeholder="e.g. Rajasthan"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Publication Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] p-2.5 rounded-sm focus:outline-none cursor-pointer"
              >
                <option value="published">Published (Active)</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {/* Avatar and Cover Photo Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
            {/* Avatar */}
            <div className="space-y-2">
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px]">
                Profile Picture / Avatar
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
                    className="w-full bg-[#FFFFFF] border border-[#E8E1D4] text-xs p-1.5 rounded-sm focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase border border-[#E8E1D4] hover:border-[#B99A5B] rounded-sm cursor-pointer bg-[#FFFFFF] text-[#6F6A60]">
                    <Upload className="w-3 h-3" />
                    <span>{uploadingAvatar ? 'Uploading...' : 'Upload Picture'}</span>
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

            {/* Cover Banner */}
            <div className="space-y-2">
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px]">
                Cover Photo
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
                    className="w-full bg-[#FFFFFF] border border-[#E8E1D4] text-xs p-1.5 rounded-sm focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase border border-[#E8E1D4] hover:border-[#B99A5B] rounded-sm cursor-pointer bg-[#FFFFFF] text-[#6F6A60]">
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

          <div>
            <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
              Artisan Biography &amp; Workshop Heritage
            </label>
            <textarea
              rows={4}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Tell the artisan's artistic lineage, handcrafted techniques, and materials..."
              className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-3 rounded-sm focus:outline-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E1D4]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-[#6F6A60] hover:text-[#171717]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] font-bold text-xs uppercase tracking-wider rounded-sm shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Artisan Profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// SUBCOMPONENT: SHOP PRODUCT MODAL
// ==========================================
function ShopProductModal({
  product,
  artisans,
  defaultArtisanId,
  onClose,
  onSave,
  isLoading,
}: {
  product: any | null;
  artisans: any[];
  defaultArtisanId?: string;
  onClose: () => void;
  onSave: (data: any) => void;
  isLoading: boolean;
}) {
  const initialArtisanId = product?.artisanId || defaultArtisanId || artisans[0]?.id || '';
  const initialArtisan = artisans.find((a) => a.id === initialArtisanId);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(product?.id && product?.slug));
  const [formData, setFormData] = useState({
    id: product?.id || '',
    artisanId: initialArtisanId,
    artisanName: product?.artisanName || initialArtisan?.name || '',
    title: product?.title || '',
    slug: product?.slug || (product?.title ? slugifyValue(product.title) : ''),
    artStyleName: product?.artStyleName || initialArtisan?.artStyleName || '',
    price: product?.price || 5000,
    dimensions: product?.dimensions || '20" × 24"',
    medium: product?.medium || 'Acrylic on Canvas',
    stock: product?.stock ?? 1,
    isOutOfStock: Boolean(product?.isOutOfStock),
    acceptsMadeToOrder: product?.acceptsMadeToOrder !== false,
    dispatchDays: product?.dispatchDays || 2,
    description: product?.description || '',
    packagingDetails:
      product?.packagingDetails ||
      product?.packagingStandard ||
      'Reinforced acid-free foam wrap with corner protectors and moisture barrier.',
    status: product?.status || 'published',
    images: product?.images || [
      'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80',
    ],
  });

  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleFileUpload = async (file: File) => {
    setUploadingImage(true);
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setFormData((prev) => ({ ...prev, images: [...prev.images, result.url] }));
    } catch (err: any) {
      alert(err.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setFormData((prev) => ({ ...prev, images: [...prev.images, newImageUrl.trim()] }));
    setNewImageUrl('');
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Product title is required');
      return;
    }
    if (!formData.artisanId) {
      alert('Please select an artisan');
      return;
    }
    const selArtisan = artisans.find((a) => a.id === formData.artisanId);
    const slug = slugifyValue(formData.slug) || slugifyValue(formData.title) || 'product';
    onSave({
      ...formData,
      artisanName: formData.artisanName || selArtisan?.name || 'Artisan',
      slug,
      price: Number(formData.price) || 0,
      stock: Number(formData.stock) || 0,
      dispatchDays: Number(formData.dispatchDays) || 2,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#171717]/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl relative text-left">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-[#6F6A60] hover:text-[#171717] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            Shop Catalog Listing
          </span>
          <h2 className="font-serif text-2xl text-[#171717] mt-1">
            {formData.id ? 'Edit Ready-to-Ship Product' : 'Add New Ready-to-Ship Product'}
          </h2>
          <p className="text-xs text-[#6F6A60] mt-1">
            Product listings are published directly to the Artiste Viva Shop directory.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Artisan / Creator Studio *
              </label>
              <select
                required
                value={formData.artisanId}
                onChange={(e) => {
                  const aid = e.target.value;
                  const sel = artisans.find((a) => a.id === aid);
                  setFormData((prev) => ({
                    ...prev,
                    artisanId: aid,
                    artisanName: sel?.name || prev.artisanName,
                    artStyleName: prev.artStyleName || sel?.artStyleName || '',
                  }));
                }}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] p-2.5 rounded-sm focus:outline-none cursor-pointer"
              >
                <option value="">-- Select Artisan --</option>
                {artisans.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    title,
                    slug: slugManuallyEdited ? prev.slug : slugifyValue(title),
                  }));
                }}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
              Product URL Slug
            </label>
            <input
              type="text"
              placeholder="e.g. supari-ganesh-ji"
              value={formData.slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setFormData({ ...formData, slug: e.target.value });
              }}
              className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2 rounded-sm focus:outline-none font-mono text-[11px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Art Style Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Warli Art, Oil Still Life"
                value={formData.artStyleName}
                onChange={(e) => setFormData({ ...formData, artStyleName: e.target.value })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Price (₹) *
              </label>
              <input
                type="number"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Available Stock
              </label>
              <input
                type="number"
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Medium
              </label>
              <input
                type="text"
                placeholder="e.g. Acrylic on Canvas"
                value={formData.medium}
                onChange={(e) => setFormData({ ...formData, medium: e.target.value })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Dimensions
              </label>
              <input
                type="text"
                placeholder='e.g. 18" × 24"'
                value={formData.dimensions}
                onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
                Dispatch Time (Days)
              </label>
              <input
                type="number"
                value={formData.dispatchDays}
                onChange={(e) => setFormData({ ...formData, dispatchDays: Number(e.target.value) })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Out of Stock Checkbox, Made-to-Order Commissions & Status */}
          <div className="p-3 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#171717]">
                <input
                  type="checkbox"
                  checked={formData.isOutOfStock}
                  onChange={(e) => setFormData({ ...formData, isOutOfStock: e.target.checked })}
                  className="accent-red-600 w-4 h-4"
                />
                <span className={formData.isOutOfStock ? 'text-red-700 font-bold' : ''}>
                  Mark as Out of Stock
                </span>
              </label>

              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase text-[#6F6A60] font-semibold">Publish:</span>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="bg-[#FFFFFF] border border-[#E8E1D4] text-[#171717] px-2 py-1 rounded-sm text-xs"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#171717] pt-2 border-t border-[#E8E1D4]">
              <input
                type="checkbox"
                checked={formData.acceptsMadeToOrder}
                onChange={(e) => setFormData({ ...formData, acceptsMadeToOrder: e.target.checked })}
                className="accent-[#B99A5B] w-4 h-4"
              />
              <span>
                Takes Made-to-Order Commissions (show &ldquo;Commission This Piece&rdquo; button on product page)
              </span>
            </label>
          </div>

          <div>
            <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-[#6F6A60] font-semibold uppercase text-[10px] mb-1">
              Packaging &amp; Dispatch Protection Details
            </label>
            <input
              type="text"
              value={formData.packagingDetails}
              onChange={(e) => setFormData({ ...formData, packagingDetails: e.target.value })}
              placeholder="e.g. Reinforced acid-free foam wrap with corner protectors..."
              className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] text-[#171717] p-2.5 rounded-sm focus:outline-none"
            />
          </div>

          {/* Product Photos */}
          <div className="space-y-2 p-3 bg-[#FAF8F2] rounded-sm border border-[#E8E1D4]">
            <span className="text-[10px] uppercase font-semibold text-[#B99A5B] block">
              Product Photos ({formData.images.length})
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {formData.images.map((img: string, idx: number) => (
                <div key={idx} className="relative aspect-[3/4] rounded-sm overflow-hidden border border-[#E8E1D4] group">
                  <img src={img} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1 right-1 p-1 bg-red-100 text-red-700 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                placeholder="Paste image URL..."
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="flex-1 bg-[#FFFFFF] border border-[#E8E1D4] text-xs p-1.5 rounded-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-[#E8E1D4] border border-[#E8E1D4] text-[#171717] text-xs font-semibold rounded-sm cursor-pointer"
              >
                Add URL
              </button>

              <label className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] font-semibold rounded-sm cursor-pointer">
                <Upload className="w-3 h-3" />
                <span>{uploadingImage ? 'Uploading...' : 'Upload File'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E1D4]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-[#6F6A60] hover:text-[#171717]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] font-bold text-xs uppercase tracking-wider rounded-sm shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Product</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
