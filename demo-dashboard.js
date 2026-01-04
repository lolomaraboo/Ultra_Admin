const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: false,
    slowMo: 500
  });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('📱 Opening login page...');
  await page.goto('http://localhost:3000/login');
  await page.waitForTimeout(1000);

  console.log('✍️  Filling credentials...');
  await page.fill('input[type="text"]', 'admin');
  await page.fill('input[type="password"]', 'admin123');
  await page.waitForTimeout(500);

  console.log('🔐 Logging in...');
  await page.click('button[type="submit"]');

  // Wait a bit and check what happened
  await page.waitForTimeout(2000);
  console.log('Current URL:', page.url());

  // Take screenshot of current state
  await page.screenshot({ path: 'screenshots/after-login.png' });
  console.log('📸 Screenshot after login: screenshots/after-login.png');

  // Check if we're on dashboard or still on login
  if (page.url().includes('dashboard')) {
    console.log('✅ Successfully on dashboard!');
  } else {
    console.log('⚠️  Still on login page. Checking for errors...');
    const errorText = await page.textContent('body').catch(() => 'Could not read page');
    console.log('Page content snippet:', errorText.substring(0, 200));
  }

  await page.waitForTimeout(2000);

  console.log('📊 Dashboard loaded! Exploring...');

  // Take screenshot
  await page.screenshot({ path: 'screenshots/dashboard-overview.png', fullPage: true });
  console.log('📸 Screenshot saved: screenshots/dashboard-overview.png');

  // Wait to see real-time updates
  console.log('⏳ Watching real-time metrics for 10 seconds...');
  await page.waitForTimeout(10000);

  console.log('✨ Demo complete! Keeping browser open for 30 more seconds...');
  await page.waitForTimeout(30000);

  await browser.close();
})();
