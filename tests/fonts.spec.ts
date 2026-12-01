import { expect, test } from '@playwright/test';

// The metric-matched fallback faces (src/styles/index.css): with the web fonts
// blocked, the hero headline and introduction wrap to the same number of lines,
// so a late font never pushes the page down. Chromium only (the measurement was
// made there), and only where the local fallback fonts exist.
test('the hero keeps its lines when the web fonts never arrive', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'measured in Chromium');
  const lines = async (block: boolean) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    if (block) await page.route(/\.woff2$/, (route) => route.abort());
    await page.goto('/', { waitUntil: 'networkidle' });
    const result = await page.evaluate(async () => {
      await document.fonts.ready;
      const count = (sel: string) => {
        const el = document.querySelector(sel) as HTMLElement;
        return Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
      };
      return { title: count('.hero-title'), intro: count('.hero-intro'), georgia: (() => { const w = (f: string) => { const s = document.createElement('span'); s.textContent = 'Lintel Works remodelling'; s.style.cssText = `font:40px ${f};position:absolute;white-space:nowrap`; document.body.append(s); const x = s.getBoundingClientRect().width; s.remove(); return x; }; return w('Georgia, monospace') !== w('monospace'); })() };
    });
    await context.close();
    return result;
  };
  const web = await lines(false);
  const fallback = await lines(true);
  test.skip(!fallback.georgia, 'no local Georgia on this machine');
  expect(fallback.title).toBe(web.title);
  expect(fallback.intro).toBe(web.intro);
});
