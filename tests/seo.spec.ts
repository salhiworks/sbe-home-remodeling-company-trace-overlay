import { expect, test } from '@playwright/test';

// A LIVE build only (SITE_URL_UNDER_TEST, e.g. the live rehearsal on the
// engine's local stand-in): canonical addresses, structured data from the
// owner's own facts, the sitemap and robots. The demo is never indexed
// (pages.spec.ts checks that instead).
const live = process.env.SITE_URL_UNDER_TEST;

test.describe('a live build, for search engines', () => {
  test.skip(!live, 'needs a live build (SITE_URL_UNDER_TEST)');

  test('every page has its canonical address and is indexable', async ({ request }) => {
    for (const path of ['/', '/services/', '/services/kitchen-remodelling/', '/projects/', '/about/', '/quote/']) {
      const html = await (await request.get(path)).text();
      expect(html, path).toContain(`<link rel="canonical" href="${live!.replace(/\/$/, '')}${path}">`);
      expect(html, path).not.toMatch(/<meta name="robots" content="noindex/);
    }
  });

  test('structured data names the business and its services from its own facts, and claims nothing else', async ({ request }) => {
    const home = await (await request.get('/')).text();
    const blocks = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]!).join('\n');
    expect(blocks).toMatch(/"@type":"(LocalBusiness|HomeAndConstructionBusiness|GeneralContractor)"/);
    expect(blocks).toContain('Lintel Works');
    expect(blocks).not.toMatch(/aggregateRating|review|award/i);
    const service = await (await request.get('/services/kitchen-remodelling/')).text();
    expect(service).toContain('"@type":"Service"');
  });

  test('the sitemap lists pages, services and projects, never the dashboard; robots points to it', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/services/kitchen-remodelling/');
    expect(sitemap).toContain('/projects/');
    expect(sitemap).not.toContain('/admin');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toMatch(/Sitemap: /);
  });
});
