import { redirect } from 'next/navigation';
import { getOwnerSession } from '@/lib/auth';

export default async function AdminRootPage() {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    redirect('/admin/login');
  }
  redirect('/admin/artists');
}
