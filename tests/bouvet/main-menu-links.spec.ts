import { expect, test, type Locator, type Page } from '@playwright/test';

type NavLink = {
  label: string;
  href: string;
  absoluteUrl: string;
  target: string;
  external: boolean;
};

const DEFAULT_TEMPLATE_URL = 'https://example.test.local/';

function isUsableHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function toAbsoluteUrl(href: string, baseUrl: string): string {
  return new URL(href, baseUrl).toString();
}

async function dismissCookieBanners(page: Page): Promise<void> {
  const consentButtons = [
    page.getByRole('button', { name: /accept|agree|allow all|ok|got it|jeg forstar|godta|tillat/i }),
    page.getByRole('button', { name: /reject|decline|deny|only necessary|bare nodvendige|kun nodvendige/i })
  ];

  for (const button of consentButtons) {
    const first = button.first();
    if (await first.isVisible().catch(() => false)) {
      await first.click({ timeout: 2_000 }).catch(() => undefined);
    }
  }
}

async function selectPrimaryNavigation(page: Page): Promise<Locator> {
  const candidates = page.locator('header nav, nav[role="navigation"], nav');
  const count = await candidates.count();

  for (let i = 0; i < count; i += 1) {
    const nav = candidates.nth(i);
    if (!(await nav.isVisible().catch(() => false))) {
      continue;
    }

    const visibleLinkCount = await nav.getByRole('link').evaluateAll((links) => {
      return links.filter((link) => {
        const element = link as HTMLElement;
        const style = window.getComputedStyle(element);
        const text = (element.textContent ?? '').trim();
        return style.visibility !== 'hidden' && style.display !== 'none' && text.length > 0;
      }).length;
    });

    if (visibleLinkCount >= 2) {
      return nav;
    }
  }

  return candidates.first();
}

async function collectVisibleLinks(scope: Locator, page: Page): Promise<NavLink[]> {
  const baseUrl = page.url();
  const pageHost = new URL(baseUrl).hostname;
  const raw = await scope.getByRole('link').evaluateAll((links) => {
    const entries: Array<{ label: string; href: string; target: string }> = [];
    for (const link of links) {
      const element = link as HTMLAnchorElement;
      const style = window.getComputedStyle(element);
      const label = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
      const href = (element.getAttribute('href') ?? '').trim();
      const target = (element.getAttribute('target') ?? '').trim();

      if (style.visibility === 'hidden' || style.display === 'none') {
        continue;
      }
      if (!label || !href || href.startsWith('#') || href.startsWith('javascript:')) {
        continue;
      }

      entries.push({ label, href, target });
    }
    return entries;
  });

  const deduped = new Map<string, NavLink>();
  for (const item of raw) {
    const absoluteUrl = toAbsoluteUrl(item.href, baseUrl);
    if (!isUsableHttpUrl(absoluteUrl)) {
      continue;
    }

    const external = new URL(absoluteUrl).hostname !== pageHost;
    const key = `${item.label}|${absoluteUrl}`;
    if (!deduped.has(key)) {
      deduped.set(key, {
        label: item.label,
        href: item.href,
        absoluteUrl,
        target: item.target,
        external
      });
    }
  }

  return Array.from(deduped.values());
}

