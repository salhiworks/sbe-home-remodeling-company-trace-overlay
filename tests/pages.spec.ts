import { expect, test } from '@playwright/test';
import { collectErrors, solidPng, PAGES, sideways, WIDTHS } from './site';

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`${path} — one h1, no errors, every image described, nothing sideways`, async ({ page }) => {
      const errors = collectErrors(page);
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main')).toBeVisible();
      // Every image has an alternative text attribute (empty only when a link or caption already names it).
      expect(await page.locator('img:not([alt])').count()).toBe(0);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        expect(await sideways(page), `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
      expect(errors).toEqual([]);
    });
  }
});

test('no photograph appears twice on a page', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const ids = await page.evaluate(() =>
      [...document.querySelectorAll('main img')].map((img) => /\/photos\/([a-z0-9-]+)-\d+\.(?:webp|avif)/.exec((img as HTMLImageElement).currentSrc || (img as HTMLImageElement).src)?.[1]).filter(Boolean),
    );
    expect(ids.length, path).toBe(new Set(ids).size);
  }
});

test('a built page is drawn once: when nothing changed since the build, its live refresh changes nothing', async ({ page }) => {
  for (const path of ['/', '/projects/an-opening-in-a-block-wall/', '/services/kitchen-remodelling/', '/quote/']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-live-data', 'unchanged');
  }
});

test('an unknown address answers 404 with a "Page not found" page and the way back', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto('/no-such-page/', { waitUntil: 'networkidle' });
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the header menu works on a phone, and the current page is marked', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/about/');
  const menu = page.locator('.nav-narrow summary');
  await expect(menu).toBeVisible();
  await menu.click();
  const about = page.locator('.nav-narrow').getByRole('link', { name: 'About' });
  await expect(about).toHaveAttribute('aria-current', 'page');
  await page.locator('.nav-narrow').getByRole('link', { name: 'Services' }).click();
  await expect(page).toHaveURL(/\/services\/$/);
});

test('the room strip opens the brief with that kind of project chosen', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const strip = page.getByRole('navigation', { name: 'Start with the room' });
  await expect(strip.getByRole('link')).toHaveCount(6);
  await strip.getByRole('link', { name: /Extensions/ }).click();
  await expect(page).toHaveURL(/\/quote\/\?service=extensions$/);
  await expect(page.getByRole('radio', { name: /^Extensions/ })).toBeChecked();
});

test('services say plainly that remodelling is priced after a visit — no starting prices', async ({ page }) => {
  await page.goto('/services/', { waitUntil: 'networkidle' });
  await expect(page.getByText('Priced after a site visit').first()).toBeVisible();
  await expect(page.locator('main')).not.toContainText('From £');
  await page.goto('/services/extensions/');
  await expect(page.getByRole('heading', { level: 1, name: 'Extensions' })).toBeVisible();
  await expect(page.locator('main')).toContainText('homeowner’s to arrange');
});

test('projects: filtering by service, and the demonstration label on every project', async ({ page }) => {
  test.skip(!!process.env.SITE_URL_UNDER_TEST, 'demo only: the six demo projects and their label');
  await page.goto('/projects/', { waitUntil: 'networkidle' });
  await expect(page.locator('.project-tile')).toHaveCount(6);
  await page.getByRole('button', { name: 'Bathrooms & en-suites' }).click();
  await expect(page.locator('.project-tile')).toHaveCount(1);
  await expect(page.getByRole('status')).toHaveText('1 project shown');
  await page.getByRole('button', { name: 'All' }).click();
  await expect(page.locator('.project-tile')).toHaveCount(6);
  for (const tile of await page.locator('.project-tile').all()) await expect(tile).toContainText('Illustration');
  await page.goto('/projects/an-opening-in-a-block-wall/');
  await expect(page.getByText(/Demonstration project — stock photographs, not this business's own work/)).toBeVisible();
  await expect(page.locator('.gallery img')).toHaveCount(2);
});

test('before and after: an owner pairs two photos, and visitors get a slider that works with the keyboard', async ({ page }) => {
  test.skip(!!process.env.SITE_URL_UNDER_TEST, 'demo only: pairs photos in the demo dashboard');
  // The bundled demo has no before/after (no genuine matching stock pair exists), so the owner adds
  // one in the demo dashboard — with two plain synthetic images, never unrelated photographs.
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/projects');
  await page.getByRole('link', { name: /A bedroom under the roof/ }).first().click();
  await page.locator('#sbe-photos input[type=file]').setInputFiles([
    { name: 'before.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [168, 150, 132]) },
    { name: 'after.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [243, 233, 194]) },
  ]);
  for (const [n, role] of [[2, 'Before'], [3, 'After']] as const) {
    await page.getByLabel(`Describe photo ${n}`).fill(`Test image ${role.toLowerCase()}`);
    await page.locator('#sbe-photos .sbe-image-card').nth(n - 1).getByLabel('Shows').selectOption({ label: role });
  }
  await page.getByRole('button', { name: 'Save photos' }).click();
  await expect(page.getByText('Photos saved')).toBeVisible();
  await page.goto('/projects/a-bedroom-under-the-roof/', { waitUntil: 'networkidle' });
  const slider = page.getByRole('slider', { name: /Compare before and after/ });
  await expect(slider).toHaveValue('50');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('52');
  await expect(slider).toHaveAttribute('aria-valuetext', '52% before, 48% after');
  const clip = await page.locator('.before-after-before').evaluate((el) => getComputedStyle(el).clipPath);
  expect(clip).toContain('48%');
});

test('the demo is never indexed and says it is a demo on every page', async ({ page, request }) => {
  test.skip(!!process.env.SITE_URL_UNDER_TEST, 'demo only: a live build is indexed (tests/seo.spec.ts)');
  for (const path of ['/', '/services/kitchen-remodelling/', '/quote/']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.getByRole('note').first()).toContainText('Demo website');
  }
  expect((await request.get('/sitemap.xml')).status()).toBe(404);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});
