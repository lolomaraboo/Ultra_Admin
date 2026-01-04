import { randomBytes } from 'crypto';

export interface Session {
  id: string;
  userId: string;
  createdAt: Date;
  expiresAt: Date;
}

// In-memory session storage using globalThis to survive Hot Module Replacement
// For single-user localhost environment, this is sufficient
// Sessions are lost on server restart, which is acceptable for this use case
const sessions = (globalThis as any).__sessions || ((globalThis as any).__sessions = new Map<string, Session>());

// Session expiry duration (7 days)
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

// Auto-cleanup expired sessions every hour
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

/**
 * Start the session cleanup interval
 * Removes expired sessions from memory every hour
 */
function startCleanupInterval() {
  setInterval(() => {
    const now = new Date();
    for (const [sessionId, session] of sessions.entries()) {
      if (session.expiresAt < now) {
        sessions.delete(sessionId);
      }
    }
  }, CLEANUP_INTERVAL_MS);
}

// Start cleanup on module initialization
startCleanupInterval();

/**
 * Generate a cryptographically secure random session ID
 * Uses Node.js crypto module (32 bytes = 256 bits of entropy)
 *
 * @returns Hex-encoded session ID string
 */
function generateSessionId(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Create a new session for a user
 *
 * @param userId - Username or user identifier
 * @returns Promise resolving to the session ID
 */
export async function createSession(userId: string): Promise<string> {
  const sessionId = generateSessionId();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS);

  const session: Session = {
    id: sessionId,
    userId,
    createdAt: now,
    expiresAt
  };

  sessions.set(sessionId, session);
  return sessionId;
}

/**
 * Retrieve a session by ID
 * Returns null if session doesn't exist or has expired
 *
 * @param sessionId - Session ID to retrieve
 * @returns Promise resolving to Session object or null
 */
export async function getSession(sessionId: string): Promise<Session | null> {
  const session = sessions.get(sessionId);

  if (!session) {
    return null;
  }

  // Check if session has expired
  if (session.expiresAt < new Date()) {
    sessions.delete(sessionId);
    return null;
  }

  return session;
}

/**
 * Delete a session (logout)
 *
 * @param sessionId - Session ID to delete
 * @returns Promise resolving when session is deleted
 */
export async function deleteSession(sessionId: string): Promise<void> {
  sessions.delete(sessionId);
}

/**
 * Get session count (for monitoring/debugging)
 *
 * @returns Number of active sessions in memory
 */
export function getSessionCount(): number {
  return sessions.size;
}
