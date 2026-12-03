# GCTP Playwright Automation

Playwright and TypeScript automation framework for the GCTP website and CMS. The suite covers public pages, CMS content, API/data comparisons, feedback and complaints, city maps, login flows, supervisor dashboards, image validation, OCR, performance, and negative scenarios.

## Features

- Playwright Test with TypeScript
- Page Object Model and reusable fixtures
- Chromium project and optional CMS/supervisor authentication projects
- Desktop and production/GCTP test coverage
- HTML, JUnit, and Allure reports
- Excel bug reports generated for failures
- Screenshots, videos, and traces on failures
- Groq and Gemini AI integration for bug analysis
- GitHub Actions and Jenkins pipelines
- Production submission safeguards

## Requirements

- Node.js 22 or later
- npm
- Chromium
- Java 17 or later (for Allure report generation)

## Installation

```powershell
npm ci
npx playwright install chromium
```

For local browser debugging, Playwright browsers can also be installed with:

```powershell
npx playwright install
```

## Environment Configuration

Copy or create a `.env` file in the project root. Keep credentials out of source control.

```dotenv
BASE_URL=https://gctp.in
CMS_BASE_URL=https://cms.gctp.in/
CMS_URL=https://cms.gctp.in

CMS_USERNAME=your-cms-username
CMS_PASSWORD=your-cms-password

CMS_Supervisor_username=your-supervisor-username
CMS_Supervisor_password=your-supervisor-password
CMS_Supervisor_url=https://cms.gctp.in/chennai-supervisorview

HEADLESS=true
WORKERS=1
TIMEOUT=600000

ALLOW_PRODUCTION_SUBMISSIONS=false
SENSITIVE_CI=false

AI_PROVIDER=GEMINI
GEMINI_API_KEY=your-gemini-api-key
GEMINI_AGENT=antigravity-preview-09-2026

# Alternatively, use Groq for AI-generated bug reports:
# AI_PROVIDER=GROQ
# GROQ_API_KEY=your-groq-api-key
```

Environment values are optional unless a selected test requires them. `ALLOW_PRODUCTION_SUBMISSIONS=true` enables tests that submit to production and should be used only intentionally.

## Running Tests

Run the complete suite:

```powershell
npm test
```

Run with Playwright directly:

```powershell
npx playwright test
```

Run a single test file:

```powershell
npx playwright test tests\feedback-complaint\TC_002_Feedback.spec.ts
```

Run a test by title:

```powershell
npx playwright test -g "Feedback"
```

Run tests without headless mode:

```powershell
$env:HEADLESS="false"; npx playwright test
```

Run tests on a specific Playwright project:

```powershell
npx playwright test --project=chromium
npx playwright test --project=cms-tests
npx playwright test --project=supervisor-tests
```

Exclude manual tests:

```powershell
npx playwright test --grep-invert "@manual"
```

Run the image validation suite:

```powershell
npx playwright test tests\english-home\TC_001_ImageValidation.spec.ts
```

## Authentication

The CMS and supervisor suites use centralized setup tests and save authenticated browser state to:

- `playwright/.auth/cms-state.json`
- `playwright/.auth/supervisor-state.json`

These files are generated locally and ignored by Git. Authentication setup requires the corresponding CMS or supervisor credentials in `.env`.

## Reports

The default configuration creates multiple reports:

| Report | Location |
|---|---|
| Playwright HTML | `playwright-report/` |
| JUnit XML | `test-results/results.xml` |
| Allure results | `allure-results/` |
| Excel bug report | `tests/bug-reports/` |
| Failure artifacts | `test-results/` |

Open the Playwright report:

```powershell
npx playwright show-report
```

Generate and open an Allure report:

```powershell
npx allure generate allure-results --clean -o allure-report
npx allure open allure-report
```

Or use the Allure Command Line package through npm:

```powershell
npx --yes allure-commandline@2.34.1 generate allure-results --clean -o allure-report
npx --yes allure-commandline@2.34.1 open allure-report
```

## Project Structure

```text
.github/workflows/  GitHub Actions workflow
fixtures/           Shared Playwright fixtures
pages/              Page Object Model classes
reporters/          Custom Excel bug reporter
testdata/           Test input JSON files
tests/              Playwright test specifications
utils/              Helpers, guards, authentication, and reporting utilities
playwright.config.ts Playwright projects, reporters, and execution settings
Jenkinsfile         Jenkins pipeline
```

## CI/CD

### GitHub Actions

The workflow runs on pushes and pull requests to `main`/`master`, every day at 09:30 UTC, and on manual dispatch. Configure repository variables and secrets before running the workflow.

Repository variables include URLs and optional execution settings. Common secrets:

- `CMS_USERNAME`
- `CMS_PASSWORD`
- `GEMINI_API_KEY`

### Jenkins

The Jenkins pipeline:

1. Installs dependencies and Chromium
2. Executes tests with the configured agent credentials
3. Publishes Allure and Playwright reports
4. Archives test artifacts
5. Sends an email summary and Excel bug report

Configure the Jenkins credentials `gctp-cms-credentials` and `GROQ_API_KEY`, along with the Jenkins Allure, HTML Publisher, and email plugins.

## Troubleshooting

- Run `npx playwright install --with-deps chromium` on a fresh Linux CI runner.
- Set `HEADLESS=false` for visible browser debugging.
- Set `WORKERS=1` when tests depend on shared state or encounter rate limits.
- Confirm `CMS_USERNAME` and `CMS_PASSWORD` before running CMS-authenticated projects.
- Remove stale `playwright/.auth/*.json` files if an authenticated session becomes invalid.
- Use `SENSITIVE_CI=true` to disable screenshots and videos in sensitive environments.
