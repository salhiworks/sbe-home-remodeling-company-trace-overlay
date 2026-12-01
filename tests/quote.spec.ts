import { expect, test, type Page } from '@playwright/test';
import { briefToCheck, collectErrors } from './site';

async function openForm(page: Page, query = '') {
  await page.goto('/quote/' + query, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 2, name: /The project/ })).toBeVisible();
}

test('a kitchen brief: six steps, the notes on the plan, a draft brief and a receipt that says it is a demo', async ({ page }) => {
  test.skip(!!process.env.SITE_URL_UNDER_TEST, 'demo only: the receipt says it is a demo');
  const errors = collectErrors(page);
  await openForm(page);
  await expect(page.getByRole('listitem').filter({ hasText: 'The project' }).first()).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('.steps > li')).toHaveCount(6);
  await page.getByRole('radio', { name: /Kitchen remodelling/ }).check();
  await page.getByRole('radio', { name: 'Opening the kitchen into another room' }).check();
  await page.getByRole('radio', { name: 'Semi-detached house' }).check();
  await page.getByLabel('Roughly how big is the room (or rooms) now?').fill('22');
  await page.getByRole('button', { name: 'Continue' }).click();

  // What changes: the notes follow the answers.
  await expect(page.getByRole('heading', { level: 2, name: /What changes/ })).toBeFocused();
  const notes = page.getByRole('complementary', { name: 'Notes on your plan' });
  await expect(notes.locator('[data-note="structure"]')).toBeVisible(); // opening the kitchen up already involves a wall
  await expect(notes).toContainText('structural engineer');
  await expect(notes).toContainText('homeowner arranges');
  await expect(notes.locator('[data-note="waste"]')).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'Sinks, toilets, showers or the boiler moved' }).check();
  await expect(notes.locator('[data-note="waste"]')).toBeVisible();
  await page.getByRole('checkbox', { name: 'New sockets, lighting or circuits' }).check();
  await expect(notes.locator('[data-note="electrics"]')).toContainText('qualified electrician');
  await page.getByRole('radio', { name: 'Not sure' }).check();
  await page.getByRole('group', { name: /working kitchen or bathroom/ }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /Where you’re up to/ })).toBeFocused();
  await page.getByRole('radio', { name: 'Drawings from an architect or designer' }).check();
  await page.getByRole('radio', { name: 'A rough idea' }).check();
  await page.getByRole('radio', { name: 'In three to six months' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /The house/ })).toBeFocused();
  await page.getByLabel('Area or neighbourhood').fill('Nether Edge');
  await page.getByLabel(/Postcode/).fill('S7 1AA');
  await page.getByRole('checkbox', { name: 'No room for a skip' }).check();
  await page.getByLabel(/Anything else about the house/).fill('Victorian terrace, the wall between kitchen and dining room.');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@lintel-visitor.example');
  await page.getByRole('radio', { name: 'Email' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /Check and send/ })).toBeVisible();
  const brief = page.locator('.brief');
  await expect(brief).toContainText('Draft project brief');
  await expect(brief).toContainText('Not a quotation');
  await expect(brief).toContainText('Kitchen remodelling');
  await expect(brief).toContainText('Opening the kitchen into another room');
  await expect(brief).toContainText('22 m²');
  await expect(brief).toContainText('Drawings from an architect or designer');
  await expect(brief).toContainText('Nether Edge, S7 1AA');
  await expect(brief).toContainText('No room for a skip');
  await expect(brief.getByRole('complementary', { name: 'Notes on your plan' })).toContainText('A wall that may hold something up');
  await expect(page.getByText('This asks for a visit and a quotation — it is not a booking and not a price.')).toBeVisible();
  await page.getByRole('button', { name: 'Send brief' }).click();

  const receipt = page.locator('.receipt');
  await expect(receipt).toBeFocused();
  await expect(receipt).toContainText('Demo request recorded');
  await expect(receipt).toContainText('Demo request — it was not sent to anyone.');
  await expect(receipt.locator('.receipt-reference')).not.toBeEmpty();
  await expect(receipt).toContainText('Nothing is booked unless you accept the quotation.');
  // A new, separate brief: the same service stays chosen, every answer is cleared.
  await page.getByRole('button', { name: 'Start another brief' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The project/ })).toBeVisible();
  await expect(page.getByLabel('Roughly how big is the room (or rooms) now?')).toHaveValue('');
  expect(errors).toEqual([]);
});

