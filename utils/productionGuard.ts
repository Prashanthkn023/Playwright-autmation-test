import { Page } from '@playwright/test';

export function checkProductionGuard(page: Page, explicitBaseURL?: string) {
    const currentUrl = page.url();
    const fallbackBase = explicitBaseURL || process.env.BASE_URL;
    const targetUrlStr = currentUrl && currentUrl !== 'about:blank' ? currentUrl : fallbackBase;

    if (!targetUrlStr) {
        throw new Error('SECURITY GUARD FATAL: Target URL cannot be determined (about:blank with no baseURL supplied). Failing closed.');
    }

    let parsed: URL;
    try {
        parsed = new URL(targetUrlStr);
    } catch {
        throw new Error(`SECURITY GUARD FATAL: Invalid target URL "${targetUrlStr}". Failing closed.`);
    }

    const hostname = parsed.hostname.toLowerCase();

    const productionHosts = ['gctp.in', 'www.gctp.in', 'cms.gctp.in'];
    if (productionHosts.includes(hostname)) {
        throw new Error(`SECURITY GUARD BLOCKED: Data mutation operations are strictly prohibited on production host "${hostname}".`);
    }

    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return;
    }

    const allowedStaging = (process.env.ALLOWED_STAGING_DOMAINS || '')
        .split(',')
        .map(d => d.trim().toLowerCase())
        .filter(Boolean);

    if (allowedStaging.includes(hostname)) {
        return;
    }

    throw new Error(`SECURITY GUARD BLOCKED: Host "${hostname}" is not authorized for data mutation operations. Failing closed.`);
}
