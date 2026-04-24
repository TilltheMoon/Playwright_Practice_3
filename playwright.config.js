// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * ════════════════════════════════════════════════════════════════════════════
 * PLAYWRIGHT CONFIGURATION - COMPREHENSIVE LEARNING FRAMEWORK
 * ════════════════════════════════════════════════════════════════════════════
 * 
 * This file demonstrates ALL major configuration options explained clearly.
 * 
 * Topic #47: Playwright config — baseURL, browsers, reporters, workers, retries
 * Topic #48: Projects in config — multiple browser/device configurations
 * ════════════════════════════════════════════════════════════════════════════
 */

module.exports = defineConfig({
  // ──────────────────────────────────────────────────────────────────────────
  // SECTION 1: TIMEOUT CONFIGURATION
  // Topic #12: Timeout types (test, expect, action, navigation, global)
  // ──────────────────────────────────────────────────────────────────────────
  
  testDir: './tests',
  
  // Global timeout - maximum time a single test can take
  timeout: 30 * 1000, // 30 seconds
  
  // Timeout for expect() assertions
  expect: {
    timeout: 5 * 1000, // 5 seconds for assertions
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SECTION 2: EXECUTION SETTINGS
  // Topic #58: Parallel execution & workers, fullyParallel, workers config
  // ──────────────────────────────────────────────────────────────────────────
  
  fullyParallel: true, // Run all tests in parallel
  forbidOnly: !!process.env.CI, // Prevent test.only in CI
  workers: process.env.CI ? 1 : undefined, // 1 worker in CI, auto locally
  
  // ──────────────────────────────────────────────────────────────────────────
  // SECTION 3: REPORTERS
  // Topic #51: Reports — HTML, JSON, JUnit, Allure, multiple reporters
  // ──────────────────────────────────────────────────────────────────────────
  
  reporter: [
    ['html'], // Visual report (run: npx playwright show-report)
    ['json', { outputFile: 'test-results.json' }],
    ['junit', { outputFile: 'junit.xml' }],
    ['list'], // Terminal summary
  ],

  // ──────────────────────────────────────────────────────────────────────────
  // SECTION 4: RETRIES & FAILURE HANDLING
  // Topic #59: Retries — per-test & config-level, when to use & when to avoid
  // ──────────────────────────────────────────────────────────────────────────
  
  retries: process.env.CI ? 2 : 0, // Retry failed tests
  
  // ──────────────────────────────────────────────────────────────────────────
  // SECTION 5: DEBUGGING & SCREENSHOTS
  // Topic #50: Debugging tools — Trace Viewer, Inspector, page.pause()
  // Topic #61: Visual testing — toHaveScreenshot(), pixelDiff
  // ──────────────────────────────────────────────────────────────────────────
  
  use: {
    baseURL: 'https://example.com', // Topic #47
    
    // Trace captures ALL interactions for debugging
    trace: 'on-first-retry', // Only on failure to save disk
    
    // Screenshots on failure
    screenshot: 'only-on-failure',
    
    // Video recording
    video: 'retain-on-failure',
    
    // Action timeout (click, fill, etc.)
    actionTimeout: 10 * 1000,
    
    // Navigation timeout
    navigationTimeout: 30 * 1000,
  },

  // ──────────────────────────────────────────────────────────────────────────
  // SECTION 6: BROWSER PROJECTS
  // Topic #3: Browsers supported (Chromium, Firefox, WebKit)
  // Topic #62: Mobile device emulation — devices['iPhone 12']
  // ──────────────────────────────────────────────────────────────────────────
  
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },
  ],
});
