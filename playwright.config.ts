
import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const isCI = process.env.CI === 'true' || Boolean(process.env.JENKINS_URL) || Boolean(process.env.BUILD_NUMBER);
const isSensitiveCI = process.env.SENSITIVE_CI === 'true';

export default defineConfig({
  testDir: './tests',

  // Empty placeholder test used only by Playwright agents
  testIgnore: /seed\.spec\.ts/,

  // Global setup
  globalSetup: './global-setup.ts',
  // Global teardown
  globalTeardown: './global-teardown.ts',

  // Global test timeout
  timeout: Number(process.env.TIMEOUT) || 600000,

  // Assertion timeout
  expect: {
    timeout: 30000,
  },

  // Test execution
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 1,
  workers: process.env.CI ? 1 : Number(process.env.WORKERS) || 1,

  // Terminal + HTML + JUnit + Allure + Excel Bug Report
  reporter: [
    ['list'],

    // Playwright HTML report
    [
      'html',
      {
        open: 'never',
        outputFolder: 'playwright-report',
      },
    ],

    // JUnit XML report for Jenkins email summary
    [
      'junit',
      {
        outputFile: 'test-results/results.xml',
      },
    ],

    // Allure report
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
      },
    ],

    // Custom Excel Bug Reporter
    ['./reporters/bugReporter.ts'],
  ],

  use: {
    // Application URL
    baseURL: process.env.BASE_URL || 'https://gctp.in',

    // Browser mode:
    // HEADLESS=false -> Show browser locally
    // HEADLESS=true  -> Run browser in background
    // Default        -> Headless mode
    headless: process.env.HEADLESS?.toLowerCase() !== 'false',

    // Failure artifacts
    screenshot: isSensitiveCI ? 'off' : 'only-on-failure',
    video: (isCI || isSensitiveCI) ? 'off' : 'retain-on-failure',
    trace: (isCI || isSensitiveCI) ? 'off' : 'retain-on-failure',

    // Timeouts
    actionTimeout: 60000,
    navigationTimeout: 120000,

    // Browser settings
    ignoreHTTPSErrors: true,

    viewport: {
      width: 1366,
      height: 768,
    },

    launchOptions: {
      slowMo: process.env.HEADLESS?.toLowerCase() === 'false' ? 200 : 0,

      args: [
        '--disable-blink-features=AutomationControlled',
        '--disable-blink-features=BlockCredentialedSubresources',
      ],
    },
  },

  // Browser projects
  projects: [
    {
      name: 'setup',
      testMatch: /(?:^|[\\/])auth\.setup\.ts$/,
    },
    {
      name: 'supervisor-setup',
      testMatch: /(?:^|[\\/])supervisor\.auth\.setup\.ts$/,
    },
    {
      name: 'cms-tests',
      testMatch: /(?:cms-vs-website-comparison[\\/].*\.(?:spec\.ts)|cms-abt-tamil[\\/].*\.spec\.ts)/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        bypassCSP: true,
        storageState: 'playwright/.auth/cms-state.json',
      },
    },
    {
      name: 'supervisor-tests',
      testMatch: /supervisorview[\\/]supervisor-(dashboard|extended-dashboard)\.spec\.ts$/,
      dependencies: ['supervisor-setup'],
      use: {
        ...devices['Desktop Chrome'],
        bypassCSP: true,
        storageState: 'playwright/.auth/supervisor-state.json',
      },
    },
    {
      name: 'chromium',
      testIgnore: /(?:cms-vs-website-comparison[\\/].*\.spec\.ts|cms-abt-tamil[\\/].*\.spec\.ts|auth\.setup\.ts|supervisor\.auth\.setup\.ts|supervisor-dashboard\.spec\.ts|supervisor-extended-dashboard\.spec\.ts)/,
      use: {
        ...devices['Desktop Chrome'],
        bypassCSP: true,
      },
    },
    // {
    //   name: 'firefox',
    //   testIgnore: /(?:cms-vs-website-comparison[\\/].*\.spec\.ts|cms-abt-tamil[\\/].*\.spec\.ts|auth\.setup\.ts)/,
    //   use: {
    //     ...devices['Desktop Firefox'],
    //     bypassCSP: true,
    //   },
    // },
  ],

  // Test output directory
  outputDir: 'test-results/',
});
