import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getSupabaseEnv, isSupabaseConfigured } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

/**
 * Endpoint liviano invocado por Vercel Cron cada 3 días (`vercel.json`)
 * para evitar que el proyecto gratuito de Supabase entre en pausa por inactividad.
 */
export async function GET() {
  const timestamp = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: true,
        source: 'fallback',
        message: 'Supabase no está configurado; usando datos de respaldo estáticos.',
        timestamp,
      },
      { status: 200 }
    );
  }

  const { url, anonKey } = getSupabaseEnv();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { error } = await supabase
      .from('projects')
      .select('id')
      .limit(1)
      .abortSignal(controller.signal);

    clearTimeout(timer);

    if (error) {
      return NextResponse.json(
        { ok: false, source: 'supabase', error: error.message, timestamp },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { ok: true, source: 'supabase', timestamp },
      { status: 200 }
    );
  } catch (err) {
    clearTimeout(timer);
    return NextResponse.json(
      {
        ok: false,
        source: 'supabase',
        error: err instanceof Error ? err.message : 'Timeout al consultar Supabase',
        timestamp,
      },
      { status: 503 }
    );
  }
}
