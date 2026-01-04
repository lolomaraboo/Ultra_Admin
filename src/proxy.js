import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSessionFromCookies } from './lib/auth/validate';
import { hasUsers } from './lib/auth/users';

/**
 * Next.js 16 Proxy Middleware for Route Protection
 *
 * Protects all routes except:
 * - /api/* (API routes handle auth independently)
 * - /login (public auth page)
 * - /setup (initial setup page)
 * - /_next/static (static assets)
 * - /_next/image (image optimization)
 * - /favicon.ico
 */

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - login (login page - handled by middleware logic)
     * Note: /setup IS matched so middleware can enforce setup state routing
     */
    '/((?!api|_next/static|_next/image|favicon.ico|login).*)',
  ],
};

export default async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Check if initial setup is needed (before any other checks)
  const usersExist = await hasUsers();

  // If no users exist and not already on setup page → redirect to setup
  if (!usersExist && pathname !== '/setup') {
    return NextResponse.redirect(new URL('/setup', request.url));
  }

  // If users exist and trying to access setup → redirect to dashboard (403 equivalent)
  if (usersExist && pathname === '/setup') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If on setup page and no users exist → allow through (bypass session check)
  if (!usersExist && pathname === '/setup') {
    return NextResponse.next();
  }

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
