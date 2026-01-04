import * as argon2 from 'argon2';

/**
 * Hash a password using Argon2id
 * Configuration follows OWASP recommendations for password storage
 *
 * @param password - Plain text password to hash
 * @returns Promise resolving to hashed password string
 */
export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,  // 64 MB
    timeCost: 3,        // 3 iterations
    parallelism: 4      // 4 threads
  });
}

/**
 * Verify a password against a hash
 *
 * @param password - Plain text password to verify
 * @param hash - Argon2 hash to compare against
 * @returns Promise resolving to true if password matches, false otherwise
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch (error) {
    // Invalid hash format or verification error
    return false;
  }
}
