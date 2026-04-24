/**
 * ════════════════════════════════════════════════════════════════════════════
 * LEVEL 6: FIXTURES, HOOKS & PAGE OBJECTS (Topics 43-48 + POM)
 * ════════════════════════════════════════════════════════════════════════════
 * 
 * Fixtures = Dependency injection for tests
 * Hooks = Setup/teardown logic
 * POM = Organizing tests with Page Objects
 * 
 * This level covers:
 * - Built-in fixtures (page, browser, context, browserName)
 * - Custom fixtures
 * - Fixtures vs beforeEach hooks
 * - Fixture isolation
 * - Configuration
 * - Page Object Model pattern
 * ════════════════════════════════════════════════════════════════════════════
 */

const { test, expect } = require('@playwright/test');

// ──────────────────────────────────────────────────────────────────────────
// TOPIC #43: Built-in Fixtures
// ──────────────────────────────────────────────────────────────────────────

/**
 * FIXTURES EXPLAINED:
 * Fixtures = Reusable test dependencies
 * Provide objects/data to tests
 * Like function parameters
 * Playwright manages setup and teardown
 * 
 * BUILT-IN FIXTURES:
 * 
 * page - The browser page object
 * browser - Browser instance
 * browserName - Which browser ('chromium', 'firefox', 'webkit')
 * context - Browser context (isolated session)
 * request - HTTP client for API testing
 * 
 * SYNTAX - Just declare as parameters:
 * test('My test', async ({ page, browser, browserName, context }) => {
 *   // Use fixtures
 *   await page.goto('https://example.com');
 *   console.log(\Running on \\);
 * });
 * 
 * FIXTURE LIFECYCLE:
 * 1. Test starts
 * 2. Fixtures created (page, context, browser)
 * 3. Test code runs
 * 4. Test finishes
 * 5. Fixtures cleaned up (closed automatically)
 * 
 * BENEFITS:
 * - Automatic setup/cleanup
 * - Clean test code (no manual browser.launch())
 * - Isolation (each test gets fresh fixtures)
 * - Reusable across tests
 */

test('Test 1: Built-in fixtures - page', async ({ page }) => {
  // page fixture = browser page object
  // Automatically created before test
  // Automatically closed after test
  
  await page.goto('https://example.com');
  
  const title = await page.title();
  expect(title).toBeTruthy();
  
  console.log('✓ page fixture demonstrated');
});

test('Test 2: Built-in fixtures - browser and browserName', async ({ 
  page, 
  browser, 
  browserName 
}) => {
  // browser fixture = browser instance
  // browserName fixture = name of browser running test
  
  console.log(`Running on: ${browserName}`);
  
  // Access browser properties
  const version = await browser.version();
  console.log(`Browser version: ${version}`);
  
  // Get all contexts
  const contexts = browser.contexts();
  console.log(`Contexts: ${contexts.length}`);
});

test('Test 3: Built-in fixtures - context', async ({ context, page }) => {
  // context fixture = browser context (session)
  // Same as browser.newContext()
  // Contains cookies, storage, etc.
  
  // Add cookies to context
  await context.addCookies([
    { name: 'test', value: 'value', url: 'https://example.com' }
  ]);
  
  // Get cookies
  const cookies = await context.cookies();
  console.log(`Cookies: ${JSON.stringify(cookies)}`);
});

test('Test 4: Built-in fixtures - request (API testing)', async ({ request }) => {
  // request fixture = HTTP client for API calls
  // For making HTTP requests (Topic #49: API testing)
  
  // const response = await request.get('https://api.example.com/users');
  // const data = await response.json();
  
  console.log('✓ request fixture for API testing');
});

// ──────────────────────────────────────────────────────────────────────────
// TOPIC #44: Custom Fixtures
// Topic #45: Fixtures vs beforeEach hooks
// ──────────────────────────────────────────────────────────────────────────

