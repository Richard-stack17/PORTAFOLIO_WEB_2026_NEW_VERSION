import createMiddleware from 'next-intl/middleware';
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { locales, defaultLocale } from './i18n';
import { getAdminEmail, getSupabaseEnv, isSupabaseConfigured } from './lib/supabase/config';

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
});

function withNoIndex(response: NextResponse): NextResponse {
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Never run i18n redirects on API routes
  if (pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // Private Admin CMS routes (outside next-intl locale prefix)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const isLoginRoute = pathname === '/admin/login' || pathname.startsWith('/admin/login/');
    const response = NextResponse.next({ request });

    if (!isSupabaseConfigured()) {
      // Allow reaching /admin/login to display setup instructions; block /admin
      if (!isLoginRoute) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = '/admin/login';
        loginUrl.searchParams.set('reason', 'unconfigured');
        return withNoIndex(NextResponse.redirect(loginUrl));
      }
      return withNoIndex(response);
    }

    const { url, anonKey } = getSupabaseEnv();
    const adminEmail = getAdminEmail();

    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isAdmin = Boolean(user?.email && user.email.toLowerCase() === adminEmail);

    if (!isAdmin && !isLoginRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      if (user) {
        loginUrl.searchParams.set('reason', 'forbidden');
      }
      return withNoIndex(NextResponse.redirect(loginUrl));
    }

    if (isAdmin && isLoginRoute) {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = '/admin';
      adminUrl.search = '';
      return withNoIndex(NextResponse.redirect(adminUrl));
    }

    return withNoIndex(response);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/', '/admin', '/admin/:path*', '/(es|en)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)'],
};
