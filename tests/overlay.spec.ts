import { expect, test } from '@playwright/test';

// The signature: the plan overlay — a trace sheet of the proposed plan slid
// over the existing plan, three illustrated drawings, numbered notes.

test('the trace sheet slides over the existing plan, by keyboard and by its two buttons', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const overlay = page.locator('.overlay');
  await expect(overlay.getByRole('heading', { level: 2, name: 'Existing, then proposed' })).toBeVisible();
  const slider = overlay.getByRole('slider', { name: /Slide the tracing paper/ });
  await expect(slider).toHaveValue('68');
  await slider.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(slider).toHaveValue('67');
  await expect(slider).toHaveAttribute('aria-valuetext', '67% proposed plan, 33% existing plan');
  const clip = await overlay.locator('.overlay-layer--proposed').evaluate((el) => getComputedStyle(el).clipPath);
  expect(clip).toContain('33%');
  await overlay.getByRole('button', { name: 'Proposed', exact: true }).click();
  await expect(slider).toHaveValue('100');
  await expect(overlay.getByRole('button', { name: 'Proposed', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await overlay.getByRole('button', { name: 'Existing', exact: true }).click();
  await expect(slider).toHaveValue('0');
});

test('three drawings, each described for screen readers, each with its own numbered notes', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const overlay = page.locator('.overlay');
  const choose = overlay.getByRole('group', { name: 'Choose a drawing' });
  await expect(choose.getByRole('button')).toHaveCount(3);
  await expect(overlay.getByRole('img', { name: /Existing plan of a terraced ground floor/ })).toBeAttached();
  await expect(overlay.getByRole('list', { name: /What changes: Opening up a kitchen/ }).getByRole('listitem')).toHaveCount(3);
  await choose.getByRole('button', { name: /A rear extension/ }).click();
  await expect(choose.getByRole('button', { name: /A rear extension/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(overlay.getByRole('img', { name: /Proposed plan: a single-storey extension/ })).toBeAttached();
  await expect(overlay.locator('.overlay-notes')).toContainText('party wall');
  await choose.getByRole('button', { name: /Re-planning a bathroom/ }).click();
  await expect(overlay.locator('.overlay-notes')).toContainText('soil pipe');
  await expect(overlay.locator('.plan--proposed .plan-marker')).toHaveCount(3);
  await expect(overlay).toContainText('not a client’s house');
});

test('without JavaScript, the first drawing shows existing and proposed side by side', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const pair = page.locator('.overlay-static-pair');
  await expect(pair.locator('svg')).toHaveCount(2);
  await expect(pair).toContainText('Existing');
  await expect(pair).toContainText('Proposed');
  await expect(page.locator('.overlay-notes li')).toHaveCount(3);
  await context.close();
});

test('the owner can switch the overlay off', async ({ page }) => {
  test.skip(!!process.env.SITE_URL_UNDER_TEST, 'demo only: publishes in the demo dashboard');
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/website');
  await page.getByRole('button', { name: /Existing and proposed/ }).or(page.getByRole('link', { name: /Existing and proposed/ })).first().click();
  const toggle = page.getByLabel('Show the plan overlay on the home page');
  await toggle.uncheck();
  await page.getByRole('button', { name: 'Publish' }).first().click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Publish', exact: true }).click();
  // Wait for the dashboard to confirm the publication before visiting the site.
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByText(/everything is live/i).first()).toBeVisible();
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.overlay')).toHaveCount(0);
});
