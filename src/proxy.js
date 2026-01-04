import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSessionFromCookies } from './lib/auth/validate';

/**
 * Next.js 16 Proxy Middleware for Route Protection
 *
 * Protects all routes except:
 * - /api/* (API routes handle auth independently)
 * - /login (public auth page)
 * - /_next/static (static assets)
 * - /_next/image (image optimization)
 * - /favicon.ico
 */

// Force Node.js runtime to share session Map with API routes
export const runtime = 'nodejs';

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - login (login page)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|login).*)',
  ],
};

export default async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Get cookies (Next.js 16 async API)
  const cookieStore = await cookies();

  // Validate session
  const session = await getSessionFromCookies(cookieStore);

  // If no valid session, redirect to login
  if (!session) {
    const loginUrl = new URL('/login', request.url);
    // Preserve original URL for post-login redirect
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If authenticated user tries to access /login, redirect to dashboard
  if (pathname === '/login' && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Allow request to proceed
  return NextResponse.next();
}
