import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { PAGES } from './site';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const scan = async (page: Page) => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);

for (const path of [...PAGES, '/no-such-page/']) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(await scan(page)).toEqual([]);
  });
}

test('axe: the home page with each plan-overlay drawing and the sheet fully across', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  for (const name of [/A rear extension/, /Re-planning a bathroom/]) {
    await page.getByRole('group', { name: 'Choose a drawing' }).getByRole('button', { name }).click();
    await page.locator('.overlay').getByRole('button', { name: 'Proposed', exact: true }).click();
    expect(await scan(page)).toEqual([]);
  }
});

test('axe: the project brief, step by step, with errors showing, and the receipt', async ({ page, browserName }) => {
  // Firefox 159 (Playwright's build) crashes the page when the form moves to its next step after axe-core
  // has run on it (Phase 07B: reproduced 4/4; the same steps WITHOUT axe pass in Firefox, and axe on every
  // page passes in Firefox). A test-tool crash, not a visitor-facing one: kept in Chromium and WebKit.
  test.skip(browserName === 'firefox', 'Firefox crashes after axe-core runs mid-form (test tooling, documented in TESTING.md)');
  test.setTimeout(120_000); // six axe scans; WebKit is slow on a shared machine
  await page.goto('/quote/?service=bathroom-remodelling', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Continue' }).click(); // errors shown
  expect(await scan(page)).toEqual([]);
  await page.getByRole('radio', { name: 'A new layout', exact: true }).check();
  await page.getByRole('radio', { name: 'Flat or apartment' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('checkbox', { name: 'Sinks, toilets, showers or the boiler moved' }).check();
  expect(await scan(page)).toEqual([]); // What changes, with notes
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Ideas so far' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or neighbourhood').fill('Sharrow');
  expect(await scan(page)).toEqual([]);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Alex Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0114 496 0777');
  await page.getByRole('button', { name: 'Continue' }).click();
  expect(await scan(page)).toEqual([]); // the draft brief
  await page.getByRole('button', { name: 'Send brief' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

test('keyboard: the skip link leads to the content and focus is always visible', async ({ page, browserName }) => {
  // Safari moves focus to links only with Option+Tab (its default setting).
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press(tab);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press(tab);
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return 'none';
      const s = getComputedStyle(el);
      return s.outlineStyle === 'none' || s.outlineWidth === '0px' ? 'none' : s.outlineStyle;
    });
    expect(outline).not.toBe('none');
  }
});

test('reduced motion: no transition runs', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const duration = await page.locator('.link-arrow').first().evaluate((el) => getComputedStyle(el, '::after').transitionDuration);
  expect(duration).toBe('0s');
  expect(await page.locator('.room').first().evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
  await context.close();
});

test('touch targets: links and buttons in the header, form, overlay and footer are at least 44 px high', async ({ page }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/', '/quote/', '/projects/an-opening-in-a-block-wall/', '/services/extensions/']) {
      await page.goto(path, { waitUntil: 'networkidle' });
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('header a, header summary, main button, main .choice, main .link-arrow, main .room, .overlay-range input, footer .footer-base a, .crumbs a')]
          .filter((el) => el.offsetParent !== null)
          .filter((el) => el.getBoundingClientRect().height < 44)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}: ${Math.round(el.getBoundingClientRect().height)}px "${el.textContent?.trim().slice(0, 30)}"`),
      );
      expect(small, `${path} at ${width}`).toEqual([]);
    }
  }
});
