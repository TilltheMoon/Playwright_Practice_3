/**
 * ════════════════════════════════════════════════════════════════════════════
 * LEVEL 1: BASIC PLAYWRIGHT FUNDAMENTALS (Topics 1-12)
 * ════════════════════════════════════════════════════════════════════════════
 * 
 * This file covers the absolute basics of Playwright:
 * - What Playwright is and why use it
 * - Playwright vs Selenium differences
 * - Browser support and architecture
 * - Basic navigation and test structure
 * - Auto-waiting and auto-retry capabilities
 * - Timeout configuration
 * 
 * YOU MUST UNDERSTAND THIS BEFORE MOVING TO LEVEL 2+
 * ════════════════════════════════════════════════════════════════════════════
 */

const { test, expect } = require('@playwright/test');

// ════════════════════════════════════════════════════════════════════════════
// TOPIC #1: What is Playwright & why use it
// ════════════════════════════════════════════════════════════════════════════

/**
 * PLAYWRIGHT ADVANTAGES:
 * 1. Modern: Built by Microsoft, actively maintained
 * 2. Fast: Out-of-process architecture (vs Selenium's in-process)
 * 3. Reliable: Auto-waiting built-in (waits for element to be ready)
 * 4. Cross-browser: Chromium, Firefox, WebKit - all major platforms
 * 5. Debugging: Trace Viewer, Inspector, VSCode extension
 * 6. Fast execution: Parallel test execution with workers
 * 7. No flakes: No manual waits needed
 * 
 * SELENIUM COMPARISON (Topic #2):
 * ┌─────────────────┬──────────────────────┬─────────────────────────────┐
 * │ Feature         │ Selenium             │ Playwright                  │
 * ├─────────────────┼──────────────────────┼─────────────────────────────┤
 * │ Auto-waiting    │ No - need explicit   │ Yes - automatic             │
 * │ Browser support │ All major browsers   │ Chromium, Firefox, WebKit   │
 * │ Speed          │ Slower               │ Faster (out-of-process)     │
 * │ Debugging      │ Limited              │ Excellent (Trace Viewer)    │
 * │ Reliability    │ Flaky (waits needed) │ Reliable (auto-retry)       │
 * └─────────────────┴──────────────────────┴─────────────────────────────┘
 */

// ════════════════════════════════════════════════════════════════════════════
// TOPIC #2-5: Test Structure & Browser Support
// ════════════════════════════════════════════════════════════════════════════

