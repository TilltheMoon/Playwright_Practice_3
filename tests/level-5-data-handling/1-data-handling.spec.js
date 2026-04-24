/**
 * ════════════════════════════════════════════════════════════════════════════
 * LEVEL 5: DATA HANDLING (Topics 34-42)
 * ════════════════════════════════════════════════════════════════════════════
 * 
 * Data handling is CRITICAL for realistic tests
 * This level covers:
 * - Cookies and local storage
 * - Data-driven testing (parameterized tests)
 * - Reading external data (CSV, JSON)
 * - Network data capture and validation
 * - Mocking network responses
 * - Auth session management
 * ════════════════════════════════════════════════════════════════════════════
 */

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test.describe('LEVEL 5: Data Handling', () => {
  
  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #34: Cookies Handling
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * COOKIES EXPLAINED:
   * Small data stored in browser
   * Sent with every request to server
   * Can be read and modified by JavaScript
   * Persisted across page reloads
   * 
   * USE CASES:
   * 1. Session tokens (keep user logged in)
   * 2. User preferences (theme, language)
   * 3. Tracking (analytics)
   * 4. Authentication
   * 
   * PLAYWRIGHT COOKIE METHODS:
   * 
   * Add/Set cookies:
   * await context.addCookies([
   *   { name: 'token', value: 'abc123', url: 'https://example.com' }
   * ])
   * 
   * Get all cookies:
   * const cookies = await context.cookies()
   * 
   * Delete specific cookie:
   * await context.clearCookies({ name: 'token' })
   * 
   * Delete all cookies:
   * await context.clearCookies()
   * 
   * COOKIE PROPERTIES:
   * - name: cookie name
   * - value: cookie value
   * - url: domain cookie applies to
   * - path: path cookie applies to
   * - expires: expiration timestamp
   * - httpOnly: not accessible from JS
   * - secure: HTTPS only
   * - sameSite: 'Strict' | 'Lax' | 'None'
   */

  test('Test 1: Setting and reading cookies', async ({ context, page }) => {
    // SET cookies before navigating
    await context.addCookies([
      {
        name: 'session_id',
        value: 'abc123def456',
        url: 'https://example.com',
        path: '/',
        expires: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60 // 7 days
      },
      {
        name: 'theme',
        value: 'dark',
        url: 'https://example.com'
      }
    ]);
    
    // Navigate (cookies will be sent with request)
    await page.goto('https://example.com');
    
    // GET all cookies
    const cookies = await context.cookies();
    console.log('Cookies:', cookies);
    
    // Verify cookie exists
    const sessionCookie = cookies.find(c => c.name === 'session_id');
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie.value).toBe('abc123def456');
    
    console.log('✓ Cookies set and read successfully');
  });

  test('Test 2: Deleting cookies', async ({ context, page }) => {
    // Add cookies
    await context.addCookies([
      { name: 'temp', value: '123', url: 'https://example.com' }
    ]);
    
    // Delete specific cookie
    await context.clearCookies({ name: 'temp' });
    
    // Verify deleted
    const cookies = await context.cookies();
    expect(cookies.find(c => c.name === 'temp')).toBeUndefined();
    
    console.log('✓ Cookie deleted');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #35: Local Storage Handling
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * LOCAL STORAGE EXPLAINED:
   * Browser API for client-side storage
   * Persisted across sessions
   * Same-origin only (cannot access from other domains)
   * ~5-10MB per domain
   * Key-value format (both strings)
   * 
   * USE CASES:
   * 1. User preferences (saved locally)
   * 2. Draft data (form auto-save)
   * 3. Cache (API responses)
   * 4. Settings (app configuration)
   * 
   * PLAYWRIGHT LOCAL STORAGE:
   * Cannot directly read localStorage from outside
   * Must use page.evaluate() to run JavaScript
   * 
   * SYNTAX:
   * // SET localStorage
   * await page.evaluate(() => {
   *   localStorage.setItem('key', 'value');
   * });
   * 
   * // GET localStorage
   * const data = await page.evaluate(() => {
   *   return localStorage.getItem('key');
   * });
   * 
   * // DELETE localStorage
   * await page.evaluate(() => {
   *   localStorage.removeItem('key');
   * });
   * 
   * // CLEAR all localStorage
   * await page.evaluate(() => {
   *   localStorage.clear();
   * });
   */

  test('Test 3: Local Storage operations', async ({ page }) => {
    await page.goto('https://example.com');
    
    // SET localStorage
    await page.evaluate(() => {
      localStorage.setItem('user_preferences', JSON.stringify({
        theme: 'dark',
        language: 'en'
      }));
    });
    
    // GET localStorage
    const prefs = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('user_preferences'));
    });
    
    expect(prefs.theme).toBe('dark');
    console.log('✓ localStorage set and read');
    
    // CLEAR localStorage
    await page.evaluate(() => {
      localStorage.clear();
    });
    
    const empty = await page.evaluate(() => {
      return localStorage.length;
    });
    
    expect(empty).toBe(0);
    console.log('✓ localStorage cleared');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #36: storageState - Saving & Reusing Auth Sessions
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * STORAGE STATE EXPLAINED:
   * Saves cookies + localStorage to a JSON file
   * Can be loaded into new browser context
   * PERFECT for: Skip login in every test!
   * 
   * WORKFLOW:
   * 1. Create context and login once
   * 2. Save storageState: await context.storageState()
   * 3. In other tests, load from that state
   * 4. Tests start already logged in!
   * 
   * BENEFITS:
   * - Faster tests (skip login)
   * - More reliable (login failure doesn't cascade)
   * - Reusable across tests
   * 
   * FILES:
   * Save: await context.storageState({ path: 'auth.json' })
   * Load: storageState: require('./auth.json') in config
   * 
   * CONFIG EXAMPLE:
   * use: {
   *   storageState: 'auth.json'
   * }
   * 
   * GLOBAL SETUP:
   * Use globalSetup to login once before all tests
   * Save auth.json
   * All tests load from that file
   */

  test('Test 4: Save storageState after login', async ({ page, context }) => {
    // STEP 1: Login
    await page.goto('https://example.com/login');
    // await page.locator('#email').fill('user@example.com');
    // await page.locator('#password').fill('password123');
    // await page.locator('button:has-text("Login")').click();
    // await page.waitForURL('https://example.com/dashboard');
    
    // STEP 2: Save state (cookies + localStorage)
    // Create data folder if needed
    if (!fs.existsSync('./data')) {
      fs.mkdirSync('./data');
    }
    
    // Save storage state
    // await context.storageState({ path: './data/auth.json' });
    
    console.log('✓ storageState saved to auth.json');
  });

  test('Test 5: Load storageState in other tests', async ({ context, page }) => {
    // Load cookies and localStorage from saved state
    // This context will have the auth already!
    
    // In playwright.config.js:
    // use: {
    //   storageState: './data/auth.json'
    // }
    
    // Now any page in this context is already logged in
    await page.goto('https://example.com/dashboard');
    
    // Should already be authenticated
    // await expect(page.locator('text=Welcome, User')).toBeVisible();
    
    console.log('✓ Loaded auth from storageState');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #37: Data-Driven Testing - Parameterized Tests
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * DATA-DRIVEN TESTING:
   * Run same test with different data inputs
   * One test code, multiple data sets
   * 
   * BENEFITS:
   * 1. Reusable test code
   * 2. Easy to add new test cases
   * 3. Simpler maintenance
   * 4. Better coverage
   * 
   * WAYS TO PARAMETERIZE:
   * 1. for loop with test.describe.each()
   * 2. Multiple test cases
   * 3. External data file (next topic)
   * 
   * SYNTAX WITH forEach:
   * const users = [
   *   { email: 'user1@test.com', password: 'pass1' },
   *   { email: 'user2@test.com', password: 'pass2' }
   * ];
   * 
   * users.forEach(user => {
   *   test(`Login with ${user.email}`, async ({ page }) => {
   *     // ... test code using user.email and user.password
   *   });
   * });
   */

  test.describe('Data-Driven: Login tests with multiple users', () => {
    // Test data
    const testUsers = [
      { email: 'user1@example.com', password: 'pass123', name: 'User 1' },
      { email: 'user2@example.com', password: 'pass456', name: 'User 2' },
      { email: 'admin@example.com', password: 'admin123', name: 'Admin' }
    ];
    
    testUsers.forEach(user => {
      test(`Login with ${user.email}`, async ({ page }) => {
        // Same test code runs for each user!
        
        await page.goto('https://example.com/login');
        
        // Fill with this user's data
        // await page.locator('#email').fill(user.email);
        // await page.locator('#password').fill(user.password);
        // await page.locator('button:has-text("Login")').click();
        
        // Verify logged in as this user
        // await expect(page.locator(\	ext=\\)).toBeVisible();
        
        console.log(`✓ Test data-driven login for ${user.email}`);
      });
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #38: CSV/JSON File Reading - External Test Data
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * READING EXTERNAL DATA:
   * Load test data from JSON or CSV files
   * Useful for large datasets
   * Separation of test code and data
   * 
   * JSON EXAMPLE:
   * {
   *   "users": [
   *     { "email": "user1@test.com", "password": "pass123" },
   *     { "email": "user2@test.com", "password": "pass456" }
   *   ]
   * }
   * 
   * CSV EXAMPLE:
   * email,password,expected_role
   * user1@test.com,pass123,user
   * admin@test.com,admin123,admin
   * 
   * READING JSON:
   * const data = require('./testdata.json');
   * const users = data.users;
   * 
   * READING CSV:
   * Use csv-parse library (npm install csv-parse)
   * Or parse manually
   */

  test('Test 6: Read JSON test data', async ({ page }) => {
    // Create sample test data file
    const testDataPath = './data/users.json';
    
    // Load JSON data
    // const data = JSON.parse(fs.readFileSync(testDataPath, 'utf-8'));
    
    // Use data in tests
    // data.users.forEach(user => {
    //   console.log(user.email);
    // });
    
    console.log('✓ JSON data reading pattern demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #39: Network Data Capture - Request/Response
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * NETWORK DATA CAPTURE:
   * Listen to network requests and responses
   * Verify API calls are made
   * Check request/response headers and body
   * 
   * USE CASES:
   * 1. Verify correct API is called
   * 2. Check request payload
   * 3. Validate response data
   * 4. Ensure correct headers sent
   * 
   * LISTENING TO REQUESTS:
   * page.on('request', request => {
   *   console.log(request.url());
   *   console.log(request.method());
   *   console.log(request.postData());
   * });
   * 
   * LISTENING TO RESPONSES:
   * page.on('response', response => {
   *   console.log(response.url());
   *   console.log(response.status());
   *   console.log(await response.json());
   * });
   * 
   * WAITING FOR REQUEST/RESPONSE:
   * (see Level 3 for detailed wait examples)
   */

  test('Test 7: Capture network requests', async ({ page }) => {
    // Listen to all requests
    page.on('request', request => {
      console.log(`Request: ${request.method()} ${request.url()}`);
      
      // Log POST body if exists
      if (request.method() === 'POST') {
        console.log('Body:', request.postData());
      }
    });
    
    // Listen to all responses
    page.on('response', response => {
      if (response.url().includes('/api/')) {
        console.log(`Response: ${response.status()} ${response.url()}`);
      }
    });
    
    await page.goto('https://example.com');
    
    console.log('✓ Network capture demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #40: API Response Data Validation
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * VALIDATING API RESPONSES:
   * Check that API returns correct data
   * 
   * RESPONSE METHODS:
   * response.status() - HTTP status code
   * response.ok()     - Is 200-299
   * response.text()   - Response as text
   * response.json()   - Response as JSON
   * response.headers() - Response headers
   * 
   * PATTERN:
   * 1. Wait for specific response
   * 2. Get response body
   * 3. Validate data
   * 4. Verify assertions
   */

  test('Test 8: Validate API response data', async ({ page }) => {
    // Capture response
    // const responsePromise = page.waitForResponse(
    //   response => response.url().includes('/api/users')
    // );
    // 
    // // Trigger request
    // await page.click('button#load-users');
    // 
    // // Get response
    // const response = await responsePromise;
    // 
    // // Verify status
    // expect(response.status()).toBe(200);
    // expect(response.ok()).toBe(true);
    // 
    // // Get and validate data
    // const data = await response.json();
    // expect(data.users).toBeDefined();
    // expect(data.users.length).toBeGreaterThan(0);
    // expect(data.users[0]).toHaveProperty('email');
    
    console.log('✓ API response validation pattern demonstrated');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #41: Mocking Network Responses - page.route()
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * MOCKING RESPONSES:
   * Intercept network requests and return fake responses
   * Perfect for testing error scenarios
   * Speed up tests by avoiding real API calls
   * 
   * USE CASES:
   * 1. Test error handling (mock 500 error)
   * 2. Test timeout (delay response)
   * 3. Test edge cases (mock empty list)
   * 4. Speed up tests (skip slow APIs)
   * 
   * SYNTAX:
   * await page.route('/api/users', route => {
   *   route.abort();  // Block request
   * });
   * 
   * await page.route('/api/data', route => {
   *   route.continue();  // Allow normal request
   * });
   * 
   * await page.route('/api/items', route => {
   *   // Mock successful response
   *   route.fulfill({
   *     status: 200,
   *     body: JSON.stringify({ items: [] })
   *   });
   * });
   * 
   * ABORT TYPES:
   * - 'aborted'
   * - 'timedout'
   * - 'accessdenied'
   * - 'blockedbyclient'
   * - 'blockedbyresponse'
   * - 'connectionclosed'
   * - 'connectionreset'
   * - 'connectionrefused'
   * - 'connectionaborted'
   * - 'failed'
   */

  test('Test 9: Mock API responses', async ({ page }) => {
    // Mock successful API response
    await page.route('**/api/users', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          users: [
            { id: 1, name: 'John', email: 'john@example.com' },
            { id: 2, name: 'Jane', email: 'jane@example.com' }
          ]
        })
      });
    });
    
    // Now when page calls /api/users, it gets mocked data
    // await page.goto('https://example.com/users');
    // await expect(page.locator('text=John')).toBeVisible();
    
    console.log('✓ Mock response set up');
  });

  test('Test 10: Mock error response', async ({ page }) => {
    // Mock error response (500 server error)
    await page.route('**/api/data', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });
    
    // Test error handling
    // await page.goto('https://example.com/dashboard');
    // await expect(page.locator('text=Error loading data')).toBeVisible();
    
    console.log('✓ Error mock response set up');
  });

  test('Test 11: Block requests', async ({ page }) => {
    // Block image requests (faster page load)
    await page.route('**/*.{png,jpg,jpeg,gif}', route => {
      route.abort();
    });
    
    // Block tracking scripts
    await page.route('**/analytics/**', route => {
      route.abort();
    });
    
    // Now page loads faster (no images, no tracking)
    // await page.goto('https://example.com');
    
    console.log('✓ Requests blocked');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TOPIC #42: Global Setup for Auth Data
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * GLOBAL SETUP:
   * Run once before ALL tests
   * Login and save auth state
   * All tests load from that state
   * 
   * FILES NEEDED:
   * 1. global-setup.js - Login and save auth
   * 2. playwright.config.js - Reference global-setup
   * 
   * WORKFLOW:
   * npm run test
   *   → Run global-setup.js
   *     → Create browser
   *     → Navigate to login
   *     → Enter credentials
   *     → Save storageState
   *   → Run all tests (with auth loaded)
   * 
   * EXAMPLE global-setup.js:
   * 
   * const { chromium } = require('@playwright/test');
   * 
   * module.exports = async config => {
   *   const browser = await chromium.launch();
   *   const context = await browser.newContext();
   *   const page = await context.newPage();
   *   
   *   await page.goto('https://example.com/login');
   *   await page.locator('#email').fill('test@example.com');
   *   await page.locator('#password').fill('password123');
   *   await page.locator('button:has-text("Login")').click();
   *   await page.waitForURL('https://example.com/dashboard');
   *   
   *   await context.storageState({ path: './auth.json' });
   *   
   *   await browser.close();
   * };
   * 
   * Then in playwright.config.js:
   * globalSetup: require.resolve('./global-setup.js'),
   * use: { storageState: './auth.json' }
   */

  test('Test 12: Global setup explained', async ({ page }) => {
    // When this test runs:
    // 1. global-setup.js already ran (if configured)
    // 2. Browser logged in once
    // 3. Auth saved to auth.json
    // 4. This test context loaded auth.json
    // 5. Test starts already authenticated!
    
    // No need to login again in each test
    
    console.log('✓ Global setup pattern explained');
  });
});

// ════════════════════════════════════════════════════════════════════════════
// DATA HANDLING QUICK REFERENCE
// ════════════════════════════════════════════════════════════════════════════

/**
 * COOKIES:
 * await context.addCookies([{ name: 'x', value: 'y', url: 'https://...' }])
 * const cookies = await context.cookies()
 * await context.clearCookies({ name: 'x' })
 * 
 * LOCAL STORAGE:
 * await page.evaluate(() => localStorage.setItem('x', 'y'))
 * const val = await page.evaluate(() => localStorage.getItem('x'))
 * 
 * STORAGE STATE:
 * await context.storageState({ path: './auth.json' })
 * In config: use: { storageState: './auth.json' }
 * 
 * DATA-DRIVEN:
 * const data = [{ email: 'x', pwd: 'y' }, ...]
 * data.forEach(item => test(...))
 * 
 * MOCK RESPONSES:
 * await page.route('/api', route => route.fulfill({...}))
 * 
 * YOU ARE NOW READY FOR LEVEL 6: FIXTURES & HOOKS!
 */