/**
 * CUSTOM FIXTURES:
 * Create reusable test dependencies
 * More powerful than beforeEach hooks
 * 
 * WHY CUSTOM FIXTURES?
 * 
 * beforeEach hook:
 * - Runs before each test
 * - Setup code inline
 * - Hard to reuse
 * - No cleanup guarantee
 * 
 * Custom fixture:
 * - Defined once, reused everywhere
 * - Automatic setup/cleanup
 * - Dependency injection
 * - Cleaner test code
 * 
 * COMMON CUSTOM FIXTURES:
 * 1. loggedInPage - Page with user logged in
 * 2. testData - Common test data
 * 3. api - API client wrapper
 * 4. admin - Admin page
 * 5. database - DB connection
 * 
 * SYNTAX:
 * const test = base.extend({
 *   loggedInPage: async ({ page }, use) => {
 *     // SETUP
 *     await page.goto('https://example.com/login');
 *     await page.fill('#email', 'user@test.com');
 *     await page.fill('#password', 'password123');
 *     await page.click('button:has-text("Login")');
 *     await page.waitForURL('https://example.com/dashboard');
 *     
 *     // USE - pass to test
 *     await use(page);
 *     
 *     // CLEANUP
 *     await page.goto('https://example.com/logout');
 *   }
 * });
 * 
 * USE IN TEST:
 * test('Protected page', async ({ loggedInPage }) => {
 *   // loggedInPage is already logged in!
 *   await expect(loggedInPage.locator('text=Welcome')).toBeVisible();
 * });
 */

// Define custom fixtures
const { test: baseTest } = require('@playwright/test');

const test2 = baseTest.extend({
  // Custom fixture: loggedInPage
  loggedInPage: async ({ page }, use) => {
    // SETUP: Login before test
    console.log('  [Setup] Logging in...');
    await page.goto('https://example.com/login');
    // (In real tests, fill form and login)
    // await page.locator('#email').fill('user@test.com');
    // await page.locator('#password').fill('password123');
    // await page.locator('button:has-text("Login")').click();
    // await page.waitForURL('https://example.com/dashboard');
    
    // PROVIDE to test
    await use(page);
    
    // CLEANUP: After test finishes
    console.log('  [Cleanup] Logging out...');
    // await page.goto('https://example.com/logout');
  },
  
  // Custom fixture: testData
  testData: async ({}, use) => {
    // SETUP: Create test data
    const data = {
      users: [
        { email: 'user1@test.com', name: 'User One' },
        { email: 'user2@test.com', name: 'User Two' }
      ],
      products: [
        { id: 1, name: 'Product A', price: 10 },
        { id: 2, name: 'Product B', price: 20 }
      ]
    };
    
    // PROVIDE to test
    await use(data);
    
    // CLEANUP: Clean up data (if needed)
    console.log('  [Cleanup] Test data cleaned');
  }
});

test2('Test 5: Custom fixture - loggedInPage', async ({ loggedInPage }) => {
  // loggedInPage = already logged in!
  // No login code needed in test
  
  // Test assumes we're already on dashboard
  // await expect(loggedInPage.locator('text=Dashboard')).toBeVisible();
  
  console.log('✓ Custom loggedInPage fixture used');
});

test2('Test 6: Custom fixture - testData', async ({ testData, page }) => {
  // testData = pre-defined test data
  
  console.log(`Users: ${testData.users.length}`);
  console.log(`Products: ${testData.products.length}`);
  
  // Use test data in test
  const firstUser = testData.users[0];
  console.log(`First user: ${testData.users[0].name}`);
  
  console.log('✓ Custom testData fixture used');
});

test2('Test 7: Multiple custom fixtures together', async ({ 
  loggedInPage, 
  testData 
}) => {
  // Use multiple fixtures in same test
  
  console.log('✓ Both loggedInPage and testData available');
  console.log(`Testing with user: ${testData.users[0].name}`);
});

// ──────────────────────────────────────────────────────────────────────────
// FIXTURES VS HOOKS - COMPARISON
// ──────────────────────────────────────────────────────────────────────────