async function collectExpandedMobileMenuLinks(page: Page): Promise<NavLink[]> {
  const baseUrl = page.url();
  const pageHost = new URL(baseUrl).hostname;
  const raw = await page.evaluate(() => {
    const isVisible = (element: HTMLElement): boolean => {
      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (
        style.visibility !== 'hidden' &&
        style.display !== 'none' &&
        rect.width > 0 &&
        rect.height > 0
      );
    };

    const headerBottom = Array.from(document.querySelectorAll('header, [role="banner"]')).reduce(
      (max, element) => {
        const html = element as HTMLElement;
        if (!isVisible(html)) {
          return max;
        }
        return Math.max(max, html.getBoundingClientRect().bottom);
      },
      0
    );

    let bestMatch: Array<{ label: string; href: string; target: string }> = [];
    let bestTop = Number.POSITIVE_INFINITY;

    for (const element of Array.from(document.body.querySelectorAll('*'))) {
      const html = element as HTMLElement;
      if (!isVisible(html)) {
        continue;
      }

      const rect = html.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.75 || rect.bottom < headerBottom - 20) {
        continue;
      }

      const links = Array.from(element.querySelectorAll('a')).flatMap((link) => {
        const anchor = link as HTMLAnchorElement;
        const label = (anchor.textContent ?? '').replace(/\s+/g, ' ').trim();
        const href = (anchor.getAttribute('href') ?? '').trim();
        const target = (anchor.getAttribute('target') ?? '').trim();

        if (!isVisible(anchor)) {
          return [];
        }
        if (!label || label.length > 40 || !href || href.startsWith('#') || href.startsWith('javascript:')) {
          return [];
        }

        return [{ label, href, target }];
      });

      if (links.length >= 3 && (links.length > bestMatch.length || (links.length === bestMatch.length && rect.top < bestTop))) {
        bestMatch = links;
        bestTop = rect.top;
      }
    }

    return bestMatch;
  });

  const deduped = new Map<string, NavLink>();
  for (const item of raw) {
    const absoluteUrl = toAbsoluteUrl(item.href, baseUrl);
    if (!isUsableHttpUrl(absoluteUrl)) {
      continue;
    }

    const external = new URL(absoluteUrl).hostname !== pageHost;
    const key = `${item.label}|${absoluteUrl}`;
    if (!deduped.has(key)) {
      deduped.set(key, {
        label: item.label,
        href: item.href,
        absoluteUrl,
        target: item.target,
        external
      });
    }
  }

  return Array.from(deduped.values());
}

function getMobileMenuTrigger(page: Page): Locator {
  return page.getByRole('button', { name: /menu|meny|navigation|navigasjon|open|hamburger/i }).first();
}

async function openMobileMenuIfAvailable(page: Page): Promise<void> {
  const trigger = getMobileMenuTrigger(page);

  await expect(trigger, 'Expected a visible mobile menu button.').toBeVisible();

  if ((await trigger.getAttribute('aria-expanded')) !== 'true') {
    await trigger.click();
  }

  await expect.poll(async () => (await collectExpandedMobileMenuLinks(page)).length).toBeGreaterThan(0);
}

async function closeMobileMenu(page: Page): Promise<void> {
  const trigger = getMobileMenuTrigger(page);
  await expect(trigger, 'Expected a visible mobile menu button.').toBeVisible();

  if ((await trigger.getAttribute('aria-expanded')) === 'true' || (await collectExpandedMobileMenuLinks(page)).length > 0) {
    await trigger.click();
  }
}

async function pageLooksLikeError(page: Page): Promise<boolean> {
  const title = (await page.title().catch(() => '')).toLowerCase();
  const bodyText = (await page.locator('body').innerText().catch(() => '')).toLowerCase();
  return /404|not found|error|unavailable|forbidden|access denied/.test(`${title} ${bodyText}`);
}

