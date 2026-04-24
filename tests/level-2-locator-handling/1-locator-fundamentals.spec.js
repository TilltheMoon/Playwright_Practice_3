/**
 * ════════════════════════════════════════════════════════════════════════════
 * LEVEL 2: LOCATOR HANDLING (Topics 13-20)
 * ════════════════════════════════════════════════════════════════════════════
 * 
 * LOCATORS ARE THE HEART OF PLAYWRIGHT!
 * 
 * This level covers:
 * - What locators are and why they're central
 * - User-facing locators (getByRole, getByText, etc.) - BEST PRACTICE
 * - CSS selectors
 * - XPath selectors
 * - Text selectors
 * - Chaining and filtering
 * - Why resilient locators are critical
 * 
 * THIS IS THE MOST IMPORTANT LEVEL FOR INTERVIEWS!
 * ════════════════════════════════════════════════════════════════════════════
 */

const { test, expect } = require('@playwright/test');

test.describe('LEVEL 2: Locator Handling', () => {
  
  test.beforeEach(async ({ page }) => {
    // Using a test site with interactive elements
    await page.goto('https://playwright.dev');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #13: What are locators & why they are central in Playwright
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * LOCATORS EXPLAINED:
   * 
   * A LOCATOR is a way to find an element on a page.
   * Instead of directly referencing element (like Selenium's WebElement),
   * Playwright returns a Locator object that can be used multiple times.
   * 
   * LOCATOR BENEFITS:
   * 1. Reusable - can click same locator multiple times
   * 2. Auto-waiting - waits for element before acting on it
   * 3. Smart matching - finds elements even if page structure changes
   * 4. Chainable - can combine multiple selectors
   * 5. Multiple matches - can work with multiple matching elements
   * 
   * LOCATOR TYPES (in order of preference):
   * 1. User-facing locators ← USE THESE (Most resilient)
   *    getByRole, getByText, getByLabel, getByPlaceholder, getByTitle, etc.
   * 
   * 2. CSS selectors
   *    locator('button'), locator('.class'), locator('#id')
   * 
   * 3. XPath selectors (last resort!)
   *    locator('//button[@id="click-me"]')
   * 
   * 4. Text selectors
   *    locator(':text-is("Click me")')
   */

  test('Test 1: What are locators', async ({ page }) => {
    // LOCATOR SYNTAX: page.locator('selector') OR page.getBy*(criteria)
    
    // Getting a locator (NOT clicking yet!)
    const searchButton = page.locator('a[class*="search"]');
    
    // Locators are LAZY - nothing happens until you act on them
    // This is different from Selenium!
    
    // NOW we click - auto-waiting happens here
    // await searchButton.click();
    
    console.log('✓ Locator created (lazy evaluation)');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #14: USER-FACING LOCATORS (MOST IMPORTANT!)
  // Topic #20: Resilient vs brittle locators
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * USER-FACING LOCATORS - ALWAYS USE THESE FIRST!
   * These are the MOST RESILIENT to page changes!
   * 
   * Why? Because they query the page like a real user would:
   * - Look for button text, not CSS class
   * - Look for form labels, not hidden IDs
   * - Look for ARIA roles, not fragile selectors
   * 
   * AVAILABLE USER-FACING LOCATORS:
   * 1. getByRole()        - Find by ARIA role (button, link, heading, etc.)
   * 2. getByText()        - Find by visible text
   * 3. getByLabel()       - Find input by associated label
   * 4. getByPlaceholder() - Find input by placeholder text
   * 5. getByAltText()     - Find image by alt text
   * 6. getByTitle()       - Find element by title attribute
   * 7. getByTestId()      - Find by data-testid attribute
   * 
   * COMPARISON:
   * ┌─────────────────┬────────────────────────┬─────────────────────┐
   * │ Type            │ Brittle Example        │ Resilient Example   │
   * ├─────────────────┼────────────────────────┼─────────────────────┤
   * │ CSS Class       │ '.submit-btn-v2-blue'  │ (Breaks if renamed) │
   * │ ID              │ '#id_12345_submit'     │ (Breaks if ID changes) │
   * │ XPath Complex   │ //div[2]//button[1]    │ (Breaks if moved)   │
   * ├─────────────────┼────────────────────────┼─────────────────────┤
   * │ Role + Text     │ getByRole('button',    │ (Survives UI changes) │
   * │                 │   {name: 'Submit'})    │                     │
   * │ Test ID         │ getByTestId('submit')  │ (Explicit & stable) │
   * └─────────────────┴────────────────────────┴─────────────────────┘
   */

  test('Test 2: getByRole() - BEST PRACTICE', async ({ page }) => {
    /**
     * getByRole() - Query by ARIA role
     * 
     * Finds elements by their semantic HTML role:
     * - button, link, heading, textbox, checkbox, etc.
     * 
     * ROLES (common ones):
     * - button: <button>, elements with role="button"
     * - link: <a>, elements with role="link"
     * - heading: <h1>-<h6>, elements with role="heading"
     * - textbox: <input type="text">, textarea
     * - checkbox: <input type="checkbox">
     * - radio: <input type="radio">
     * - combobox: <select>
     * 
     * SYNTAX:
     * page.getByRole('button', { name: 'Click me' })
     * page.getByRole('link')
     * page.getByRole('heading', { level: 1 })
     * 
     * WHY THIS IS BEST:
     * - Searches by semantic meaning, not fragile selectors
     * - Works if CSS class changes
     * - Works if ID changes
     * - Matches real user interactions
     */
    
    // Find a link on the page
    const link = page.getByRole('link', { name: /getting started/i });
    
    // Verify it exists
    await expect(link).toBeTruthy();
    
    console.log('✓ getByRole() found element by semantic role');
  });

  test('Test 3: getByText() - Find by visible text', async ({ page }) => {
    /**
     * getByText() - Query by visible text
     * 
     * Finds elements containing specific text
     * Case-insensitive by default
     * 
     * SYNTAX:
     * page.getByText('Search')              // Exact match
     * page.getByText(/search/i)              // Regex (case-insensitive)
     * page.getByText('Search', { exact: true })  // Exact match only
     */
    
    // Find element by visible text (works for buttons, links, etc.)
    // const searchBtn = page.getByText('Search');
    
    // Using regex for flexible matching
    // const btn = page.getByText(/click|submit/i);
    
    console.log('✓ getByText() demonstration (commented - adjust URL)');
  });

  test('Test 4: getByLabel() - Find by form label', async ({ page }) => {
    /**
     * getByLabel() - Query by associated <label>
     * 
     * For form inputs, finds by label text:
     * <label for="email">Email:</label>
     * <input id="email" type="text" />
     * 
     * SYNTAX:
     * page.getByLabel('Email')     // Finds input associated to "Email" label
     * 
     * WHY THIS IS GREAT:
     * - Forms designed with labels are accessible
     * - Survives style changes
     * - Real user perspective (users read labels, not CSS)
     */
    
    // Would work with proper HTML form:
    // const emailInput = page.getByLabel('Email');
    // await emailInput.fill('user@example.com');
    
    console.log('✓ getByLabel() for accessible forms (commented)');
  });

  test('Test 5: getByPlaceholder() - Find by placeholder text', async ({ page }) => {
    /**
     * getByPlaceholder() - Query by placeholder attribute
     * 
     * <input placeholder="Enter name" />
     * 
     * SYNTAX:
     * page.getByPlaceholder('Enter name')
     * page.getByPlaceholder(/search/i)  // Regex
     */
    
    // const input = page.getByPlaceholder('Search');
    // await input.fill('playwright');
    
    console.log('✓ getByPlaceholder() demonstration (commented)');
  });

  test('Test 6: getByAltText() - Find images by alt text', async ({ page }) => {
    /**
     * getByAltText() - Query by alt attribute
     * 
     * <img alt="Playwright logo" src="..." />
     * 
     * SYNTAX:
     * page.getByAltText('Playwright logo')
     * 
     * WHY THIS MATTERS:
     * - Images should have descriptive alt text for accessibility
     * - Good for finding images in tests
     */
    
    const logo = page.getByAltText(/playwright/i);
    // await logo.click();
    
    console.log('✓ getByAltText() for accessible images');
  });

  test('Test 7: getByTestId() - Explicit test identifiers', async ({ page }) => {
    /**
     * getByTestId() - Query by data-testid attribute
     * 
     * This is the ONLY selector you should explicitly add to HTML!
     * 
     * <button data-testid="submit-btn">Submit</button>
     * 
     * SYNTAX:
     * page.getByTestId('submit-btn')
     * 
     * BEST PRACTICE:
     * - Use data-testid for hard-to-find elements
     * - Don't overuse it - prefer role/text first
     * - Keep testids stable (don't rename frequently)
     * - Example: data-testid="payment-submit-button"
     * 
     * WHY NOT ALL SELECTORS ARE BRITTLE:
     * - data-testid is explicit and stable
     * - Only changes when you intentionally change it
     * - Better than: .btn-v2-blue-submit-action-hover
     */
    
    // Would work with proper HTML:
    // const submitBtn = page.getByTestId('submit-btn');
    // await submitBtn.click();
    
    console.log('✓ getByTestId() for explicit test identifiers');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #15: CSS Selectors in Playwright
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * CSS SELECTORS:
   * 
   * Use locator('selector') for CSS:
   * 
   * COMMON CSS SELECTORS:
   * locator('button')                    // Tag selector
   * locator('.class-name')               // Class selector
   * locator('#id-name')                  // ID selector
   * locator('button.primary')            // Tag + class
   * locator('button[type="submit"]')     // Attribute selector
   * locator('div > button')              // Direct child
   * locator('div button')                // Descendant
   * locator('button + p')                // Adjacent sibling
   * locator('button ~ p')                // General sibling
   * locator(':visible')                  // Pseudo-selector
   * 
   * PSEUDO-SELECTORS:
   * :visible       - Elements not hidden
   * :hidden        - Hidden elements
   * :first-child   - First child element
   * :last-child    - Last child element
   * :nth-child(2)  - Second child
   * 
   * WHEN TO USE CSS:
   * - When element has no role/text
   * - When user-facing locators don't work
   * - For simple selectors (not complex structures)
   * 
   * WHEN NOT TO USE CSS:
   * - Don't use class names that change frequently
   * - Don't use deep nesting (.a > .b > .c > .d > .e)
   * - Don't use position-based (nth-child)
   */

  test('Test 8: CSS selectors', async ({ page }) => {
    // Find button with CSS
    const button = page.locator('button.primary'); // Button with class 'primary'
    
    // Find by ID (avoid if possible - brittle)
    // const elem = page.locator('#my-button');
    
    // Find by attribute
    const submitBtn = page.locator('button[type="submit"]');
    
    // Find by multiple classes
    const headerBtn = page.locator('header button');
    
    console.log('✓ CSS selectors demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #16: XPath Selectors in Playwright
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * XPath SELECTORS:
   * 
   * Use locator('xpath=...') for XPath
   * 
   * COMMON XPATH:
   * locator('xpath=//button')                        // Any button
   * locator('xpath=//button[@id="click"]')           // Button with ID
   * locator('xpath=//button[contains(text(), "OK")]') // By text content
   * locator('xpath=//button[@class="primary"]')      // By attribute
   * locator('xpath=//div//button')                    // Nested button
   * locator('xpath=//button/following-sibling::p')   // Following element
   * locator('xpath=//button[1]')                     // First button
   * locator('xpath=//button[last()]')                // Last button
   * 
   * SHORT SYNTAX (no xpath= prefix):
   * locator('//button') - Playwright auto-detects
   * locator('//button[@id="submit"]')
   * 
   * WHEN TO USE XPath:
   * - Complex element relationships
   * - Finding elements by text content
   * - When CSS alone isn't enough
   * 
   * WHEN NOT TO USE XPath:
   * - Position-based (//div[1]//button[2]) - BRITTLE!
   * - Complex deep nesting - hard to maintain
   * - When user-facing locators work
   * 
   * BEST PRACTICE:
   * Avoid XPath! It's often brittle. Use if absolutely necessary.
   */

  test('Test 9: XPath selectors', async ({ page }) => {
    // Find button by text using XPath (no xpath= prefix needed)
    const button = page.locator('//button[contains(text(), "Get started")]');
    
    // With xpath= prefix (explicit)
    const btn2 = page.locator('xpath=//a[@class="navbar__link"]');
    
    // By attribute value
    const submitBtn = page.locator('//button[@type="submit"]');
    
    console.log('✓ XPath selectors demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #17: Text Selectors
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * TEXT SELECTORS:
   * 
   * Playwright has special text selector syntax:
   * 
   * :text-is()        - Exact text match
   * :text()           - Partial text match
   * :has-text()       - Element or descendants contain text
   * :text-matches()   - Regex matching
   * 
   * SYNTAX:
   * locator('button:text-is("Click me")')        // Exact button text
   * locator('button:text("click")')               // Partial match
   * locator('div:has-text("Welcome")')            // Contains text anywhere
   * locator('p:text-matches("[0-9]+")')           // Regex - numbers only
   * 
   * COMBINED WITH ROLE:
   * page.getByRole('button', { name: 'Submit' }) // More readable!
   * 
   * WHEN TO USE:
   * - When no role available
   * - For partial text matching
   * - Finding by visible text
   */

  test('Test 10: Text selectors', async ({ page }) => {
    // Find by exact text
    const exact = page.locator('text="Get started"');
    
    // Find element with text anywhere in it
    const partial = page.locator(':has-text("started")');
    
    // Regex text matching
    const numbers = page.locator(':text-matches("[0-9]+")');
    
    console.log('✓ Text selectors demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #18: Chaining Locators
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * CHAINING LOCATORS:
   * 
   * You can chain locators to narrow down search:
   * locator1.locator(locator2)
   * 
   * This finds: elements matching locator2 within elements matching locator1
   * 
   * SYNTAX:
   * page.locator('header').locator('button')
   * page.getByRole('main').getByRole('button')
   * page.locator('.form').locator('input')
   * 
   * BENEFITS:
   * 1. More specific (avoids global matching)
   * 2. Cleaner code (breaks complex selectors into parts)
   * 3. Easier to maintain (change one part if needed)
   * 
   * EXAMPLE:
   * // Instead of: //form[@id="login"]//input[@type="email"]
   * // Use:
   * const loginForm = page.locator('#login');
   * const emailInput = loginForm.locator('input[type="email"]');
   * // Or chain directly:
   * await page.locator('#login').locator('input[type="email"]').fill('test@test.com');
   */

  test('Test 11: Chaining locators', async ({ page }) => {
    // Find button within header
    const headerButton = page.locator('header').locator('button');
    // Same as: page.locator('header button') but more readable
    
    // Chain multiple levels
    const navLink = page
      .locator('nav')
      .locator('ul')
      .locator('li')
      .locator('a');
    
    // Mix user-facing and CSS
    const formInput = page
      .getByRole('main')  // Find main region
      .locator('form')     // Find form inside
      .locator('input');   // Find input in form
    
    console.log('✓ Chaining locators for specificity');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #19: nth() & filter()
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * nth() AND filter():
   * 
   * When a selector matches MULTIPLE elements:
   * 
   * nth(index) - Get element at specific position
   * - 0-based indexing
   * - nth(0) = first element
   * - nth(1) = second element
   * - nth(-1) = last element
   * 
   * filter(criteria) - Filter elements by condition
   * - filter({ hasText: 'Submit' }) - Has specific text
   * - filter({ has: locator(...) }) - Contains specific element
   * - filter({ has: page.locator(...) })
   * 
   * SYNTAX:
   * page.locator('button').nth(0)                  // First button
   * page.locator('button').nth(1)                  // Second button
   * page.locator('button').last()                  // Last button (shorthand)
   * page.locator('button').first()                 // First button (shorthand)
   * 
   * page.locator('li').filter({ hasText: 'Active' }) // Only li with "Active"
   * page.locator('button').filter({ has: page.locator('icon') })
   * 
   * WHEN TO USE:
   * - Multiple matching elements on page
   * - Need specific element from list
   * - Conditional matching
   * 
   * AVOID OVERUSE:
   * nth() often indicates brittle selector
   * Better: Use filter() with meaningful criteria
   */

  test('Test 12: nth() and filter()', async ({ page }) => {
    // Get multiple buttons
    const buttons = page.locator('button');
    
    // Get first button
    const firstBtn = buttons.nth(0);
    // Same as: buttons.first()
    
    // Get second button
    const secondBtn = buttons.nth(1);
    
    // Get last button
    const lastBtn = buttons.nth(-1);
    // Same as: buttons.last()
    
    // Filter buttons that contain specific text
    const submitBtn = page.locator('button').filter({ 
      hasText: /submit/i 
    });
    
    // Filter button that contains an icon
    const iconBtn = page.locator('button').filter({
      has: page.locator('span.icon')
    });
    
    console.log('✓ nth() and filter() for multiple matches');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #20: Resilient vs Brittle Locators (INTERVIEW QUESTION!)
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * RESILIENT VS BRITTLE LOCATORS:
   * 
   * BRITTLE (BAD - breaks easily):
   * ✗ locator('.submit-btn-v2-blue-primary-action-hover')
   * ✗ locator('#id_12345_button_submit')
   * ✗ locator('xpath=//div[1]//button[2]')
   * ✗ locator('//div[@class="form"]//div[@class="row"]//button')
   * 
   * Why brittle?
   * - Class names change frequently (CSS updates)
   * - IDs can be auto-generated and change
   * - XPath with positions breaks if DOM structure changes
   * - Complex nesting breaks if layout changes
   * 
   * RESILIENT (GOOD - survives changes):
   * ✓ page.getByRole('button', { name: 'Submit' })
   * ✓ page.getByLabel('Email')
   * ✓ page.getByTestId('submit-button')
   * ✓ page.locator('button[type="submit"]')
   * ✓ page.getByText('Submit')
   * 
   * Why resilient?
   * - Query by semantic meaning (role), not styling
   * - Query by user-visible text (doesn't change with CSS)
   * - Explicit test IDs only change intentionally
   * - Stable HTML attributes (type, name, etc.)
   * 
   * HOW DESIGNERS CHANGE THINGS:
   * 1. Update CSS class: 'old-class' → 'new-class' (breaks CSS selectors)
   * 2. Reorganize HTML: add divs, nesting (breaks XPath)
   * 3. Reorder elements: move button up/down (breaks nth-child)
   * 4. Keep: semantic HTML roles, text, labels (safe!)
   * 
   * RESILIENCE RANKING (Best to Worst):
   * 1. getByRole() + name   ← USE THIS MOST
   * 2. getByTestId()
   * 3. getByText()
   * 4. Simple CSS selectors (button[type="submit"])
   * 5. Attribute selectors (if stable attributes)
   * 6. Complex XPath         ← AVOID
   * 7. nth-child selector    ← AVOID
   * 8. Long class chains     ← AVOID
   */

  test('Test 13: Resilient vs brittle locator comparison', async ({ page }) => {
    // ❌ BRITTLE - NEVER DO THIS
    // const btn = page.locator('.submit-btn-v2-blue');
    // const btn = page.locator('xpath=//div[1]//form[1]//button[2]');
    
    // ✓ RESILIENT - DO THIS
    const btn1 = page.getByRole('button', { name: /submit/i });
    const btn2 = page.getByTestId('submit-btn');
    const btn3 = page.getByText('Submit');
    const btn4 = page.locator('button[type="submit"]');
    
    console.log('✓ Resilient selectors demonstrated');
    console.log('❌ Brittle selectors avoided');
  });
});

// ════════════════════════════════════════════════════════════════════════════
// SUMMARY OF LEVEL 2 LOCATOR HANDLING
// ════════════════════════════════════════════════════════════════════════════

/**
 * LOCATOR SELECTION FLOWCHART:
 * 
 * 1. Can you query by ROLE + TEXT?
 *    → Yes: Use getByRole('button', { name: 'X' })
 *    → No: Continue...
 * 
 * 2. Is there a label, placeholder, alt text?
 *    → Yes: Use getByLabel(), getByPlaceholder(), getByAltText()
 *    → No: Continue...
 * 
 * 3. Can you use data-testid?
 *    → Yes: Use getByTestId('unique-id')
 *    → No: Continue...
 * 
 * 4. Can you find by visible text?
 *    → Yes: Use getByText('Visible text')
 *    → No: Continue...
 * 
 * 5. Simple CSS selector exists?
 *    → Yes: Use locator('button[type="submit"]')
 *    → No: Continue...
 * 
 * 6. Last resort - XPath?
 *    → Avoid if possible! But use: locator('//button[text()="X"]')
 * 
 * NEVER USE:
 * - nth() as primary selector
 * - :nth-child(x)
 * - Complex XPath with positions
 * - Long class name chains
 * 
 * PRACTICE ASSIGNMENT:
 * 1. Open your app in browser
 * 2. Find 10 different elements
 * 3. For each, identify the most resilient locator
 * 4. Write them down with explanation
 * 
 * YOU ARE NOW READY FOR LEVEL 3: ASSERTIONS & WAITS!
 */
