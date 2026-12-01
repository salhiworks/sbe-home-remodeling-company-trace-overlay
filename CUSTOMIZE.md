# Making Lintel Works yours

Most of the website is the owner's to change in the dashboard, without code.
A few things are code on purpose: the layout, the services' questions, the
colours a design can carry, the bundled photographs.

## In the dashboard (`/admin/`)

**Settings** — the business's name (it is the wordmark, the page titles and
the footer), phone, email, address, messaging link, the website's address,
**Region and currency** (language, time zone, currency — prices show only
once a currency is chosen), **Service areas** (name + postcode beginnings),
taking online requests on or off, the urgent notice, **Email** (the sender
name and address request emails come from — a separate setting: change the
sender name too when you rename the business). The default words
of the website name no business and no town: read every section of
**Website** anyway and make it yours.

**Services** — names, summaries, descriptions, starting price and price note
(the demo shows no starting prices: remodelling is priced after a visit, and
each service says so in its note),
a photo per service, which services are offered, and the request form's
questions. In a description, lines that start with `- ` become the
**Included** list on the service page; blank lines separate paragraphs.

**Projects** — the portfolio: title, place (a neighbourhood, never a street
address), month, services, summary, story and photos. Give a pair of photos
the roles **Before** and **After** with the same pair number and the project
page shows a before-and-after comparison. Only published projects are public.

**Website** — the words and pictures of `src/site/content.ts`:

| Section | What it controls |
|---|---|
| Brand | logo (optional, must read on dark graphite; otherwise the name is set as the wordmark under its red lintel), accent colour (Marker red, Teal, Umber, Indigo, Plum — every one keeps text readable), the short descriptor beside the name |
| Home page — top | the line above the headline, the headline (put words between `*asterisks*` for the italic accent), the introduction, the main photo, the button, the second link, and the title of the room strip under the photo (the strip itself lists your services) |
| Existing and proposed (the plan overlay) | show it or not, its title and introduction, and for each of the three built-in drawings (a knock-through, a rear extension, a bathroom) its name and three numbered notes. The drawings are illustrations in the code (`src/components/PlanOverlay.tsx`): rewrite the notes freely, keep note 1–3 matched to markers 1–3 |
| Home page — sections | “Nothing is priced from a form” (title, text, the list of what you need to know), the services and projects introductions, the steps of “How a project starts” (drawn as a programme, without dates), the closing call to action |
| About page | title, introduction, text, photo, up to four principles |
| Service areas page | title, introduction, photo (the list itself is in Settings) |
| Contact page | introduction, when you answer (optional) |
| Questions and answers | up to eight, shown on Contact and the project brief |
| Privacy page | the text. **Check it against how you really handle requests before publishing** |
| Footer | short line, legal line (company number…), Instagram, “Owner sign-in” link on or off |
| Search engines | the home page's description |

Save draft → Preview → Publish. Published words show at once; the pages search
engines read change at the next build (README, “Publishing”).

## Selling outside the UK

The demo business is in Sheffield, so the samples are British: English as
written in the UK, pounds, the London time zone, metres and postcodes. A
business elsewhere changes these in the dashboard, without code:

- **Settings → Region and currency.** *Language and region* (a code such as
  `en-US`, `en-IE`, `fr-FR`) sets how dates and amounts are written and
  the language every page declares (`<html lang>`, written into the pages at
  the next build). *Currency* — choose it before entering prices: it cannot
  change once amounts are recorded. *Time zone* — request times and the dates
  visitors may choose follow it (a new installation starts on UTC).
  *Measurements* — metric or imperial.
- **Number questions are in the business's unit.** An area question such as
  “Roughly how big is the room (or rooms) now?” asks in the unit *Measurements* names (m² or sq ft; the loft headroom question in m or ft); answers are
  stored as typed, never converted — so choose it before requests arrive.
- **Phone numbers.** Write the public phone (Settings → Contact methods) the
  way your customers dial it. The call link keeps only the digits and a
  leading `+`, so the international form (`+33 1 23 45 67 89`) works from
  anywhere. Visitors may type any number of 6–15 digits, with spaces,
  brackets, dots, dashes and a leading `+`.