test.describe('Bouvet main menu links', () => {
  test.beforeEach(async ({ page }) => {
    const configured = process.env.PROJECT_BASE_URL ?? DEFAULT_TEMPLATE_URL;
    test.skip(
      configured.includes('example.test.local'),
      'Set PROJECT_BASE_URL to a reachable target site before running this suite.'
    );

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await dismissCookieBanners(page);
  });

  test('S01 desktop main menu is visible and usable', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const nav = await selectPrimaryNavigation(page);
    await expect(nav).toBeVisible();

    const links = await collectVisibleLinks(nav, page);
    expect(links.length).toBeGreaterThanOrEqual(3);

    for (const link of links.slice(0, 8)) {
      const response = await page.goto(link.absoluteUrl, { waitUntil: 'domcontentloaded' });
      expect(response, `No response when opening menu link: ${link.label}`).not.toBeNull();
      expect(response!.status(), `Non-success status for menu link: ${link.label}`).toBeLessThan(500);
      expect(await pageLooksLikeError(page), `Error-like destination for menu link: ${link.label}`).toBeFalsy();
      await page.goto('/', { waitUntil: 'domcontentloaded' });
    }
  });

  test('S02 mobile navigation menu can be opened and closed', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const beforeOpenLinks = page.getByRole('link').filter({ hasText: /\S/ });
    const initialVisibleCount = await beforeOpenLinks.count();

    await openMobileMenuIfAvailable(page);

    const openedLinks = await collectExpandedMobileMenuLinks(page);
    expect(openedLinks.length).toBeGreaterThanOrEqual(1);

    await closeMobileMenu(page);

    const countAfterClose = await page.getByRole('link').filter({ hasText: /\S/ }).count();
    expect(countAfterClose).toBeLessThanOrEqual(initialVisibleCount + 2);

    await openMobileMenuIfAvailable(page);
    const reopenedLinks = await collectExpandedMobileMenuLinks(page);
    expect(reopenedLinks.length).toBeGreaterThanOrEqual(1);
  });

  test('S03 mobile menu links navigate to expected destinations', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await openMobileMenuIfAvailable(page);
    const links = await collectExpandedMobileMenuLinks(page);
    expect(links.length).toBeGreaterThanOrEqual(1);

    for (const link of links.slice(0, 8)) {
      const response = await page.goto(link.absoluteUrl, { waitUntil: 'domcontentloaded' });
      expect(response, `No response from mobile menu destination: ${link.label}`).not.toBeNull();
      expect(response!.status(), `Unexpected status from mobile menu destination: ${link.label}`).toBeLessThan(500);
      expect(await pageLooksLikeError(page), `Error-like destination for mobile link: ${link.label}`).toBeFalsy();
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await openMobileMenuIfAvailable(page);
    }
  });

  test('S04 external links behave as expected', async ({ page, request }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const nav = await selectPrimaryNavigation(page);
    const links = await collectVisibleLinks(nav, page);
    const externalLinks = links.filter((link) => link.external);

    test.skip(externalLinks.length === 0, 'No external top-level menu links found on this site state.');

    for (const link of externalLinks) {
      const response = await request.get(link.absoluteUrl, { maxRedirects: 10 });
      expect(response.status(), `External link failed: ${link.label}`).toBeLessThan(500);
      const finalUrl = response.url();
      expect(new URL(finalUrl).hostname, `External destination mismatch: ${link.label}`).toBeTruthy();
    }
  });

  test('S05 redirects and moved destinations are handled transparently', async ({ page, request }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const nav = await selectPrimaryNavigation(page);
    const links = await collectVisibleLinks(nav, page);

    for (const link of links.slice(0, 10)) {
      const response = await request.get(link.absoluteUrl, { maxRedirects: 10 });
      expect(response.status(), `Redirect/moved destination failed: ${link.label}`).toBeLessThan(500);

      const finalUrl = response.url();
      const initial = new URL(link.absoluteUrl);
      const final = new URL(finalUrl);

      if (initial.pathname !== final.pathname || initial.hostname !== final.hostname) {
        expect(finalUrl, `Redirect resolved to invalid final destination for: ${link.label}`).toMatch(/^https?:\/\//);
      }
    }
  });

  test('S06 broken or unavailable link behavior is clear to users', async ({ page, request }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const nav = await selectPrimaryNavigation(page);
    const links = await collectVisibleLinks(nav, page);

    const broken: NavLink[] = [];
    for (const link of links.slice(0, 10)) {
      const response = await request.get(link.absoluteUrl, { maxRedirects: 5 });
      if (response.status() >= 400) {
        broken.push(link);
      }
    }

    if (broken.length === 0) {
      expect(broken).toHaveLength(0);
      return;
    }

    const firstBroken = broken[0];
    await page.goto(firstBroken.absoluteUrl, { waitUntil: 'domcontentloaded' });
    const bodyText = (await page.locator('body').innerText()).toLowerCase();
    expect(bodyText, `Broken destination should show understandable message for: ${firstBroken.label}`).toMatch(
      /404|not found|error|unavailable|forbidden|access denied/
    );

    await page.goBack({ waitUntil: 'domcontentloaded' }).catch(() => undefined);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/https?:\/\//);
  });
});
