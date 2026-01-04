import { Page } from '@playwright/test';

/**
 * Helper to perform login for E2E tests
 * Uses the actual login flow with credentials
 */
export async function loginForTesting(page: Page, username: string = 'admin', password: string = 'admin') {
  // Navigate to login page
  await page.goto('/login');

  // Fill in credentials
  await page.fill('input[type="text"]', username);
  await page.fill('input[type="password"]', password);

  // Submit form
  await page.click('button[type="submit"]');

  // Wait for redirect or error
  await page.waitForLoadState('networkidle');
}

/**
 * Check if currently logged in by attempting to access dashboard
 */
export async function isLoggedIn(page: Page): Promise<boolean> {
  await page.goto('/dashboard');
  const url = page.url();
  return !url.includes('/login');
}

/**
 * Setup test account via API if needed
 */
export async function ensureTestAccount(baseURL: string = 'http://localhost:3000'): Promise<boolean> {
  try {
    const response = await fetch(`${baseURL}/api/auth/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin' }),
    });

    // 201 = created, 400 = already exists (both OK)
    return response.status === 201 || response.status === 400;
  } catch (error) {
    return false;
  }
}
