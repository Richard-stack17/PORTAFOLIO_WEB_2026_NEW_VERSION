export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return Boolean(
    url &&
      anonKey &&
      url.startsWith('http') &&
      !url.includes('YOUR_PROJECT_REF') &&
      !anonKey.includes('YOUR_SUPABASE')
  );
}

export function getAdminEmail(): string {
  return (
    process.env.ADMIN_EMAIL ||
    process.env.NEXT_PUBLIC_ADMIN_EMAIL ||
    'richardalfaromanzano@gmail.com'
  ).toLowerCase();
}