test.describe('Fixtures vs beforeEach Hooks', () => {
  
  // ❌ OLD WAY - beforeEach hook
  test.describe('Using beforeEach hook', () => {
    let page;
    
    test.beforeEach(async ({ browser }) => {
      page = await browser.newPage();
      await page.goto('https://example.com');
      // Manual setup
    });
    
    test.afterEach(async () => {
      // Manual cleanup
      await page.close();
    });
    
    test('Test with beforeEach', async () => {
      // Have to remember to use page from beforeEach
      // No type safety
      const title = await page.title();
      expect(title).toBeTruthy();
    });
  });
  
  // ✓ NEW WAY - Fixtures
  test.describe('Using fixtures (better)', () => {
    test('Test with fixture', async ({ page }) => {
      // page injected automatically
      // Setup/cleanup handled by Playwright
      // Type-safe
      // Cleaner code
      
      await page.goto('https://example.com');
      const title = await page.title();
      expect(title).toBeTruthy();
    });
  });
});

// ──────────────────────────────────────────────────────────────────────────
// TOPIC #46: Fixture Isolation
// ──────────────────────────────────────────────────────────────────────────

/**
 * FIXTURE ISOLATION:
 * Each test gets fresh fixtures
 * Tests don't interfere with each other
 * 
 * EXAMPLE:
 * Test 1: Creates fixture
 * Test 2: Gets fresh copy of fixture (not Test 1's copy)
 * Test 3: Gets fresh copy
 * 
 * LIFECYCLE:
 * test-start → fixture-create → test-run → fixture-cleanup → test-end
 * test-start → fixture-create → test-run → fixture-cleanup → test-end
 * test-start → fixture-create → test-run → fixture-cleanup → test-end
 * 
 * BENEFITS:
 * - Tests are independent
 * - No state pollution
 * - Parallel tests don't interfere
 * - Predictable behavior
 */

test.describe('Fixture Isolation', () => {
  test('Test 1 - Gets fresh page', async ({ page }) => {
    await page.goto('https://example.com');
    await page.locator('a').first().click(); // Navigate somewhere
    
    // This page is Test 1's only
  });
  
  test("Test 2 - Gets fresh page (not Test 1's)", async ({ page }) => {
    // This page is fresh! Not affected by Test 1's navigation
    const url = page.url();
    expect(url).toBe('about:blank'); // Fresh page!
  });
});

// ──────────────────────────────────────────────────────────────────────────
// TOPIC #50: Page Object Model (POM) Pattern
// ──────────────────────────────────────────────────────────────────────────

/**
 * PAGE OBJECT MODEL (POM):
 * Organize page interactions into reusable classes
 * One class per page
 * All selectors and actions in one place
 * 
 * BENEFITS:
 * 1. Maintainability - change selector once
 * 2. Reusability - all tests use same page object
 * 3. Readability - descriptive method names
 * 4. Reduced duplication - no selector repetition
 * 5. Scalability - easy to add new pages
 * 
 * ANATOMY OF PAGE OBJECT:
 * class LoginPage {
 *   constructor(page) { this.page = page; }
 *   
 *   // SELECTORS
 *   async getEmailInput() { return this.page.locator('#email'); }
 *   
 *   // ACTIONS
 *   async login(email, password) {
 *     await this.getEmailInput().fill(email);
 *     await this.page.locator('#password').fill(password);
 *     await this.page.locator('button:has-text("Login")').click();
 *   }
 *   
 *   // ASSERTIONS
 *   async verifyLoginSuccess() {
 *     await expect(this.page).toHaveURL('/dashboard');
 *   }
 * }
 * 
 * USAGE:
 * const loginPage = new LoginPage(page);
 * await loginPage.login('user@test.com', 'password123');
 * await loginPage.verifyLoginSuccess();
 */

// Example Page Object
class LoginPage {
  constructor(page) {
    this.page = page;
  }
  
  // Selectors (private - not exposed to tests)
  getEmailInput() {
    return this.page.locator('input#email');
  }
  
  getPasswordInput() {
    return this.page.locator('input#password');
  }
  
  getLoginButton() {
    return this.page.getByRole('button', { name: 'Login' });
  }
  
  // Actions (public - used in tests)
  async goto() {
    await this.page.goto('https://example.com/login');
  }
  
