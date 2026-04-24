/**
 * ════════════════════════════════════════════════════════════════════════════
 * LEVEL 4: IFRAME & MULTI-TAB HANDLING (Topics 28-33)
 * ════════════════════════════════════════════════════════════════════════════
 * 
 * IFRAMEs and Multi-Tab testing is DIFFERENT from regular element interaction
 * This level covers:
 * - What is an iframe and how Playwright handles it
 * - frameLocator() for interacting inside iframes
 * - page.frame() for direct frame access
 * - Nested iframes (iframes within iframes)
 * - Dynamic iframes that load later
 * - Multiple tabs/windows and switching between them
 * ════════════════════════════════════════════════════════════════════════════
 */

const { test, expect } = require('@playwright/test');

test.describe('LEVEL 4: Iframe & Multi-Tab Handling', () => {
  
  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #28: What is an iframe & Playwright vs Selenium
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * IFRAME BASICS:
   * 
   * <iframe> creates an isolated embedded browser window
   * Content inside iframe is in a separate document
   * JavaScript in parent page CAN'T directly access iframe content
   * 
   * HTML EXAMPLE:
   * <html>
   *   <body>
   *     <h1>Main Page</h1>
   *     <iframe id="payment" src="payment.html"></iframe>
   *     <p>Below iframe</p>
   *   </body>
   * </html>
   * 
   * PLAYWRIGHT VS SELENIUM:
   * 
   * SELENIUM (OLD WAY - COMPLICATED):
   * 1. driver.switch_to.frame(iframe_element)
   * 2. Find and interact with element
   * 3. driver.switch_to.default_content()  // Switch back
   * 4. Easy to get stuck in wrong context!
   * 
   * PLAYWRIGHT (NEW WAY - CLEAN):
   * 1. page.frameLocator('iframe').locator('button').click()
   * 2. No context switching needed!
   * 3. Much cleaner and less error-prone
   * 
   * WHEN IFRAMES ARE USED:
   * - Payment forms (Stripe, PayPal embed)
   * - Chat widgets
   * - Ads/analytics
   * - Third-party content
   * - Sandboxed content
   */

  test('Test 1: Understanding iframes', async ({ page }) => {
    // iframes are common in real applications
    // Payment processors like Stripe use iframes for security
    // ChatGPT, Calendly, etc. often use iframes
    
    console.log('✓ Topic 28: Iframe basics understood');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #29: frameLocator() - Main iframe interaction method
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * frameLocator() is the Playwright way to interact with iframes
   * 
   * SYNTAX:
   * page.frameLocator('iframe').locator('button').click()
   * 
   * STEPS:
   * 1. frameLocator('iframe') - Find the iframe
   * 2. .locator('button')     - Find element inside iframe
   * 3. .click()               - Interact with it
   * 
   * FINDING IFRAMES:
   * - By ID: page.frameLocator('#payment-iframe')
   * - By name: page.frameLocator('name=payment')
   * - By selector: page.frameLocator('iframe[title="Payment"]')
   * - By src: page.frameLocator('iframe[src*="stripe"]')
   * - By test ID: page.frameLocator('[data-testid="payment"]')
   * 
   * ADVANTAGES:
   * - No context switching
   * - Auto-waits for iframe to be ready
   * - Can chain locators easily
   * - Same assertions work inside iframe
   * 
   * LIMITATION:
   * - Can't call page methods inside iframe
   * - Can't access page.url(), page.title() for iframe content
   * - frameLocator() returns frameLocator, not individual elements
   */

  test('Test 2: frameLocator() - Interact inside iframe', async ({ page }) => {
    // Example: PaymentForm is in an iframe
    // <iframe id="payment-form" src="payment.html">
    //   <input type="text" placeholder="Card number" />
    //   <button>Pay</button>
    // </iframe>
    
    // Step 1: Find iframe and element inside it
    const paymentFrame = page.frameLocator('#payment-form');
    
    // Step 2: Find button inside the iframe
    const payBtn = paymentFrame.locator('button:has-text("Pay")');
    
    // Step 3: Act on it (auto-waits for iframe to be ready!)
    // await payBtn.click();
    
    // Step 4: Assert (works inside iframe!)
    // await expect(payBtn).toBeVisible();
    
    console.log('✓ frameLocator() usage demonstrated');
  });

  test('Test 3: Filling inputs inside iframe', async ({ page }) => {
    // Fill form inside iframe
    // const emailInput = page.frameLocator('iframe').locator('input[type="email"]');
    // await emailInput.fill('user@example.com');
    
    // Type into input inside iframe
    // const cardInput = page.frameLocator('#payment').locator('[placeholder="Card"]');
    // await cardInput.type('4242 4242 4242 4242');
    
    console.log('✓ Filling inputs inside iframe pattern demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #30: page.frame() - Direct frame access by name/URL
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * page.frame() - Alternative way to access frames
   * 
   * DIFFERENCE FROM frameLocator():
   * 
   * frameLocator() - For finding elements inside frame:
   * page.frameLocator('id=payment').locator('button')
   * 
   * page.frame() - For accessing the frame object directly:
   * const frame = page.frame({ name: 'payment' });
   * 
   * SYNTAX:
   * const frame = page.frame('iframe-name')
   * const frame = page.frame({ name: 'payment', url: /payment/ })
   * const frame = page.frames()[0]  // Get first frame
   * 
   * USE CASES FOR page.frame():
   * 1. Get frame's URL: frame.url()
   * 2. Get frame's name: frame.name()
   * 3. Evaluate JS in frame: frame.evaluate()
   * 4. Get all frames: page.frames() returns array
   * 
   * BEST PRACTICE:
   * Use frameLocator() for finding elements (more common)
   * Use page.frame() only if you need frame methods
   */

  test('Test 4: page.frame() - Access frame directly', async ({ page }) => {
    // Get frame by name
    // const paymentFrame = page.frame('PaymentFrame');
    
    // Get frame by URL
    // const frame = page.frame({ url: /stripe/ });
    
    // Get all frames
    // const frames = page.frames();
    // console.log(\Page has \ frames\);
    
    // Access frame properties
    // if (paymentFrame) {
    //   console.log(paymentFrame.name());    // Frame name
    //   console.log(paymentFrame.url());     // Frame URL
    // }
    
    // Then use frameLocator to find elements
    // const button = page.frameLocator(...).locator('button');
    
    console.log('✓ page.frame() usage demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #31: Nested iframes - iframes within iframes
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * NESTED IFRAMES - Iframe inside an iframe!
   * 
   * HTML EXAMPLE:
   * <html>
   *   <body>
   *     <iframe id="outer">
   *       <html>
   *         <body>
   *           <iframe id="inner">
   *             <html>
   *               <body>
   *                 <button>Click me</button>
   *               </body>
   *             </html>
   *           </iframe>
   *         </body>
   *       </html>
   *     </iframe>
   *   </body>
   * </html>
   * 
   * PLAYWRIGHT HANDLES NESTED IFRAMES ELEGANTLY:
   * Just chain frameLocator() calls!
   * 
   * SYNTAX:
   * page
   *   .frameLocator('#outer')           // Find outer iframe
   *   .frameLocator('#inner')           // Find inner iframe within outer
   *   .locator('button')                // Find button inside inner
   *   .click()
   * 
   * HOW MANY LEVELS?
   * You can chain as many frameLocator() as needed
   * But beware: 3+ levels usually indicates poor design
   * 
   * TROUBLESHOOTING NESTED IFRAMES:
   * If .click() doesn't work:
   * 1. Verify outer iframe selector is correct
   * 2. Verify inner iframe selector is correct
   * 3. Use .waitFor() to ensure iframe is loaded
   * 4. Check Developer Tools to inspect actual iframe structure
   */

  test('Test 5: Nested iframes - Chaining frameLocator()', async ({ page }) => {
    // Access button in nested iframe (2 levels deep)
    // const button = page
    //   .frameLocator('iframe[id="payment-outer"]')
    //   .frameLocator('iframe[id="payment-inner"]')
    //   .locator('button[type="submit"]');
    // 
    // await button.click();
    
    // Access 3 levels deep (very rare)
    // const elem = page
    //   .frameLocator('iframe:nth-child(1)')
    //   .frameLocator('iframe:nth-child(1)')
    //   .frameLocator('iframe:nth-child(1)')
    //   .locator('input');
    
    console.log('✓ Nested iframe pattern demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #32: Dynamic iframes - Loading later, after page loads
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * DYNAMIC IFRAMES - Added to page after initial load
   * 
   * COMMON SCENARIOS:
   * 1. Page loads, then JavaScript creates iframe
   * 2. Iframe content loads asynchronously
   * 3. Chat widget or embed added after page ready
   * 
   * CHALLENGES:
   * - frameLocator() might not find it yet
   * - Need to wait for iframe to be added
   * - Need to wait for iframe content to load
   * 
   * SOLUTION:
   * Use .waitFor() on frameLocator before using it!
   * 
   * SYNTAX:
   * const frame = page.frameLocator('iframe#dynamic');
   * await frame.locator('button').waitFor(); // Wait for iframe + content
   * await frame.locator('button').click();
   * 
   * OR:
   * // Wait for frame element itself
   * await page.locator('iframe#dynamic').waitFor({ state: 'attached' });
   * // Then interact
   * await page.frameLocator('#dynamic').locator('button').click();
   * 
   * BEST PRACTICE:
   * Always use .waitFor() for dynamically added iframes
   * Even if it "works" without it, it's fragile
   */

  test('Test 6: Dynamic iframes - Wait before interacting', async ({ page }) => {
    await page.goto('https://example.com');
    
    // Dynamic iframe added after page loads
    // Wait for iframe element to appear
    await page.locator('iframe#chat-widget').waitFor();
    
    // Now interact with it (auto-waits for content)
    const closeBtn = page
      .frameLocator('#chat-widget')
      .locator('button[aria-label="Close"]');
    
    // await closeBtn.click();
    
    console.log('✓ Dynamic iframe handling demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #33: Multiple tabs/windows - context.waitForEvent('page')
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * MULTIPLE TABS & WINDOWS:
   * 
   * SCENARIOS:
   * 1. Click link → opens new tab
   * 2. Click "Open settings in new tab"
   * 3. Click "Open in new window"
   * 
   * KEY CONCEPT:
   * Each tab/window is a separate page object
   * Need to "catch" the new page when it opens
   * 
   * SYNTAX - NEW TAB FROM LINK:
   * 
   * Method 1: Catch the new page
   * const newPage = await context.waitForEvent('page');
   * // But must call waitForEvent BEFORE clicking!
   * 
   * Method 2: Promise.all (BEST)
   * const [newPage] = await Promise.all([
   *   context.waitForEvent('page'),  // Wait for new page
   *   page.click('a[target="_blank"]')  // This opens it
   * ]);
   * 
   * ACCESSING NEW PAGE:
   * const newPageUrl = newPage.url();
   * const newPageTitle = await newPage.title();
   * await expect(newPage.locator('h1')).toBeVisible();
   * 
   * CLOSING TAB:
   * await newPage.close();
   * 
   * RETURNING TO ORIGINAL PAGE:
   * // Original page is still available
   * await page.bringToFront(); // Activate it
   */

  test('Test 7: Multiple tabs - Catching new page', async ({ page, context }) => {
    await page.goto('https://example.com');
    
    // PATTERN 1: Click link that opens new tab
    // const [newPage] = await Promise.all([
    //   context.waitForEvent('page'),       // Wait for new page
    //   page.click('a[target="_blank"]')    // This opens it
    // ]);
    // 
    // // Now use newPage like any other page
    // const title = await newPage.title();
    // console.log('New page title:', title);
    // 
    // // Work on new page
    // await expect(newPage.locator('h1')).toBeVisible();
    // 
    // // Close new page
    // await newPage.close();
    // 
    // // Back to original page
    // await page.bringToFront();
    
    console.log('✓ Multiple tabs pattern demonstrated');
  });

  test('Test 8: Multiple tabs - Switching between tabs', async ({ page, context }) => {
    await page.goto('https://example.com');
    
    // PATTERN 2: Switch between multiple tabs
    // Open new tab
    // const newTab = await context.newPage();
    // 
    // List all pages/tabs
    // const pages = context.pages();
    // console.log(\Context has \ tabs\);
    // 
    // Access first tab (original)
    // const firstTab = pages[0];
    // 
    // Access second tab (new)
    // const secondTab = pages[1];
    // 
    // Navigate new tab
    // await newTab.goto('https://google.com');
    // 
    // Switch to original tab
    // await firstTab.bringToFront();
    // 
    // Verify we're on original page
    // expect(firstTab.url()).toContain('example.com');
    // 
    // Close new tab
    // await newTab.close();
    
    console.log('✓ Tab switching pattern demonstrated');
  });

  test('Test 9: Multiple tabs - Waiting for popup', async ({ page, context }) => {
    await page.goto('https://example.com');
    
    // PATTERN 3: Button opens popup window (different from new tab)
    // const [popup] = await Promise.all([
    //   context.waitForEvent('page'),  // Wait for new page (popup or tab)
    //   page.click('button#open-settings')  // Opens popup
    // ]);
    // 
    // Interact with popup
    // await popup.locator('button#save-settings').click();
    // 
    // Close popup
    // await popup.close();
    
    console.log('✓ Popup window pattern demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // PRACTICAL IFRAME/TAB TEST WITH A REAL SCENARIO
  // ──────────────────────────────────────────────────────────────────────────

  test('Test 10: Real-world scenario - Embedded payment form', async ({ page }) => {
    /**
     * REAL SCENARIO:
     * 1. Visit checkout page
     * 2. Payment form is in iframe (from Stripe)
     * 3. Fill payment details inside iframe
     * 4. Click Pay button
     * 5. Verify success message on main page
     */
    
    await page.goto('https://example.com/checkout');
    
    // Step 1: Fill main form (outside iframe)
    // await page.locator('#email').fill('user@example.com');
    // await page.locator('#address').fill('123 Main St');
    
    // Step 2: Fill payment form (INSIDE iframe)
    // const paymentFrame = page.frameLocator('[title="Stripe"]');
    // 
    // await paymentFrame.locator('input[placeholder="Card number"]')
    //   .fill('4242 4242 4242 4242');
    // 
    // await paymentFrame.locator('input[placeholder="MM / YY"]')
    //   .fill('12 / 25');
    // 
    // await paymentFrame.locator('input[placeholder="CVC"]')
    //   .fill('123');
    
    // Step 3: Submit outside iframe
    // await page.locator('button#pay').click();
    
    // Step 4: Verify success (main page)
    // await expect(page.locator('text=Payment successful')).toBeVisible();
    
    console.log('✓ Real-world iframe scenario demonstrated');
  });
});

// ════════════════════════════════════════════════════════════════════════════
// SUMMARY & CHEAT SHEET
// ════════════════════════════════════════════════════════════════════════════

/**
 * IFRAME & MULTITAB QUICK REFERENCE:
 * 
 * IFRAMES:
 * page.frameLocator('selector').locator('elem').click()
 * page.frameLocator('id=payment').locator('button').click()
 * 
 * NESTED IFRAMES:
 * page.frameLocator('outer').frameLocator('inner').locator('btn').click()
 * 
 * DYNAMIC IFRAMES:
 * await page.locator('iframe').waitFor()
 * then use frameLocator()
 * 
 * NEW TAB:
 * const [newPage] = await Promise.all([
 *   context.waitForEvent('page'),
 *   page.click('a[target="_blank"]')
 * ]);
 * 
 * TAB SWITCHING:
 * const pages = context.pages();
 * await pages[1].bringToFront();
 * 
 * YOU ARE NOW READY FOR LEVEL 5: DATA HANDLING!
 */