test('a step with nothing to ask is left out: a loft conversion has no "What changes" step', async ({ page }) => {
  await openForm(page, '?service=loft-and-cellar-conversions');
  await expect(page.locator('.steps > li')).toHaveCount(5);
  await expect(page.locator('.steps')).not.toContainText('What changes');
  await page.getByRole('radio', { name: 'The loft' }).check();
  await page.getByLabel(/headroom at the highest point/).fill('1.9');
  await page.getByRole('radio', { name: 'Detached house', exact: true }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Where you’re up to/ })).toBeFocused();
  await page.getByRole('radio', { name: 'Ideas so far' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or neighbourhood').fill('Walkley');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Lou Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0114 496 0999');
  await page.getByRole('button', { name: 'Continue' }).click();
  const notes = page.locator('.brief').getByRole('complementary', { name: 'Notes on your plan' });
  await expect(notes.locator('[data-note="headroom"]')).toContainText('2.2 m');
  await expect(notes.locator('[data-note="approvals"]')).toBeVisible();
  await expect(page.locator('.brief')).toContainText('1.9 m');
});

test('a step cannot be skipped: the problems are listed, linked and the first one focused', async ({ page }) => {
  await openForm(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  const summary = page.getByRole('alert');
  await expect(summary).toContainText('Choose a service.');
  await expect(page.getByRole('radio', { name: /Kitchen remodelling/ })).toBeFocused();
  await page.getByRole('radio', { name: /Bathrooms & en-suites/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose an option.');
  const group = page.getByRole('group', { name: 'What kind of bathroom project is it?' });
  await expect(group).toHaveAttribute('aria-describedby', /error/);
});

test('contact details: an email or a phone is needed, and a chosen reply method needs its detail', async ({ page }) => {
  await openForm(page, '?service=layout-changes');
  await expect(page.getByRole('radio', { name: /Knock-throughs & layout changes/ })).toBeChecked();
  await page.getByRole('checkbox', { name: 'Knock two rooms into one' }).check();
  await page.getByRole('radio', { name: 'Terraced house' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('checkbox', { name: 'Walls taken out or moved' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('radio', { name: 'Ideas so far' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or neighbourhood').fill('Crookes');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Sam Example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter an email address or a phone number.');
  await page.getByRole('radio', { name: 'Phone call' }).check();
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@lintel-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Add your phone number, or choose another way to contact you.');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0114 496 0999');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Check and send/ })).toBeVisible();
  await page.getByRole('button', { name: /Change\s*the project/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The project/ })).toBeFocused();
});

test('the helper the other specs use reaches "Check and send" with a structural change noted', async ({ page }) => {
  await briefToCheck(page);
  await expect(page.getByRole('heading', { level: 2, name: /Check and send/ })).toBeVisible();
  await expect(page.locator('.brief')).toContainText('Walls taken out or moved');
});

test('while the business pauses requests, the form gives way to the phone and email', async ({ page }) => {
  test.skip(!!process.env.SITE_URL_UNDER_TEST, 'demo only: pauses requests in the demo dashboard');
  // The owner pauses requests in the demo dashboard — the same switch as on a live website.
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/settings/inquiries');
  const toggle = page.getByRole('switch', { name: 'Take requests online' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.locator('form').filter({ has: toggle }).getByRole('button', { name: /^Save/ }).click();
  await expect(page.getByRole('status').or(page.getByRole('alert')).filter({ hasText: /saved/i }).first()).toBeVisible();
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Online requests are paused' })).toBeVisible();
  // The built page said "taking requests": the live refresh found the change and drew it.
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.quote-main').getByRole('link', { name: '0114 496 0732' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
});
