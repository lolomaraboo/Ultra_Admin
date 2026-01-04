import { test, expect } from '@playwright/test';

test.describe('Dashboard Live Demo', () => {
  test('Show dashboard with real login', async ({ page }) => {
    test.setTimeout(180000);

    console.log('🌐 Step 1: Opening login page...');
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    console.log('📸 Taking screenshot of login page...');
    await page.screenshot({ path: 'screenshots/login-initial.png', fullPage: true });

    console.log('📝 Step 2: Filling in credentials...');
    const usernameInput = page.locator('input[type="text"]');
    const passwordInput = page.locator('input[type="password"]');
    const submitButton = page.locator('button[type="submit"]');

    await usernameInput.fill('admin');
    await page.waitForTimeout(1000);

    await passwordInput.fill('admin123');
    await page.waitForTimeout(1000);

    console.log('📸 Form filled, taking screenshot...');
    await page.screenshot({ path: 'screenshots/login-filled.png', fullPage: true });

    console.log('🚀 Step 3: Clicking login button...');
    await submitButton.click();

    // Wait for either redirect or error
    await page.waitForTimeout(3000);

    console.log(`   Current URL: ${page.url()}`);

    // Check if we're on dashboard
    if (page.url().includes('/dashboard') && !page.url().includes('/login')) {
      console.log('✅ SUCCESS! On dashboard page');

      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/dashboard-loaded.png', fullPage: true });

      console.log('👀 Waiting 45 seconds for you to explore the dashboard...');
      console.log('   You can see:');
      console.log('   - Container list');
      console.log('   - Real-time metrics');
      console.log('   - Charts');
      console.log('   - Control buttons');

      await page.waitForTimeout(45000);

    } else {
      console.log('⚠️  Not redirected to dashboard');

      // Check for error messages
      const hasError = await page.locator('text=/Invalid credentials|required/i').isVisible().catch(() => false);
      if (hasError) {
        const errorText = await page.locator('[class*="red"], [class*="error"]').textContent();
        console.log(`   Error message: ${errorText}`);
      }

      await page.screenshot({ path: 'screenshots/login-failed.png', fullPage: true });

      // Try direct navigation to dashboard
      console.log('🔄 Trying direct navigation to /dashboard...');
      await page.goto('/dashboard', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000);

      console.log(`   After direct nav: ${page.url()}`);

      if (page.url().includes('/dashboard') && !page.url().includes('/login')) {
        console.log('✅ Dashboard accessible directly!');
        await page.screenshot({ path: 'screenshots/dashboard-direct.png', fullPage: true });
        await page.waitForTimeout(30000);
      } else {
        console.log('❌ Dashboard still not accessible');
        await page.waitForTimeout(10000);
      }
    }

    console.log('✨ Demo complete!');
  });
});
