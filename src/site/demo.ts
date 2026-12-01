// The demo: a complete fictional Lintel Works, run entirely in the browser by
// the engine's Demo Engine (`npm run dev:demo`, `npm run build:demo`). It makes
// no Supabase or Resend request and is never indexed. Everything here is
// invented: the business, its contact details (a reserved .example domain and
// an Ofcom drama-range Sheffield number) and the requests. The projects are
// EXAMPLES of how a remodelling company presents its work, illustrated with
// real stock photographs (Pexels, PHOTOS.md): each shows one place, and
// describes only what its photographs show — no client, place, date, cost,
// duration, "before" state or outcome is claimed. Two of them show work in
// progress, which is what remodelling mostly looks like.
import type { DemoOptions } from '@profitstudio/service-business-engine/demo';
import { niche } from './niche';
import { PHOTOS, type PhotoId } from './photos.generated';

const base = typeof import.meta.env === 'object' && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/';
/** A bundled photo at its largest processed width (the website itself picks the right size). */
const photo = (id: PhotoId, extra: { role?: 'before' | 'after' | 'detail'; pairKey?: number } = {}) => ({
  src: `${base}photos/${id}-${Math.max(...PHOTOS[id].widths)}.webp`,
  alt: PHOTOS[id].alt,
  width: PHOTOS[id].width,
  height: PHOTOS[id].height,
  role: 'detail' as const,
  ...extra,
});

const EXAMPLE = 'An example of how a project is presented here, illustrated with stock photographs (credited in the starter) — not this business’s own work.';

