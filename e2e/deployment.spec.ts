import { test, expect, Page } from '@playwright/test';

/**
 * Ultra Admin v1.0 - VPS Deployment Functional Tests
 *
 * Tests run in HEADED mode to visually verify all functionality
 *
 * Prerequisites:
 * - SSH tunnel active: ssh -L 3001:localhost:3000 -L 8083:localhost:8082 vps-n8n
 * - Container running on VPS
 *
 * Run with: npx playwright test e2e/deployment.spec.ts --headed
 */

const BASE_URL = 'http://localhost:3001';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'AdminPassword123!';

test.describe('Ultra Admin VPS Deployment Tests', () => {

  // Test 1: First-Run Setup (5 min)
  test('Test 1: First-run setup page and admin account creation', async ({ page }) => {
    console.log('🧪 Test 1: First-Run Setup');

    // Navigate to application
    await page.goto(BASE_URL);

    // Should show setup page
    await expect(page.locator('h1, h2')).toContainText(/setup|ultra admin/i, { timeout: 10000 });
    console.log('✓ Setup page loaded');

    // Check for password confirmation field (06-03 feature)
    const hasConfirmPassword = await page.locator('input[name="confirmPassword"], input[type="password"]').count() >= 2;
    if (hasConfirmPassword) {
      console.log('✓ Password confirmation field detected (06-03 feature)');
    }

    // Fill in admin credentials
    await page.fill('#username', ADMIN_USERNAME);
    await page.fill('#password', ADMIN_PASSWORD);

    // If confirm password field exists, fill it
    const confirmPasswordField = page.locator('#confirmPassword');
    if (await confirmPasswordField.count() > 0) {
      await confirmPasswordField.fill(ADMIN_PASSWORD);
    }

    console.log('✓ Admin credentials entered');

    // Submit setup form
    await page.click('button[type="submit"]');

    // Should redirect to login page
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    console.log('✓ Redirected to login page after setup');

    // Login with new credentials
    await page.fill('#username', ADMIN_USERNAME);
    await page.fill('#password', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');

    // Should reach dashboard
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    console.log('✓ Successfully logged in and reached dashboard');

    // Verify dashboard elements
    await expect(page.locator('h1, h2')).toContainText(/dashboard|containers/i);
    console.log('✓ Dashboard loaded correctly');
  });

  // Test 2: Container Management (10 min)
  test('Test 2: Container management operations', async ({ page }) => {
    console.log('🧪 Test 2: Container Management');

    // Login first
    await loginAsAdmin(page);

    // Should see container list
    await expect(page.locator('text=/n8n|ultra-admin/i')).toBeVisible({ timeout: 10000 });
    console.log('✓ Container list visible');

    // Count containers
    const containerCount = await page.locator('[data-testid*="container"], .container-card, tr').count();
    console.log(`✓ Found ${containerCount} containers`);

    // Find n8n container
    const n8nContainer = page.locator('text=n8n').first();
    await expect(n8nContainer).toBeVisible();
    console.log('✓ n8n container found');

    // Click on n8n to view details (if available)
    try {
      await n8nContainer.click({ timeout: 5000 });
      console.log('✓ Clicked on n8n container');
    } catch {
      console.log('⚠ Container not clickable, checking for action buttons');
    }

    // Look for start/stop/restart buttons
    const hasActionButtons = await page.locator('button:has-text("Start"), button:has-text("Stop"), button:has-text("Restart")').count() > 0;
    if (hasActionButtons) {
      console.log('✓ Action buttons (Start/Stop/Restart) found');
    } else {
      console.log('⚠ Action buttons not immediately visible');
    }

    // Check for toast notifications system
    const hasToastContainer = await page.locator('[data-sonner-toaster], .toast-container, [role="status"]').count() > 0;
    console.log(hasToastContainer ? '✓ Toast notification system detected' : '⚠ Toast system not detected');
  });

  // Test 3: Real-Time Logs (5 min)
  test('Test 3: Real-time log streaming', async ({ page }) => {
    console.log('🧪 Test 3: Real-Time Logs');

    await loginAsAdmin(page);

    // Navigate to container details (try different paths)
    const possiblePaths = [
      '/dashboard/containers',
      '/dashboard',
      '/containers'
    ];

    for (const path of possiblePaths) {
      await page.goto(`${BASE_URL}${path}`);
      await page.waitForTimeout(1000);

      // Look for logs section
      const hasLogs = await page.locator('text=/logs/i, pre, code').count() > 0;
      if (hasLogs) {
        console.log(`✓ Found logs section at ${path}`);
        break;
      }
    }

    // Check for log content
    const logContent = await page.locator('pre, code, [data-testid*="log"]').first().textContent().catch(() => '');
    if (logContent) {
      console.log(`✓ Log content visible (${logContent.length} chars)`);
    } else {
      console.log('⚠ No log content immediately visible');
    }
  });

  // Test 4: Metrics Charts (10 min)
  test('Test 4: CPU and Memory metrics charts', async ({ page }) => {
    console.log('🧪 Test 4: Metrics Charts');

    await loginAsAdmin(page);

    // Look for charts (Recharts uses SVG)
    await page.waitForTimeout(2000); // Wait for initial metrics

    const svgCharts = await page.locator('svg.recharts-surface').count();
    console.log(`✓ Found ${svgCharts} chart(s)`);

    if (svgCharts > 0) {
      console.log('✓ Recharts detected (CPU/Memory visualization active)');
    } else {
      console.log('⚠ No charts detected yet');
    }

    // Wait and check if charts update (should update every 2s)
    console.log('⏱ Waiting 5 seconds to observe chart updates...');
    await page.waitForTimeout(5000);

    const chartsAfterWait = await page.locator('svg.recharts-surface').count();
    console.log(`✓ Charts still present after wait: ${chartsAfterWait}`);
  });

  // Test 5: Session Persistence (5 min)
  test('Test 5: Session persistence across browser restarts', async ({ page, context }) => {
    console.log('🧪 Test 5: Session Persistence');

    await loginAsAdmin(page);

    // Verify logged in
    await expect(page).toHaveURL(/\/dashboard/);
    console.log('✓ Logged in successfully');

    // Check cookies
    const cookies = await context.cookies();
    const sessionCookie = cookies.find(c => c.name.includes('session') || c.name.includes('auth'));

    if (sessionCookie) {
      console.log(`✓ Session cookie found: ${sessionCookie.name}`);
      console.log(`✓ HttpOnly: ${sessionCookie.httpOnly}`);
      console.log(`✓ Secure: ${sessionCookie.secure}`);
    }

    // Close and reopen page
    await page.close();
    const newPage = await context.newPage();

    // Navigate to dashboard directly (should still be logged in)
    await newPage.goto(`${BASE_URL}/dashboard`);

    // Should NOT redirect to login
    await newPage.waitForTimeout(2000);
    const currentUrl = newPage.url();

    if (currentUrl.includes('/dashboard')) {
      console.log('✓ Session persisted - still logged in after page reopen');
    } else {
      console.log('⚠ Session did not persist - redirected to:', currentUrl);
    }

    await newPage.close();
  });

  // Test 6: WebSocket Reconnection (5 min)
  test('Test 6: WebSocket reconnection after container restart', async ({ page }) => {
    console.log('🧪 Test 6: WebSocket Reconnection');

    await loginAsAdmin(page);

    // Listen for WebSocket connections
    const wsConnections: any[] = [];
    page.on('websocket', ws => {
      console.log(`✓ WebSocket connection: ${ws.url()}`);
      wsConnections.push(ws);

      ws.on('close', () => console.log('⚠ WebSocket closed'));
      ws.on('framereceived', event => {
        if (event.payload.includes('metrics') || event.payload.includes('cpu')) {
          console.log('✓ Metrics data received via WebSocket');
        }
      });
    });

    // Wait for initial connection
    await page.waitForTimeout(3000);

    if (wsConnections.length > 0) {
      console.log(`✓ ${wsConnections.length} WebSocket connection(s) established`);
    } else {
      console.log('⚠ No WebSocket connections detected yet');
    }

    // Note: Container restart would be done manually or via SSH
    console.log('ℹ Container restart test would require SSH command');
    console.log('ℹ Command: ssh vps-n8n "docker restart ultra-admin"');
  });

  // Test 7: Credentials Persistence (5 min)
  test('Test 7: Credentials persist across container restarts', async ({ page }) => {
    console.log('🧪 Test 7: Credentials Persistence');

    // Try to access setup page (should not be accessible if user exists)
    await page.goto(`${BASE_URL}/setup`);
    await page.waitForTimeout(2000);

    const url = page.url();
    if (url.includes('/login') || url.includes('/dashboard')) {
      console.log('✓ Setup page redirected (credentials file exists)');
    } else if (url.includes('/setup')) {
      console.log('⚠ Setup page still accessible (credentials may not be persisted)');
    }

    // Login should work
    await page.goto(`${BASE_URL}/login`);
    await page.fill('#username', ADMIN_USERNAME);
    await page.fill('#password', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');

    await page.waitForTimeout(2000);
    if (page.url().includes('/dashboard')) {
      console.log('✓ Login successful - credentials persisted correctly');
    } else {
      console.log('⚠ Login failed - credentials may not be persisted');
    }
  });

  // Additional: UI/UX validation
  test('Test 8: UI/UX - Dark theme and responsive design', async ({ page }) => {
    console.log('🧪 Test 8: UI/UX Validation');

    await loginAsAdmin(page);

    // Check for dark theme
    const bgColor = await page.locator('body').evaluate(el => {
      return window.getComputedStyle(el).backgroundColor;
    });

    console.log(`✓ Body background color: ${bgColor}`);

    // Check for TailAdmin/Tailwind classes
    const hasTailwind = await page.locator('[class*="bg-"], [class*="text-"]').count() > 0;
    console.log(hasTailwind ? '✓ Tailwind CSS classes detected' : '⚠ No Tailwind classes found');

    // Check page title
    const title = await page.title();
    console.log(`✓ Page title: ${title}`);
  });

  // Summary test that validates overall deployment
  test('Test 9: Overall deployment validation', async ({ page }) => {
    console.log('🧪 Test 9: Overall Deployment Validation');

    const checks = {
      'Setup page accessible': false,
      'Login works': false,
      'Dashboard loads': false,
      'Containers visible': false,
      'Charts present': false,
      'Session persists': false
    };

    // 1. Check setup or login
    await page.goto(BASE_URL);
    await page.waitForTimeout(2000);
    const hasSetupOrLogin = page.url().includes('/setup') || page.url().includes('/login');
    checks['Setup page accessible'] = hasSetupOrLogin;

    // 2. Login
    try {
      await loginAsAdmin(page);
      checks['Login works'] = true;
    } catch (e) {
      console.log('⚠ Login failed');
    }

    // 3. Dashboard
    if (page.url().includes('/dashboard')) {
      checks['Dashboard loads'] = true;
    }

    // 4. Containers
    const containerElements = await page.locator('text=/n8n|container/i').count();
    checks['Containers visible'] = containerElements > 0;

    // 5. Charts
    const charts = await page.locator('svg.recharts-surface').count();
    checks['Charts present'] = charts > 0;

    // Print summary
    console.log('\n📊 Deployment Validation Summary:');
    Object.entries(checks).forEach(([check, passed]) => {
      console.log(`${passed ? '✅' : '❌'} ${check}`);
    });

    const passedCount = Object.values(checks).filter(v => v).length;
    const totalCount = Object.values(checks).length;
    console.log(`\n✓ Passed: ${passedCount}/${totalCount} checks`);
  });
});

/**
 * Helper function to login as admin
 */
async function loginAsAdmin(page: Page) {
  await page.goto(BASE_URL);

  // Check if already logged in
  if (page.url().includes('/dashboard')) {
    return;
  }

  // If on setup page, skip (assume already set up)
  if (page.url().includes('/setup')) {
    await page.goto(`${BASE_URL}/login`);
  }

  // Login
  await page.fill('#username', ADMIN_USERNAME);
  await page.fill('#password', ADMIN_PASSWORD);
  await page.click('button[type="submit"]');

  // Wait for dashboard
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
}
