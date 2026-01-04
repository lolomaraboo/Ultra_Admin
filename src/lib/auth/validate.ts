import { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies';
import { getSession } from './session';
import type { Session } from './session';

/**
 * Get and validate session from HTTP cookies
 * @param cookies ReadonlyRequestCookies from Next.js
 * @returns Session object if valid, null if invalid/missing/expired
 */
export async function getSessionFromCookies(
  cookies: ReadonlyRequestCookies
): Promise<Session | null> {
  // Read session ID from cookie
  const sessionId = cookies.get('sessionId')?.value;

  if (!sessionId) {
    return null;
  }

  // Validate session (checks expiry and existence)
  const session = await getSession(sessionId);

  if (!session) {
    return null;
  }

  // Check if session is expired
  if (session.expiresAt < new Date()) {
    return null;
  }

  return session;
}