export const demo: DemoOptions = {
  niche,
  storageKey: 'lintel-works-demo',
  // The demo business's own words (the schema's defaults name no business or town).
  content: {
    'home.eyebrow': 'Home remodelling · Sheffield',
    'home.intro': 'Remodelling for Sheffield homes that work against the people in them — rooms opened up, kitchens and bathrooms re-planned, extensions and conversions built. Every project starts with a visit, never a price from a form.',
    'about.intro': 'Lintel Works remodels lived-in houses across Sheffield — Victorian terraces, stone semis, post-war houses: kitchens, bathrooms, knock-throughs, extensions and conversions, one project at a time.',
    'areas.intro': 'Remodelling means many visits to one house, so we keep to the south and west of Sheffield. If your area is not listed, ask anyway — we will tell you straight away.',
    'footer.note': 'Home remodelling in Sheffield.',
    'seo.description': 'Lintel Works remodels homes across Sheffield: kitchens, bathrooms, knock-throughs, extensions, loft and cellar conversions and whole-home renovation. Every project starts with a site visit.',
  },
  business: {
    name: 'Lintel Works',
    locale: 'en-GB',
    timezone: 'Europe/London',
    currency: 'GBP',
    units: 'metric',
    countryCode: 'GB',
    email: 'hello@lintelworks.example',
    phone: '0114 496 0732',
  },
  // No starting prices: remodelling is priced after a visit (each service's own note says so).
  prices: {
    'kitchen-remodelling': { startingPriceMinor: null },
    'bathroom-remodelling': { startingPriceMinor: null },
    extensions: { startingPriceMinor: null },
    'loft-and-cellar-conversions': { startingPriceMinor: null },
    'whole-home-renovation': { startingPriceMinor: null },
    'layout-changes': { startingPriceMinor: null },
  },
  areas: [
    { name: 'Nether Edge', postcodePrefixes: ['S7'] },
    { name: 'Sharrow', postcodePrefixes: ['S7', 'S11'] },
    { name: 'Ecclesall', postcodePrefixes: ['S11'] },
    { name: 'Hunters Bar', postcodePrefixes: ['S11'] },
    { name: 'Crookes', postcodePrefixes: ['S10'] },
    { name: 'Walkley', postcodePrefixes: ['S6'] },
    { name: 'Hillsborough', postcodePrefixes: ['S6'] },
    { name: 'Woodseats', postcodePrefixes: ['S8'] },
  ],
  projects: [
    {
      slug: 'kitchen-and-dining-as-one-room',
      title: 'A kitchen and dining room as one',
      summary: 'Example: a long kitchen wall and a dining table in one open room.',
      story: `${EXAMPLE}\n\nThe photograph shows a single room: a run of black and oak kitchen units with a marble splashback along one wall, and a dining table with six chairs under a brass pendant light. Joining a kitchen to a dining room is the most common remodelling project — and the wall between them is where the questions start: does it carry load, and where do the services run?`,
      services: ['kitchen-remodelling', 'layout-changes'],
      featured: true,
      images: [photo('proj-kitchen-dining')],
    },
    {
      slug: 'glazed-garden-room',
      title: 'A glazed garden room',
      summary: 'Example: a room with glazed doors from floor to ceiling, looking onto trees.',
      story: `${EXAMPLE}\n\nThe photograph shows a garden room: tall white-framed glazed doors on one side, a tiled floor, and wicker chairs around a table among plants. A glazed room on the back of a house is usually an extension, with the approvals and the engineer’s design that go with one.`,
      services: ['extensions'],
      featured: true,
      images: [photo('proj-garden-room')],
    },
    {
      slug: 'an-opening-in-a-block-wall',
      title: 'An opening in a block wall, mid-works',
      summary: 'Example of work in progress: a flat with new openings cut and propped.',
      story: `${EXAMPLE}\n\nThe three photographs show one flat in the middle of the work: a wide new opening in a block wall with props still in place, walls cut back around the windows, and materials stacked on the bare floor. This is what remodelling looks like halfway through — and why the order of work is planned before it starts.`,
      services: ['layout-changes', 'whole-home-renovation'],
      featured: true,
      images: [photo('proj-opening-1'), photo('proj-opening-2'), photo('proj-opening-3')],
    },
    {
      slug: 'a-bathroom-with-a-separate-toilet',
      title: 'A bathroom with a separate toilet',
      summary: 'Example: a tiled bathroom with a double basin, a glass shower and a toilet in its own compartment.',
      story: `${EXAMPLE}\n\nThe photograph shows a tiled bathroom with a wall-hung double basin unit, a frameless glass shower enclosure and, through an open door, a toilet in its own small compartment. Where a toilet can sit is decided by where its waste can reach the soil pipe.`,
      services: ['bathroom-remodelling'],
      images: [photo('proj-bathroom')],
    },
    {
      slug: 'a-bedroom-under-the-roof',
      title: 'A bedroom under the roof',
      summary: 'Example: a double bed under a sloping timber ceiling with a roof window.',
      story: `${EXAMPLE}\n\nThe photograph shows a bedroom in a roof space: a timber-clad sloping ceiling, an open roof window with sky beyond, and a double bed under the slope. Whether a loft can become a room like this depends first on its headroom and the structure of the roof.`,
      services: ['loft-and-cellar-conversions'],
      images: [photo('proj-loft')],
    },
    {
      slug: 'a-house-back-to-its-frame',
      title: 'A house taken back to its frame',
      summary: 'Example of work in progress: walls stripped to their studs, joists and brickwork showing.',
      story: `${EXAMPLE}\n\nThe two photographs show one house stripped back: a partition taken down to its timber studs, the ceiling opened to the joists, a brick chimney breast and old doors leaning against the wall. A whole-home renovation often starts like this, so the wiring, plumbing and structure can be seen before the new layout is fixed.`,
      services: ['whole-home-renovation'],
      images: [photo('proj-frame-1'), photo('proj-frame-2')],
    },
  ],
  leads: [
    { name: 'Ada Fenwick', service: 'kitchen-remodelling', ageHours: 3, status: 'new', area: 'Nether Edge', seen: false, note: 'Wants the kitchen opened into the dining room.' },
    { name: 'Tomasz Brightwell', service: 'extensions', ageHours: 30, status: 'contacted', area: 'Crookes' },
    { name: 'Priya Okafor', service: 'bathroom-remodelling', ageHours: 72, status: 'quote_sent', estimatedValueMinor: 1450000, area: 'Ecclesall' },
    { name: 'Morven Lisle', service: 'loft-and-cellar-conversions', ageHours: 160, status: 'won', estimatedValueMinor: 5200000, area: 'Walkley' },
  ],
  owner: { email: 'owner@lintelworks.example', password: 'lintel-demo' },
};

export default demo;
