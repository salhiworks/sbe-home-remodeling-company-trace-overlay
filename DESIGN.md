# Lintel Works — design notes

**Starter:** `home-remodeling-company-trace-overlay` · **Design:** The Trace
Overlay · **Brand:** Lintel Works (a fictional home-remodelling company in
Sheffield, UK — demonstration content) · **Concept study:**
`concepts/home-remodeling-company-trace-overlay/`.

## The business

**What a remodelling company sells.** Project work on a lived-in house:
kitchens (new, re-planned, opened into the next room, moved), bathrooms and
en-suites, knock-throughs and layout changes, extensions (single-storey rear,
side-return, wrap-around, two-storey, garage conversions), loft and cellar
conversions, and whole-home renovation where most things happen at once.
Each project is different, and most of its cost and risk is decided by what
nobody can see from a message: which walls carry load, where the drains and
soil pipe run, what is under the floors, what the roof structure allows, how
the house is reached from the street.

**So nothing is priced from a form.** A contractor reads a brief to decide
what to look at on a **site visit**, and quotes after it — usually room by
room, with what is included and excluded. The website says this everywhere a
price might be expected: the services carry a pricing note ("Priced after a
site visit"), never a starting price; the home page has a section called
*Nothing is priced from a form*; the brief ends with "it is not a booking and
not a price".

**What the contractor needs before the visit** (the brief's questions,
`src/site/niche.ts`):

- **the kind of project and its scope** — for a kitchen: same layout, new
  layout, opened into another room, or moved; for an extension: rear,
  side-return, wrap-around, two-storey, garage;
- **the house** — terraced, semi, detached, bungalow, flat; roughly when it was
  built (solid walls, lime plaster and timber floors change the method);
- **rough size** — of the room, the extension, a loft's headroom at the ridge
  (a loft under about 2.2 m usually needs the roof altered or the ceilings
  below lowered — a widely used rule of thumb, not a regulation);
- **what moves** — walls, water and waste, electrics, openings, floors — which
  decides who must be involved;
- **whether a wall is load-bearing**, as far as the client knows (most do not);
- **where they are up to** — ideas, sketches, an architect's drawings, drawings
  with approvals — and, for extensions and conversions, where planning and
  building regulations stand;
- **whether a budget is set** (firm / rough / not yet) — never a figure; the
  engine's own budget field, with ranges in the owner's currency, can be
  switched on by the owner and the brief then shows it;
- **timing** as a preference, not a booking; whether a kitchen or bathroom must
  stay usable (it decides the phasing);
- **access** — parking, room for a skip, a narrow side passage, a shared wall
  with a neighbour, a flat in a shared building.

**What the form never asks:** door or alarm codes, when the house is empty,
key arrangements, bank or card details, income or credit, a budget figure.
The description field says so ("Please don't include bank or card details,
or door or alarm codes").

**What a quotation is and is not.** A written quotation sets out the scope;
accepting it is what agrees work. The brief asks for a visit and a quotation;
it is not a booking, not a price, and commits the visitor to nothing.

**Regulated and structural work, said plainly and generally** (UK, England
and Wales as the demo's frame):

- Removing or altering a **load-bearing wall** needs a beam (steel or timber)
  designed by a **structural engineer**, and **building-regulations approval**
  before the work. Extensions and loft and cellar conversions need
  building-regulations approval and often an engineer; some extensions and
  roof alterations need **planning permission** (others are permitted
  development, which still has conditions).
- Work on or near a wall shared with a neighbour may need notice under the
  **Party Wall etc. Act 1996**.
- **These are the homeowner's to arrange**, usually through their architect or
  designer — the website says exactly that, and that the contractor explains
  what is involved and builds to the approved drawings and the engineer's
  design. (An owner whose firm does arrange some of them changes the wording:
  CUSTOMIZE.md, "Your own credentials, registrations and approvals".)
- New circuits are installed and **certified by a qualified electrician**; gas
  work needs a Gas Safe registered engineer. The website names no scheme, no
  registration, no insurance and no warranty — the demo business has none to
  show; CUSTOMIZE.md tells a real owner where to add theirs.

**Not claimed anywhere:** fixed prices, durations or start dates, "permits
handled", design-build credentials, warranties, guarantees, awards, ratings,
reviews, years in business, client results, before/after transformations.
The demo projects are labelled as demonstrations; each shows one place, and
its words describe only what its photographs show. Two of the six show work
in progress, because that is what remodelling mostly looks like.

## The idea: the trace overlay

How a remodelling proposal is actually made: the house is measured and drawn
**as existing**; a sheet of yellow **tracing paper** goes over the drawing, and
the **proposal** is sketched on it — walls to come out dashed, new walls and
beams in red, the new kitchen, the moved sink, notes in the margin. Then the
sheet is lifted and laid back down while client and builder talk it through.
Existing underneath, proposed on top: that gesture is what remodelling *is*,
and no other trade's website can borrow it.

### Signature component: the plan overlay

`src/components/PlanOverlay.tsx`, on the home page right under the hero.
Three illustrated drawings — **opening up a kitchen** (a terraced ground
floor), **a rear extension**, **re-planning a bathroom** — each drawn twice in
SVG: existing (graphite on white) and proposed (graphite, dashed red removals,
red new work, Caveat hand notes, numbered markers) on a trace-yellow sheet.
A native range input slides the trace sheet across the existing plan
(arrow keys; screen readers hear "54% proposed plan, 46% existing plan"),
with **Existing** and **Proposed** buttons for the two ends and a choice of
drawing. Beside it, three numbered notes say what each marked change *means
before anything can be priced* — the engineer and approvals for the wall, the
waste route for the sink, the party wall for the extension. Each drawing has
a full-sentence description (`role="img"`). Without JavaScript (and as built)
the two sheets stand side by side. The owner renames the drawings and
rewrites the notes in the dashboard; the drawings are labelled as
illustrations, "not a client's house".

### The project brief (request form)

`src/quote/QuoteForm.tsx`: the engine's headless controller arranged the way a
remodelling job is scoped — **The project → What changes → Where you're up to
→ The house → Your details → Check and send**. The service's questions are
spread across the first three steps by key (`STEP_OF_KEY`); a step with
nothing to ask for that service is left out (a loft conversion has five
steps). Project choices carry the same small plan glyphs as the room strip.

Two things belong only to this trade:

- **Notes on your plan** — a trace-yellow panel beside "What changes" that
  fills in from the visitor's own answers: a wall that may hold something up
  (engineer, approvals, the homeowner arranges), water and waste moving (the
  route is traced at the visit), new electrics (a qualified electrician
  certifies), new openings, drawings and approvals for extensions and
  conversions, a shared wall (party wall notice), damp in a cellar, low loft
  headroom. Information, never a price or a judgement.
- **The draft brief** — "Check and send" lays the answers out as a draft
  project brief on trace, grouped by step, stamped *Not a quotation*, with the
  notes repeated, before the visitor sends it.

The receipt says what happens next: a reply to arrange a visit, a written
quotation after it, nothing booked unless accepted.

## Composition

Unlike the collection's other starters (LIMNER's split hero with a finish
schedule, Ashlar & Rowan's arches and centred wordmark, Verge & Valley's
title-block drawing set, Clearday's two doors):

1. **A trace-paper hero** — under the graphite header, the whole hero is a
   sheet of trace yellow: the headline in Fraunces with a marker-red italic
   accent ("Same house. *A better plan.*"), the photograph in a graphite frame
   with a hard graphite offset shadow, as if pinned under the sheet.
2. **The room strip** — a white sheet overhanging the hero's bottom edge, a
   hand-lettered label "Start with the room", and the six services as small
   plan glyphs; each opens the brief with that project chosen.
3. **The plan overlay** (signature), on stone.
4. **Nothing is priced from a form** — a portrait photograph of freshly cut
   openings, the reasoning, and a trace note pinned at a slight angle listing,
   in a hand, what the visit needs to find out.
5. **Services** as a ruled index with the plan glyphs.
6. **Projects** — one large, two small, tagged "Illustration".
7. **How a project starts** — drawn as a **building programme**: one bar per
   stage, each starting where the last ends, the last ("You decide") in the
   accent; deliberately no dates.
8. The areas line, then a graphite **closing band** with a tilted trace sheet
   holding the call to action.

Inner pages reuse the vocabulary: trace sheets for "Included", the contact
card, the brief and its notes; hard offset shadows; 2 px graphite frames
around photographs.

## Type

- **Fraunces** (variable, OFL; `@fontsource-variable/fraunces` 5.3.0, `wght`
  axis, latin, normal and italic) — the voice: headlines, section titles,
  service and project names at 560 with optical sizing; the italic for the
  one accent phrase. A soft serif suits renovated homes and keeps clear of
  LIMNER's condensed grotesque and Verge & Valley's Archivo.
- **Hanken Grotesk** (variable, OFL; `@fontsource-variable/hanken-grotesk`
  5.3.0) — everything practical: body, form, labels (uppercase, tracked).
- **Caveat** (variable, OFL; `@fontsource-variable/caveat` 5.3.0) — only for
  the hand notes on the drawings, the "Start with the room" label, the visit
  list and the brief's stamp: what a builder writes on trace.
- Fallback faces with `size-adjust` (Georgia for Fraunces, Arial for Hanken)
  so a late web font does not re-wrap the hero; the display font is preloaded
  (`vite.config.ts`).

## Colour

| Token | Value | Use |
|---|---|---|
| `--graphite` | `#1f2427` | header, closing, footer; text |
| `--paper` | `#ffffff` | page |
| `--stone` | `#f2f1ec` | the overlay band, aside panels |
| `--trace` | `#f3e9c2` | tracing paper: the hero, the proposed sheet, notes, brief, "Included" |
| `--marker` | `#b3361f` | new work in the drawings, note numbers (fixed: it carries meaning) |
| `--pencil` | `#5b6064` | secondary text (5.2:1 on trace, 6.4:1 on white) |
| `--accent` | owner's choice | buttons, links, the wordmark's lintel |

Accents the owner may pick (`src/site/palette.ts`): Marker red `#b3361f`,
Teal `#2f5d62`, Umber `#7a4b1e`, Indigo `#3d4f7a`, Plum `#5a3e6b` — each at
least 4.98:1 as text on trace yellow and 6:1 with white text on it. Text on
graphite is `#f4f2ec` (14.7:1) or trace yellow (12.9:1).

## Motion

Small and physical: buttons lift by a pixel on hover and press into their
shadow, the room tiles fill with trace, arrows nudge. The overlay sheet moves
only when the visitor moves it. `prefers-reduced-motion` removes every
transition (tested).

## Photographs

Eighteen real Pexels photographs (PHOTOS.md, ASSETS.md): a bright open-plan
kitchen and living room for the hero; finished rooms for kitchens, bathrooms
and an extension's glazing; and — unusually for a builder's site — honest
work-in-progress photographs (a stripped cellar, a flat mid-works with new
openings propped, a house taken back to its studs), because that is what
remodelling looks like before the finished photograph. Brand marks on
appliances, buckets and bags, roof-window badges and a house number are
lightly blurred (non-generative); a framed photograph showing a person was
cropped out. No before/after pairs: none of the sets is a genuine matching
pair.

## Accessibility notes

One `h1` per page; the room strip is a labelled navigation; the overlay's
choice of drawing and its two end buttons use `aria-pressed`; the slider has
a value text; drawings are `role="img"` with a sentence each; the brief's
steps are an ordered list with `aria-current="step"`, its notes a labelled
complementary region; touch targets at least 44 px at 390 and 320 px
(tested); focus rings in the accent on light, in trace yellow on graphite.
