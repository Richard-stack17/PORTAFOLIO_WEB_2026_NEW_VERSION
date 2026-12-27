import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getAdminEmail } from '@/lib/supabase/config';
import type { Project } from '@/types/portfolio';
import AdminDashboard from './AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect('/admin/login?reason=unconfigured');
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email || user.email.toLowerCase() !== getAdminEmail()) {
    redirect('/admin/login');
  }

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  return (
    <AdminDashboard
      initialProjects={(data ?? []) as Project[]}
      adminEmail={user.email}
      initialError={error?.message ?? null}
    />
  );
}
