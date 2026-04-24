/**
 * ════════════════════════════════════════════════════════════════════════════
 * LEVEL 3: ASSERTIONS & WAITS (Topics 21-27)
 * ════════════════════════════════════════════════════════════════════════════
 * 
 * ASSERTIONS verify that tests behave as expected
 * WAITS ensure elements are ready before acting on them
 * 
 * This level covers:
 * - Hard assertions (test fails immediately)
 * - Soft assertions (test continues on failure)
 * - Negating assertions
 * - Explicit waits
 * - Network waits
 * - Handling flaky tests
 * ════════════════════════════════════════════════════════════════════════════
 */

const { test, expect } = require('@playwright/test');

test.describe('LEVEL 3: Assertions & Waits', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('https://playwright.dev');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #21: Hard Assertions
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * HARD ASSERTIONS - Test STOPS on failure
   * 
   * These fail the test immediately when condition is not met
   * Subsequent code in test does NOT run
   * 
   * COMMON HARD ASSERTIONS:
   * 
   * expect(value).toBe(expected)              // Exact equality
   * expect(text).toBeTruthy()                 // Value is truthy
   * expect(text).toBeFalsy()                  // Value is falsy
   * expect(value).toEqual(expected)           // Deep equality
   * expect(arr).toContain(item)               // Array contains item
   * expect(str).toMatch(/regex/)              // String matches regex
   * expect(num).toBeGreaterThan(0)            // Greater than
   * expect(num).toBeLessThan(100)             // Less than
   * expect(num).toBeCloseTo(5)                // Close to (floats)
   * 
   * LOCATOR ASSERTIONS (wait up to 5 seconds):
   * 
   * expect(locator).toBeVisible()             // Element visible
   * expect(locator).toBeHidden()              // Element hidden
   * expect(locator).toBeEnabled()             // Input enabled
   * expect(locator).toBeDisabled()            // Input disabled
   * expect(locator).toBeChecked()             // Checkbox checked
   * expect(locator).toHaveText(text)          // Element has text
   * expect(locator).toContainText(text)       // Element contains text
   * expect(locator).toHaveValue(value)        // Input has value
   * expect(locator).toHaveCount(count)        // N elements match
   * expect(locator).toHaveAttribute(name, value)  // Has attribute
   * expect(locator).toHaveCSS(property, value)    // Has CSS property
   * expect(locator).toHaveClass(className)   // Has CSS class
   * expect(locator).toBeFocused()             // Element focused
   * 
   * RESPONSE ASSERTIONS:
   * 
   * expect(response).toBeOK()                 // Status 200-299
   * expect(response.status()).toBe(200)       // Exact status code
   */

  test('Test 1: Hard assertions - Basic', async ({ page }) => {
    // String assertion
    const title = await page.title();
    expect(title).toBeTruthy(); // Title should exist
    
    // Contains assertion
    expect(title).toContain('Playwright');
    
    // Page URL check
    const url = page.url();
    expect(url).toMatch(/playwright\.dev/);
  });

  test('Test 2: Hard assertions - Locator assertions', async ({ page }) => {
    // Wait for element and assert it exists
    // This auto-waits for element and auto-retries assertion
    const link = page.getByRole('link', { name: /docs/i });
    
    // Verify element is visible (waits up to 5 seconds)
    await expect(link).toBeVisible();
    
    // Verify element contains text
    await expect(link).toContainText(/docs/i);
    
    // Verify element has attribute
    await expect(link).toHaveAttribute('href', /docs/);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #22: Soft Assertions
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * SOFT ASSERTIONS - Test CONTINUES on failure
   * 
   * Use expect.soft() instead of expect()
   * When soft assertion fails:
   * 1. Failure is recorded
   * 2. Test continues running
   * 3. All failures are reported at end
   * 
   * SYNTAX:
   * await expect.soft(locator).toBeVisible()
   * 
   * USE CASES:
   * 1. Check multiple things in single test
   * 2. Collect all failures at once
   * 3. Don't want to stop on first failure
   * 4. UI validation with multiple elements
   * 
   * EXAMPLE USE CASE:
   * Check entire form is filled correctly:
   * - All fields have correct values
   * - All labels visible
   * - All buttons enabled
   * Collect all failures instead of stopping at first one
   * 
   * BEST PRACTICE:
   * Use hard assertions by default
   * Use soft assertions only when needed for multiple checks
   */

  test('Test 3: Soft assertions', async ({ page }) => {
    const link = page.getByRole('link', { name: /docs/i });
    
    // These are SOFT assertions - test continues if any fail
    await expect.soft(link).toBeVisible();
    await expect.soft(link).toHaveAttribute('href', /docs/);
    await expect.soft(link).toContainText(/docs/);
    
    // This hard assertion stops the test if it fails
    await expect(link).toBeTruthy();
    
    console.log('✓ All soft assertions checked (test continues on failure)');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #23: Negating Assertions
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * NEGATING ASSERTIONS - Check that something is NOT true
   * 
   * Use .not to negate any assertion
   * 
   * SYNTAX:
   * expect(locator).not.toBeVisible()
   * expect(value).not.toBe(expected)
   * expect(text).not.toContain('error')
   * 
   * COMMON NEGATIONS:
   * 
   * expect(locator).not.toBeVisible()        // Element hidden
   * expect(locator).not.toBeHidden()         // Element visible (opposite!)
   * expect(locator).not.toBeEnabled()        // Element disabled
   * expect(locator).not.toHaveText(text)     // No specific text
   * expect(locator).not.toContainText(text)  // Doesn't contain text
   * expect(locator).not.toHaveClass(cls)     // No CSS class
   * expect(url).not.toContain('/admin')      // URL doesn't have /admin
   */

  test('Test 4: Negating assertions', async ({ page }) => {
    const errorMessage = page.locator('text=Error');
    
    // Assert error message is NOT visible (good!)
    await expect(errorMessage).not.toBeVisible();
    
    const title = await page.title();
    
    // Assert title does NOT contain 'error'
    expect(title).not.toContain('Error');
    
    // Assert URL is not on error page
    expect(page.url()).not.toContain('/error');
    
    console.log('✓ Negation assertions checked');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #24: Explicit Waits
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * EXPLICIT WAITS - Wait for something specific to happen
   * 
   * Most actions already auto-wait! But sometimes need explicit waits.
   * 
   * AVAILABLE EXPLICIT WAITS:
   * 
   * waitForLoadState(state)     // Wait for page load state
   *   - 'domcontentloaded': DOM ready
   *   - 'load': page loaded (scripts/images)
   *   - 'networkidle': no network activity
   * 
   * locator.waitFor(options)    // Wait for locator to be ready
   *   - { state: 'visible' }: element appears
   *   - { state: 'hidden' }: element disappears
   *   - { state: 'attached' }: added to DOM
   *   - { state: 'detached' }: removed from DOM
   * 
   * page.waitForFunction(fn)    // Wait for JavaScript function to be true
   * 
   * page.waitForResponse(fn)    // Wait for network response
   * 
   * page.waitForNavigation()    // Wait for page navigation
   * 
   * MOST COMMON:
   * - waitForLoadState('networkidle') after clicking navigating button
   * - locator.waitFor() when element appears asynchronously
   * 
   * ANTI-PATTERN (NEVER):
   * - page.waitForTimeout(1000)  ← NO! Hard-coded wait!
   * Use explicit waits instead
   */

  test('Test 5: Explicit waits - waitForLoadState()', async ({ page }) => {
    await page.goto('https://playwright.dev');
    
    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');
    
    console.log('✓ Page fully loaded (no network activity)');
  });

  test('Test 6: Explicit waits - waitFor()', async ({ page }) => {
    // Wait for element to become visible
    const element = page.locator('text=Introduction');
    
    // Wait for element to be visible (auto-retry for 5 seconds)
    await element.waitFor({ state: 'visible' });
    
    console.log('✓ Element visible');
    
    // Wait for element to disappear
    // await element.waitFor({ state: 'hidden' });
  });

  test('Test 7: Explicit waits - waitForFunction()', async ({ page }) => {
    // Wait for custom JavaScript condition to be true
    await page.waitForFunction(() => {
      return document.querySelectorAll('button').length > 5;
    }, 5000); // timeout: 5 seconds
    
    console.log('✓ More than 5 buttons found');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #25: Network Waits
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * NETWORK WAITS - Wait for network requests/responses
   * 
   * COMMON SCENARIOS:
   * 1. Click button → wait for API response → verify data
   * 2. Submit form → wait for response → check status
   * 3. Load more → wait for lazy-load request → verify results
   * 
   * METHODS:
   * 
   * page.waitForResponse(urlOrPredicate)
   * - Wait for specific response
   * - Example: wait for API endpoint
   * 
   * page.waitForRequest(urlOrPredicate)
   * - Wait for request to be made
   * 
   * page.waitForNavigation()
   * - Wait for page navigation
   * 
   * SYNTAX:
   * const response = await page.waitForResponse('/api/data');
   * const json = await response.json();
   * 
   * BEST PRACTICE:
   * Promise.all() for parallel operations:
   * const [response] = await Promise.all([
   *   page.waitForResponse('/api/data'),
   *   page.click('button') // triggers the request
   * ]);
   */

  test('Test 8: Network waits', async ({ page }) => {
    // This demonstrates the PATTERN even without real API
    
    // PATTERN: Combine waitFor with action
    // const [response] = await Promise.all([
    //   page.waitForResponse('**/api/users'),  // Wait for this response
    //   page.click('button#load-users')         // This action triggers it
    // ]);
    
    // Verify response status
    // expect(response.status()).toBe(200);
    
    // Get response data
    // const data = await response.json();
    // expect(data.users.length).toBeGreaterThan(0);
    
    console.log('✓ Network wait pattern demonstrated (commented)');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #26: Handling Dynamic Content WITHOUT page.waitForTimeout
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * ANTI-PATTERN: page.waitForTimeout()
   * 
   * ❌ NEVER DO THIS:
   * await page.waitForTimeout(3000);  // Hard wait
   * 
   * Why it's bad:
   * - Slow (always waits full 3 seconds)
   * - Unreliable (might not be enough)
   * - Causes flaky tests
   * - Fails in CI where network is slower
   * 
   * ✓ ALWAYS USE EXPLICIT WAITS INSTEAD:
   * 
   * For elements appearing:
   * await page.locator('text=Loaded').waitFor();
   * 
   * For API requests:
   * const [response] = await Promise.all([
   *   page.waitForResponse('/api/data'),
   *   page.click('button')
   * ]);
   * 
   * For animations:
   * await element.waitFor({ state: 'visible' });
   * // Then click/interact
   * 
   * For network calm:
   * await page.waitForLoadState('networkidle');
   */

  test('Test 9: Handling dynamic content correctly', async ({ page }) => {
    await page.goto('https://playwright.dev');
    
    // ✓ RIGHT WAY: Wait for element to appear
    const element = page.locator('text=Learn');
    await element.waitFor({ state: 'visible' });
    
    // ❌ WRONG WAY (NEVER DO THIS):
    // await page.waitForTimeout(2000);
    
    console.log('✓ Dynamic content handled without hard waits');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #27: Handling Flaky Tests - Root Causes & Fixes
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * FLAKY TESTS - Tests that fail randomly
   * 
   * ROOT CAUSES:
   * 1. Timing issues - not waiting long enough
   *    → Fix: Use explicit waits, not hard waits
   * 
   * 2. Race conditions - elements not ready
   *    → Fix: Auto-waiting (Playwright does this!)
   * 
   * 3. Network variability - API slow sometimes
   *    → Fix: Use waitForResponse, not hard waits
   * 
   * 4. Brittle selectors - element can't be found
   *    → Fix: Use resilient locators (Level 2!)
   * 
   * 5. Animations/transitions - element animating
   *    → Fix: Playwright waits for animations automatically
   * 
   * 6. DOM changes - element structure changes
   *    → Fix: Use user-facing locators (getByRole, getByText)
   * 
   * 7. Incorrect assertion - checking before ready
   *    → Fix: expect(locator).toBeVisible() auto-waits
   * 
   * 8. Missing setup - test depends on previous test
   *    → Fix: Each test should be independent
   * 
   * FIXES:
   * 
   * ❌ CAUSES FLAKINESS:
   * - page.waitForTimeout(random_number)
   * - Brittle selectors (nth(), xpath with positions)
   * - Tests depending on other tests
   * - Not using explicit waits
   * - Checking element visibility without waiting
   * 
   * ✓ PREVENTS FLAKINESS:
   * - expect() auto-waits for conditions
   * - Resilient locators (getByRole, getByTestId)
   * - Independent test setup
   * - Explicit waits (waitForResponse, waitFor)
   * - Network waits for async operations
   * - Playwright's built-in auto-waiting
   * 
   * DEBUGGING FLAKY TESTS:
   * 1. Run test multiple times locally (10+ times)
   * 2. Run with --headed to watch what happens
   * 3. Add console logs to see timing
   * 4. Check traces: npx playwright show-report
   * 5. Add explicit waits where needed
   */

  test('Test 10: Flaky test prevention', async ({ page }) => {
    await page.goto('https://playwright.dev');
    
    // ✓ This is STABLE (won't flake):
    const link = page.getByRole('link', { name: /docs/i });
    await expect(link).toBeVisible(); // Auto-waits and retries
    
    // ✓ This is STABLE (independent, no dependencies):
    const title = await page.title();
    expect(title).toBeTruthy();
    
    console.log('✓ Flaky-test prevention demonstrated');
  });
});

// ════════════════════════════════════════════════════════════════════════════
// ASSERTION REFERENCE CARD
// ════════════════════════════════════════════════════════════════════════════

/**
 * MOST USED ASSERTIONS (Memorize these):
 * 
 * VISIBILITY:
 * await expect(locator).toBeVisible()       // Element visible
 * await expect(locator).toBeHidden()        // Element hidden
 * 
 * TEXT:
 * await expect(locator).toHaveText('text')  // Exact text
 * await expect(locator).toContainText('part') // Contains text
 * 
 * STATE:
 * await expect(locator).toBeEnabled()       // Input enabled
 * await expect(locator).toBeDisabled()      // Input disabled
 * await expect(locator).toBeChecked()       // Checkbox checked
 * 
 * VALUES:
 * await expect(locator).toHaveValue('val')  // Input value
 * expect(text).toBe('exact')                // Exact match
 * expect(array).toContain(item)             // Array contains
 * 
 * COUNTS:
 * await expect(locators).toHaveCount(5)     // 5 elements match
 * 
 * NEGATION:
 * await expect(locator).not.toBeVisible()   // Element NOT visible
 * 
 * PRACTICE:
 * For each assertion above, create a test that:
 * 1. Sets up the condition
 * 2. Uses the assertion
 * 3. Verifies it works
 * 
 * YOU ARE NOW READY FOR LEVEL 4: IFRAME & MULTI-TAB HANDLING!
 */
