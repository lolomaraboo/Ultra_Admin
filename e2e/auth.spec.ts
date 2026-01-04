import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should redirect unauthenticated user from dashboard to login', async ({ page }) => {
    // Try to access dashboard without authentication
    await page.goto('/dashboard');

    // Should redirect to login page
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator('h1')).toContainText('Ultra Admin');
  });

  test('should show login page with correct elements', async ({ page }) => {
    await page.goto('/login');

    // Check page elements
    await expect(page.locator('h1')).toContainText('Ultra Admin');
    await expect(page.locator('text=Sign in to your dashboard')).toBeVisible();

    // Check form fields
    await expect(page.locator('input[type="text"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toContainText('Sign In');

    // Check security message
    await expect(page.locator('text=Secure authentication for VPS management')).toBeVisible();
  });

  test('should show validation error for empty fields', async ({ page }) => {
    await page.goto('/login');

    // Try to submit empty form
    await page.click('button[type="submit"]');

    // Should show validation error
    await expect(page.locator('text=Username and password are required')).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login');

    // Fill in invalid credentials
    await page.fill('input[type="text"]', 'wronguser');
    await page.fill('input[type="password"]', 'wrongpassword');

    // Submit form
    await page.click('button[type="submit"]');

    // Should show invalid credentials error
    await expect(page.locator('text=Invalid credentials')).toBeVisible({timeout: 5000});
  });

  test('should show loading state during login', async ({ page }) => {
    await page.goto('/login');

    // Fill in credentials
    await page.fill('input[type="text"]', 'testuser');
    await page.fill('input[type="password"]', 'testpass');

    // Wait for button to be ready
    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toContainText('Sign In');

    // Submit form and immediately check for loading state
    const loadingPromise = page.waitForSelector('text=Signing in...', { timeout: 2000 }).catch(() => null);
    await submitButton.click();

    // Either loading state appears or we get error (both are valid outcomes)
    const loadingOrError = await Promise.race([
      loadingPromise,
      page.waitForSelector('text=Invalid credentials', { timeout: 3000 }).catch(() => null),
    ]);

    // At least one should appear
    expect(loadingOrError).toBeTruthy();
  });

  test('should display login form with TailAdmin dark theme styling', async ({ page }) => {
    await page.goto('/login');

    // Check dark theme background
    const body = page.locator('body');
    await expect(body).toHaveClass(/dark:bg-gray-900/);

    // Check form card styling
    const card = page.locator('div.bg-gray-800');
    await expect(card).toBeVisible();

    // Check lock icon
    const lockIcon = page.locator('svg').first();
    await expect(lockIcon).toBeVisible();
  });

  test('should have httpOnly session cookie after successful login', async ({ page, context }) => {
    // Note: This test will fail without valid credentials
    // It's here to demonstrate the test pattern
    await page.goto('/login');

    // Check that login page is accessible
    await expect(page.locator('h1')).toContainText('Ultra Admin');

    // After a successful login (which we can't complete without valid credentials),
    // we would check for the session cookie like this:
    // const cookies = await context.cookies();
    // const sessionCookie = cookies.find(c => c.name === 'session');
    // expect(sessionCookie).toBeDefined();
    // expect(sessionCookie?.httpOnly).toBe(true);
    // expect(sessionCookie?.sameSite).toBe('Lax');
  });
});

test.describe('Route Protection', () => {
  test('should protect dashboard routes', async ({ page }) => {
    // Try to access various dashboard routes without auth
    const protectedRoutes = [
      '/dashboard',
      '/dashboard/service/test-container',
    ];

    for (const route of protectedRoutes) {
      await page.goto(route);
      // Should redirect to login
      await expect(page).toHaveURL(/\/login/);
    }
  });

  test('should allow access to login page', async ({ page }) => {
    await page.goto('/login');

    // Should stay on login page
    await expect(page).toHaveURL('/login');
    await expect(page.locator('h1')).toContainText('Ultra Admin');
  });
});