- **Words that are code.** The form's own labels (“Postcode”, “Your name”…)
  and the page furniture are English in
  `src/quote/QuoteForm.tsx` and `src/components`; change them there for
  another language or for “ZIP code”. Everything the owner writes is in the
  dashboard.

## In the code

| To change | Edit | Then |
|---|---|---|
| The services and their questions for a **new** installation | `src/site/niche.ts` | `setup` installs them in a new project. On a running website, change them in the dashboard instead — never reuse an option id for a different meaning |
| The defaults of the dashboard's fields, or add a field | `src/site/content.ts` (+ the component that shows it) | Keep field ids: they are the stored keys |
| The accent colours the owner may choose | `src/site/palette.ts` → `ACCENTS` | Each must keep 4.5:1 with white text on it and as text on white and on trace yellow (`#f3e9c2`) — check before adding one |
| The plan overlay's drawings | `src/components/PlanOverlay.tsx` | Illustrations in SVG; keep three markers per drawing (the notes are numbered 1–3) and describe each drawing in its `existingLabel` / `proposedLabel` |
| Which step of the brief asks a question | `src/quote/QuoteForm.tsx` → `STEP_OF_KEY` | A question key not listed there is asked in “The project” |
| The notes on the plan in the brief | `src/quote/QuoteForm.tsx` → `planNotes` | Information only: never a price, a promise, or a judgement on the visitor's house |
| Colours, type, spacing | `src/styles/index.css` (tokens at the top) | DESIGN.md says what each is for |
| The demo | `src/site/demo.ts` | Fictional data only: `.example` addresses, drama-range phone numbers |
| The address and indexing | `.env` → `SITE_URL`, `SITE_INDEXING=off` | — |

### Replacing the bundled photographs

The bundled photographs are real stock photographs under the Pexels licence
(PHOTOS.md; credits in ASSETS.md) — illustration, never your business's work.
They fill the home page, the service pages and the About and Areas pages
until the owner uploads photos in the dashboard — the dashboard's photos
always win. Projects never use bundled photos on a live website.

To change the bundled set itself: put your masters (at least 2000 px wide)
in a folder **outside** the repository, edit `photos.json` (one entry per
photo: id, master file, widths, crop, alternative text), then in this folder:

```bash
npm install --no-save sharp@0.34.5          # once: the image tool (not part of the website)
node scripts/process-photos.mjs --masters <folder>
```

It writes AVIF and WebP at three or four widths to `public/photos/` and the
registry `src/site/photos.generated.ts`. Update PHOTOS.md with where each
photo came from and its licence. Never hotlink; never use a photo whose
licence you cannot state.

## Your own credentials, registrations and approvals

The website says nothing about qualifications, trade-body memberships,
insurance, warranties, guarantees or awards, because the demo business has
none to show. If yours are real, say so in your own words in the dashboard —
for example in **About page → Text**, a principle, or the footer's legal
line — with the registration numbers a customer can check:

- **Electrical work** (in England and Wales, notifiable work under Part P of
  the Building Regulations): who does it and how it is certified — for
  example your electrician's competent-person scheme registration.
- **Gas work** (boilers, gas hobs): only a Gas Safe registered engineer may do
  it; name who does it and their registration number.
- **Structural work, extensions and conversions:** the website says that the
  homeowner arranges the structural engineer, building-regulations approval,
  planning permission and any party wall notice. If your business arranges
  some of these as part of its service, change that wording in the services'
  descriptions (Services), the plan overlay's notes (Website) and the brief's
  notes (`planNotes` in `src/quote/QuoteForm.tsx`, the one place this is
  code) so that it says exactly what you do and what remains the homeowner's.
- **Insurance, warranties, guarantees:** only what you actually provide, with
  its terms.

Never copy another firm's credentials, and never add a rating or a review
you cannot show.

### What to leave alone

- The request form's rules (validation, request keys, retries, a changed
  form, a paused business) belong to the engine's form controller. Change the
  layout in `src/quote/QuoteForm.tsx`, never the rules.
- `src/site/templates.tsx` renders the same components the browser does; the
  data it embeds is public data only. Never pass it anything private.
- The dashboard is the engine's (`/admin/`). Do not build another one.