test.describe('LEVEL 1: Basic Fundamentals', () => {
  
  /**
   * TOPIC #10: Basic test structure
   * - test() = single test case
   * - test.describe() = group related tests
   * - test.beforeEach() = run before each test
   * - test.afterEach() = run after each test
   */
  
  test.beforeEach(async ({ page }) => {
    // TOPIC #8: Page class - navigate to website
    // page.goto() = navigate to URL and wait for load
    await page.goto('https://example.com');
    
    console.log('✓ Setup complete: Navigated to example.com');
  });

  test.afterEach(async ({ page }) => {
    // Cleanup after each test (optional)
    console.log('✓ Teardown: Test finished');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #3: Browser support (Chromium, Firefox, WebKit)
  // This test runs on whatever browser is configured in playwright.config.js
  // ──────────────────────────────────────────────────────────────────────────

  test('Test 1: Basic navigation and page interaction', async ({ page, browserName }) => {
    /**
     * TEST PARAMETERS PROVIDED BY PLAYWRIGHT:
     * - page: The browser page object (what we interact with)
     * - browser: Browser instance
     * - context: Isolated browser context
     * - browserName: Which browser runs this test (chromium, firefox, webkit)
     */
    
    console.log(`Running on: ${browserName}`);

    // TOPIC #8: Navigation methods
    // page.goto() - Navigate to URL and wait for page to load
    await page.goto('https://example.com');

    // page.goBack() - Navigate back (like browser back button)
    // await page.goBack();

    // page.goForward() - Navigate forward
    // await page.goForward();

    // page.reload() - Refresh the page
    // await page.reload();

    // Get page title (basic assertion)
    const title = await page.title();
    console.log(`Page title: ${title}`);
    expect(title).toBeTruthy(); // Title should exist
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #9: AUTO-WAITING & ACTIONABILITY CHECKS
  // This is WHY Playwright is better than Selenium!
  // ──────────────────────────────────────────────────────────────────────────

  test('Test 2: Auto-waiting demonstration', async ({ page }) => {
    /**
     * AUTO-WAITING EXPLAINED:
     * Before every action, Playwright AUTOMATICALLY waits for element to be:
     * 1. In DOM (element exists in HTML)
     * 2. Visible (not hidden by CSS display:none)
     * 3. Stable (not animating)
     * 4. Enabled (not disabled)
     * 5. Visible in viewport (scrolled into view)
     * 
     * NO manual waits needed! Playwright does it automatically!
     * 
     * This is why Flaky tests are RARE in Playwright vs Selenium
     */

    await page.goto('https://example.com');

    // Click example link - Playwright AUTOMATICALLY waits:
    // - For the link to be in DOM
    // - For it to be visible
    // - For it to be stable (animations done)
    // - For it to be in viewport
    // NO page.waitForSelector() needed!
    await page.click('a'); // Will wait automatically!

    console.log('✓ Auto-waiting handled all conditions automatically');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #6: Headless vs Headed Mode
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * HEADLESS VS HEADED:
   * 
   * HEADLESS MODE (Default):
   * - Browser runs in background (no GUI window)
   * - Faster (no rendering overhead)
   * - Good for CI/CD pipelines
   * - Use: headless: true in config
   * 
   * HEADED MODE:
   * - Browser window visible (you see what's happening)
   * - Slower (rendering overhead)
   * - Good for debugging
   * - Use: headless: false in config
   * - Or: npx playwright test --headed
   * 
   * RUNNING NOW:
   * Headless: npm run test
   * Headed: npm run test:headed
   * Debug: npm run test:debug (opens inspector)
   * UI: npm run test:ui (interactive test UI)
   */

  test('Test 3: Verify headless/headed mode', async ({ page }) => {
    // The browser context is already set up
    // Run with --headed to see browser window!
    
    await page.goto('https://example.com');
    
    // Get the URL we're on
    const url = page.url();
    console.log(`Current URL: ${url}`);
    
    expect(url).toContain('example.com');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #7: Playwright Architecture
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * PLAYWRIGHT ARCHITECTURE:
   * 
   * Vs Selenium (In-Process):
   *   Test Code → Selenium WebDriver → Browser
   *   (All in same process - can crash together)
   * 
   * Playwright (Out-of-Process) - BETTER!:
   *   Test Code ←→ WebSocket ←→ Browser
   *   (Separate processes - if browser crashes, test survives)
   *   
   * BENEFITS:
   * 1. More reliable (isolated processes)
   * 2. Faster (no thread locks)
   * 3. Can connect to remote browsers
   * 4. Better debugging (separate processes to debug)
   */

  test('Test 4: Access browser info', async ({ page, browser }) => {
    // browser object gives access to browser instance
    // browser.browserType() - tells us which browser (chromium/firefox/webkit)
    
    const browserType = browser.browserType().name();
    console.log(`Browser type: ${browserType}`);
    
    // Get all pages in browser
    const pages = browser.contexts()[0].pages();
    console.log(`Number of pages: ${pages.length}`);
    
    expect(pages.length).toBeGreaterThan(0);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #11: Running Tests & CLI Options
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * RUNNING TESTS:
   * 
   * npx playwright test                 # Run all tests
   * npx playwright test --headed        # Show browser
   * npx playwright test --debug         # Debug mode with inspector
   * npx playwright test --ui            # UI mode (visual test runner)
   * npx playwright test --grep "Login"  # Run tests matching pattern
   * npx playwright test level-1         # Run tests in level-1 folder
   * npx playwright test --project firefox  # Run on specific browser only
   * npx playwright test --workers=4    # Use 4 parallel workers
   * npx playwright test --trace on     # Always record traces
   * 
   * VIEWING RESULTS:
   * npx playwright show-report         # Open HTML report
   */

  test('Test 5: CLI Options reference', async ({ page }) => {
    // This test documents available CLI options
    console.log('See comments above for all available CLI options');
    
    await page.goto('https://example.com');
    expect(await page.title()).toBeTruthy();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #12: Timeout Types
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * TIMEOUT TYPES IN PLAYWRIGHT:
   * 
   * 1. GLOBAL TIMEOUT (playwright.config.js):
   *    timeout: 30000 // 30 seconds
   *    - Maximum time a single test can run
   *    - If exceeded, test fails
   * 
   * 2. EXPECT TIMEOUT (playwright.config.js):
   *    expect: { timeout: 5000 } // 5 seconds
   *    - How long to wait for assertion to pass
   *    - If assertion not true after 5s, fails
   * 
   * 3. ACTION TIMEOUT:
   *    use: { actionTimeout: 10000 } // 10 seconds
   *    - How long to wait for click(), fill(), etc.
   *    - Auto-waiting uses this
   * 
   * 4. NAVIGATION TIMEOUT:
   *    use: { navigationTimeout: 30000 } // 30 seconds
   *    - How long to wait for page.goto() to complete
   * 
   * 5. PER-TEST TIMEOUT OVERRIDE:
   *    test.setTimeout(60000) // Override for specific test only
   * 
   * BEST PRACTICE:
   * - Global: 30 seconds (enough for most tests)
   * - Expect: 5 seconds (for quick assertions)
   * - Action: 10 seconds (for interactions)
   * - Navigation: 30 seconds (for page loads)
   */

  test('Test 6: Timeout demonstration', async ({ page }) => {
    // This test demonstrates timeouts
    
    // Default timeout = 30 seconds (from config)
    // If this test takes > 30 seconds, it fails
    
    await page.goto('https://example.com');
    
    // Default action timeout = 10 seconds (from config)
    // If next action takes > 10 seconds, it fails
    // (page.goto uses navigationTimeout = 30 seconds)
    
    await page.click('a'); // Has 10 second action timeout
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #4: Programming Languages Supported
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * PLAYWRIGHT SUPPORTS MULTIPLE LANGUAGES:
   * 
   * 1. JavaScript (Node.js) - @playwright/test
   * 2. TypeScript - Built-in support
   * 3. Python - playwright (PyPI)
   * 4. Java - com.microsoft:playwright (Maven)
   * 5. .NET (C#) - Microsoft.Playwright (NuGet)
   * 
   * This framework is written in JAVASCRIPT
   * For Java: use testImplementation "com.microsoft:playwright:1.50.0"
   * 
   * ALL languages have the same API!
   * Concepts learned here apply to any language
   */

  test('Test 7: Language support reference', async ({ page }) => {
    console.log('Playwright supports: JS, TS, Python, Java, .NET');
    console.log('This framework is in: JavaScript (Node.js)');
    
    await page.goto('https://example.com');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #5: Installation
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * INSTALLATION:
   * 
   * npm init -y
   * npm install -D @playwright/test
   * 
   * That's it! No WebDriver, no browser drivers to manage
   * Playwright handles everything!
   * 
   * Optional: Install browsers
   * npx playwright install
   * 
   * The framework you're using is already installed!
   */

  test('Test 8: Verify Playwright is working', async ({ page }) => {
    // If this test passes, Playwright is working!
    
    expect(page).toBeTruthy();
    
    await page.goto('https://example.com');
    
    const title = await page.title();
    expect(title).toBeTruthy();
    
    console.log('✓ Playwright is working perfectly!');
  });
});

// ════════════════════════════════════════════════════════════════════════════
// SUMMARY OF LEVEL 1 TOPICS
// ════════════════════════════════════════════════════════════════════════════

/**
 * WHAT YOU LEARNED:
 * 
 * ✓ Topic #1: Playwright advantages (modern, fast, reliable)
 * ✓ Topic #2: vs Selenium (auto-waiting, out-of-process, better debugging)
 * ✓ Topic #3: Browser support (Chromium, Firefox, WebKit)
 * ✓ Topic #4: Language support (JS, TS, Python, Java, .NET)
 * ✓ Topic #5: Installation (npm install -D @playwright/test)
 * ✓ Topic #6: Headless vs headed (npx playwright test --headed)
 * ✓ Topic #7: Architecture (out-of-process WebSocket model)
 * ✓ Topic #8: Navigation (page.goto, goBack, goForward, reload)
 * ✓ Topic #9: Auto-waiting (automatic actionability checks)
 * ✓ Topic #10: Test structure (test, describe, beforeEach, afterEach)
 * ✓ Topic #11: Running tests (CLI options and commands)
 * ✓ Topic #12: Timeout types (global, expect, action, navigation)
 * 
 * NEXT STEPS:
 * 1. Run: npm run test:level1 (to execute these tests)
 * 2. Try: npm run test:level1 -- --headed (to see browser)
 * 3. Move to: tests/level-2-locator-handling (NEXT LEVEL)
 * 
 * YOU ARE NOW READY FOR LEVEL 2: LOCATOR HANDLING!
 */
