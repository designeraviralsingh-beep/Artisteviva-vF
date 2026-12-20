import { redirect } from 'next/navigation';
import { getOwnerSession } from '@/lib/auth';
import {
  getAllArtists,
  getApplications,
  getAllInquiries,
  getContactSettings,
  getPaymentSettings,
  getCustomPortraitOrders,
  getCustomPortraitStats,
  getShopOrders,
  getShopStats,
  getOrderIssues,
  getAllShopArtisans,
  getAllShopProducts,
  getAllReviews,
  getAllProjectRequests,
  getProjectRequestStats,
} from '@/lib/db';
import { getNotificationDiagnostics } from '@/lib/notifications';
import AdminArtistsManager from './AdminArtistsManager';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminArtistsPage() {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    redirect('/admin/login');
  }

  const initialArtists = getAllArtists();
  const initialApplications = getApplications();
  const initialInquiries = getAllInquiries();
  const initialSettings = getContactSettings();
  const initialPaymentSettings = getPaymentSettings();
  const initialDiagnostics = getNotificationDiagnostics();

  // New Changes 3: Custom Portraits, Shop Orders, and Reported Issues
  const initialCustomOrders = getCustomPortraitOrders({ status: 'all' });
  const initialCustomStats = getCustomPortraitStats();
  const initialShopOrders = getShopOrders({ status: 'all' });
  const initialShopStats = getShopStats();
  const initialIssues = getOrderIssues({ status: 'all' });
  const initialShopArtisans = getAllShopArtisans();
  const initialShopProducts = getAllShopProducts();
  const initialReviews = getAllReviews();
  const initialProjectRequests = getAllProjectRequests();
  const initialProjectStats = getProjectRequestStats();

  return (
    <AdminArtistsManager
      ownerEmail={session.email || 'owner@artisteviva.com'}
      initialArtists={initialArtists}
      initialApplications={initialApplications}
      initialInquiries={initialInquiries}
      initialSettings={initialSettings}
      initialPaymentSettings={initialPaymentSettings}
      initialDiagnostics={initialDiagnostics}
      initialCustomOrders={initialCustomOrders}
      initialCustomStats={initialCustomStats}
      initialShopOrders={initialShopOrders}
      initialShopStats={initialShopStats}
      initialIssues={initialIssues}
      initialShopArtisans={initialShopArtisans}
      initialShopProducts={initialShopProducts}
      initialReviews={initialReviews}
      initialProjectRequests={initialProjectRequests}
      initialProjectStats={initialProjectStats}
    />
  );
}
