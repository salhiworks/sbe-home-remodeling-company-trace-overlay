import { expect, test } from '@playwright/test';
import { briefToCheck, PAGES } from './site';

// The demo runs entirely in the browser: no request ever leaves for Supabase,
// Resend or any other host — not while browsing, sending a brief, or using
// the demo dashboard.
test('the demo never contacts Supabase, Resend or any third-party host', async ({ page, baseURL }) => {
  test.skip(!!process.env.SITE_URL_UNDER_TEST, 'a live build talks to its own backend by design');
  test.setTimeout(240_000);
  const origin = new URL(baseURL!).origin;
  const outside: string[] = [];
  page.on('request', (r) => {
    const url = r.url();
    if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
  });
  for (const path of PAGES) await page.goto(path, { waitUntil: 'networkidle' });
  await briefToCheck(page, { name: 'Iso Example', email: 'iso@lintel-visitor.example' });
  await page.getByRole('button', { name: 'Send brief' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor();
  for (const hash of ['#/leads', '#/website', '#/services', '#/projects', '#/settings']) {
    await page.goto(`/admin/${hash}`, { waitUntil: 'networkidle' });
  }
  expect(outside.filter((u) => /supabase|resend/i.test(u)), 'Supabase or Resend').toEqual([]);
  expect(outside, 'any other host').toEqual([]);
});
