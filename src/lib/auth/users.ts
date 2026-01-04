import { promises as fs } from 'fs';
import path from 'path';
import { hashPassword } from './password';

export interface User {
  username: string;
  passwordHash: string;
}

// Path to credentials file
const CREDENTIALS_FILE = path.join(process.cwd(), 'data', 'credentials.json');

/**
 * Read credentials from JSON file
 * Returns empty object if file doesn't exist
 *
 * @returns Promise resolving to credentials object
 */
async function readCredentials(): Promise<Record<string, User>> {
  try {
    const data = await fs.readFile(CREDENTIALS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // File doesn't exist or is invalid - return empty object
    return {};
  }
}

/**
 * Write credentials to JSON file
 *
 * @param credentials - Credentials object to write
 * @returns Promise resolving when file is written
 */
async function writeCredentials(credentials: Record<string, User>): Promise<void> {
  const data = JSON.stringify(credentials, null, 2);
  await fs.writeFile(CREDENTIALS_FILE, data, 'utf-8');
}

/**
 * Get a user by username
 *
 * @param username - Username to retrieve
 * @returns Promise resolving to User object or null if not found
 */
export async function getUser(username: string): Promise<User | null> {
  const credentials = await readCredentials();
  return credentials[username] || null;
}

/**
 * Create a new user
 * Hashes the password and stores in credentials.json
 *
 * @param username - Username for the new user
 * @param password - Plain text password (will be hashed)
 * @returns Promise resolving when user is created
 */
export async function createUser(username: string, password: string): Promise<void> {
  const credentials = await readCredentials();
  const passwordHash = await hashPassword(password);

  credentials[username] = {
    username,
    passwordHash
  };

  await writeCredentials(credentials);
}

/**
 * Check if any users exist in the system
 * Used to determine if initial setup is needed
 *
 * @returns Promise resolving to true if users exist, false otherwise
 */
export async function hasUsers(): Promise<boolean> {
  const credentials = await readCredentials();
  return Object.keys(credentials).length > 0;
}