  async login(email, password) {
    await this.getEmailInput().fill(email);
    await this.getPasswordInput().fill(password);
    await this.getLoginButton().click();
  }
  
  async verifyLoginSuccess() {
    await expect(this.page).toHaveURL('/dashboard');
  }
  
  async verifyLoginFailed() {
    await expect(this.page.locator('text=Invalid credentials')).toBeVisible();
  }
}

class DashboardPage {
  constructor(page) {
    this.page = page;
  }
  
  async verifyWelcomeMessage(userName) {
    await expect(this.page.locator(`text=Welcome, ${userName}`)).toBeVisible();
  }
  
  async logout() {
    await this.page.getByRole('button', { name: 'Logout' }).click();
  }
}

test.describe('Page Object Model Pattern', () => {
  test('Test 8: Login with POM', async ({ page }) => {
    // Create page object
    const loginPage = new LoginPage(page);
    
    // Use page object (clean, readable, maintainable!)
    await loginPage.goto();
    await loginPage.login('user@example.com', 'password123');
    await loginPage.verifyLoginSuccess();
    
    console.log('✓ POM pattern - login flow');
  });
  
  test('Test 9: Dashboard with POM', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);
    
    // Page object handles selector and assertions
    // await dashboardPage.verifyWelcomeMessage('John');
    
    console.log('✓ POM pattern - dashboard page');
  });
  
  test('Test 10: Multi-page flow with POM', async ({ page }) => {
    // Flow: Login → Dashboard → Logout
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    
    await loginPage.goto();
    await loginPage.login('admin@example.com', 'admin123');
    // await dashboardPage.verifyWelcomeMessage('Admin');
    // await dashboardPage.logout();
    
    console.log('✓ POM pattern - complete user flow');
  });
});

// ──────────────────────────────────────────────────────────────────────────
// BONUS: POM BEST PRACTICES
// ──────────────────────────────────────────────────────────────────────────

/**
 * POM ANTI-PATTERNS (WHAT NOT TO DO):
 * 
 * ❌ Exposing selectors:
 * class MyPage {
 *   emailSelector = '#email';  // WRONG!
 * }
 * 
 * ✓ Hide selectors:
 * class MyPage {
 *   getEmail() { return this.page.locator('#email'); }  // RIGHT!
 * }
 * 
 * ❌ Mixing UI and assertions:
 * class MyPage {
 *   async clickLogin() {
 *     await this.page.click('button');
 *     await expect(...).toBeVisible();  // WRONG!
 *   }
 * }
 * 
 * ✓ Separate actions and assertions:
 * class MyPage {
 *   async clickLogin() { ... }
 *   async verifySuccess() { ... }
 * }
 * 
 * ❌ Too much logic in page object:
 * class MyPage {
 *   async complexBusinessLogic() { ... }
 * }
 * 
 * ✓ Keep page objects focused on page:
 * class MyPage {
 *   async fillForm(...) { ... }
 *   async submit() { ... }
 * }
 * 
 * MODERN ALTERNATIVE: Screenplay Pattern
 * Page Objects → Actor → Tasks → Actions
 * More flexible than POM but more complex
 */

// ════════════════════════════════════════════════════════════════════════════
// FIXTURES & POM QUICK REFERENCE
// ════════════════════════════════════════════════════════════════════════════

/**
 * BUILT-IN FIXTURES:
 * test('name', async ({ page, browser, context, browserName, request }) => { ... })
 * 
 * CUSTOM FIXTURES:
 * const test = base.extend({
 *   loggedInPage: async ({ page }, use) => {
 *     // setup
 *     await use(page);
 *     // cleanup
 *   }
 * });
 * 
 * PAGE OBJECT:
 * class LoginPage {
 *   getEmailInput() { return this.page.locator('#email'); }
 *   async login(email, pwd) { await this.getEmailInput().fill(email); ... }
 * }
 * 
 * USE PAGE OBJECT:
 * const loginPage = new LoginPage(page);
 * await loginPage.login('user@test.com', 'password');
 * 
 * YOU ARE NOW READY FOR LEVEL 7: ADVANCED TOPICS!
 */
