import { test, expect } from '@playwright/test';

test.describe('Dashboard Demo - Visual Walkthrough', () => {
  test('Complete dashboard tour with authentication', async ({ page }) => {
    // Increase timeout for demo
    test.setTimeout(120000);

    console.log('🌐 Opening login page...');
    await page.goto('/login');

    // Take screenshot of login page
    await page.screenshot({ path: 'screenshots/01-login-page.png', fullPage: true });
    console.log('📸 Screenshot: Login page');

    // Wait to see the login page
    await page.waitForTimeout(2000);

    // Check if we need to create admin account
    console.log('🔑 Attempting to create admin account...');
    const setupResponse = await page.evaluate(async () => {
      try {
        const response = await fetch('/api/auth/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'admin', password: 'admin123' }),
        });
        return { status: response.status, ok: response.ok };
      } catch (error) {
        return { status: 0, ok: false };
      }
    });

    console.log(`   Setup response: ${setupResponse.status} ${setupResponse.ok ? 'OK' : 'Failed'}`);

    // Fill in login form
    console.log('📝 Filling login form...');
    await page.fill('input[type="text"]', 'admin');
    await page.waitForTimeout(500);

    await page.fill('input[type="password"]', 'admin123');
    await page.waitForTimeout(500);

    // Take screenshot before submitting
    await page.screenshot({ path: 'screenshots/02-login-filled.png', fullPage: true });
    console.log('📸 Screenshot: Login form filled');

    // Submit login
    console.log('🚀 Submitting login...');
    await page.click('button[type="submit"]');

    // Wait for navigation
    await page.waitForTimeout(3000);

    const currentUrl = page.url();
    console.log(`   Current URL: ${currentUrl}`);

    if (currentUrl.includes('/dashboard')) {
      console.log('✅ Successfully logged in! Now on dashboard.');

      // Take screenshot of dashboard
      await page.screenshot({ path: 'screenshots/03-dashboard-overview.png', fullPage: true });
      console.log('📸 Screenshot: Dashboard overview');

      // Wait to observe dashboard
      await page.waitForTimeout(5000);

      // Check for container cards
      const containers = await page.locator('[class*="container"]').count();
      console.log(`   Found ${containers} container elements on page`);

      // Scroll to see all content
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(2000);

      // Take screenshot after scroll
      await page.screenshot({ path: 'screenshots/04-dashboard-scrolled.png', fullPage: true });
      console.log('📸 Screenshot: Dashboard scrolled');

      // Try to navigate to a service detail page
      console.log('🔍 Looking for service detail links...');
      const serviceLinks = await page.locator('a[href*="/dashboard/service/"]').count();
      console.log(`   Found ${serviceLinks} service links`);

      if (serviceLinks > 0) {
        console.log('🎯 Clicking first service link...');
        await page.click('a[href*="/dashboard/service/"]');
        await page.waitForTimeout(3000);

        // Take screenshot of service detail
        await page.screenshot({ path: 'screenshots/05-service-detail.png', fullPage: true });
        console.log('📸 Screenshot: Service detail page');

        // Wait to observe service details
        await page.waitForTimeout(5000);
      }

      // Keep browser open for observation
      console.log('👀 Browser will stay open for 30 seconds for observation...');
      await page.waitForTimeout(30000);

    } else {
      console.log('⚠️  Still on login page - checking for errors...');

      // Check for error messages
      const errorVisible = await page.locator('text=Invalid credentials').isVisible().catch(() => false);
      if (errorVisible) {
        console.log('❌ Invalid credentials error shown');
      }

      const validationError = await page.locator('text=Username and password are required').isVisible().catch(() => false);
      if (validationError) {
        console.log('❌ Validation error shown');
      }

      // Take screenshot of error state
      await page.screenshot({ path: 'screenshots/06-login-error.png', fullPage: true });
      console.log('📸 Screenshot: Login error state');

      // Keep browser open to see the state
      console.log('👀 Browser will stay open for 20 seconds...');
      await page.waitForTimeout(20000);
    }

    console.log('✨ Dashboard demo complete!');
  });
});
