// Lintel Works' services and the questions the request form asks for each.
// `service-business-engine setup` installs them in a new Supabase project;
// after that the owner changes them in the dashboard (Services, Request form)
// and this file is only used for the development preview and the demo.
// Option ids and question keys are permanent: change a label freely, never
// reuse an id for a different meaning.
//
// Remodelling is project work, and nobody can price it from a form: the
// questions gather what a contractor needs to decide what to look at on a
// site visit — the kind of project, the rooms and rough size, what moves
// (walls, water, power), where the client is up to (ideas or drawings) and
// timing. They never ask for access codes, alarm details, when the house is
// empty, or anything financial beyond whether a budget has been set. The
// form's steps (src/quote/QuoteForm.tsx) group these keys into "The project",
// "What changes" and "Where you're up to".
import { defineServiceNiche } from '@profitstudio/service-business-engine';

const options = (...pairs: Array<[string, string]>) => pairs.map(([id, label]) => ({ id, label }));

export const niche = defineServiceNiche({
  id: 'home-remodeling',
  label: 'Home Remodeling Company',
  contact: { mode: 'email_or_phone', preferred: ['email', 'phone', 'text'] },
  location: { area: 'required', postcode: 'optional', address: 'hidden' },
  description: 'optional',
  questions: {
    // ---- The project -------------------------------------------------------
    property_type: {
      kind: 'select',
      label: 'What kind of home is it?',
      required: true,
      options: options(['terraced', 'Terraced house'], ['semi', 'Semi-detached house'], ['detached', 'Detached house'], ['bungalow', 'Bungalow'], ['flat', 'Flat or apartment'], ['other', 'Something else']),
    },
    property_age: {
      kind: 'select',
      label: 'Roughly when was it built?',
      help: 'Older houses are built differently — solid walls, lime plaster, timber floors — and that changes what we look at.',
      options: options(['pre-1919', 'Before 1919'], ['1919-1945', '1919 to 1945'], ['1945-1980', '1945 to 1980'], ['after-1980', 'After 1980'], ['unsure', 'Not sure']),
    },
    kitchen_scope: {
      kind: 'select',
      label: 'What kind of kitchen project is it?',
      required: true,
      options: options(
        ['same-layout', 'A new kitchen in the same layout'],
        ['new-layout', 'A new layout in the same room'],
        ['open-up', 'Opening the kitchen into another room'],
        ['move', 'Moving the kitchen to another room'],
      ),
    },
    room_size: {
      kind: 'number',
      label: 'Roughly how big is the room (or rooms) now?',
      help: 'A rough figure is fine — we measure at the visit.',
      unit: 'area',
      min: 1,
      max: 2000,
    },
    bathroom_scope: {
      kind: 'select',
      label: 'What kind of bathroom project is it?',
      required: true,
      options: options(
        ['same-layout', 'A refit in the same layout'],
        ['new-layout', 'A new layout'],
        ['new-room', 'A new bathroom or en-suite where there isn’t one'],
        ['bath-to-shower', 'Replacing a bath with a walk-in shower'],
      ),
    },
    bathroom_count: { kind: 'number', label: 'How many bathrooms or en-suites?', unit: 'count', integer: true, min: 1, max: 6 },
    extension_type: {
      kind: 'select',
      label: 'What kind of extension do you have in mind?',
      required: true,
      options: options(
        ['rear', 'Single-storey, at the back'],
        ['side-return', 'Side return (the passage beside the house)'],
        ['wrap-around', 'Wrap-around (back and side)'],
        ['two-storey', 'Two storeys'],
        ['garage', 'Converting an attached garage'],
        ['unsure', 'Not sure yet'],
      ),
    },
    extension_size: {
      kind: 'number',
      label: 'Roughly how much floor area would it add?',
      help: 'A guess is fine. If you have drawings, the figure on them.',
      unit: 'area',
      min: 1,
      max: 1000,
    },
    conversion_type: {
      kind: 'select',
      label: 'Which space are you converting?',
      required: true,
      options: options(['loft', 'The loft'], ['cellar', 'A cellar or basement'], ['both', 'Both']),
    },
    loft_headroom: {
      kind: 'number',
      label: 'In the loft: roughly how much headroom at the highest point?',
      help: 'From the top of the ceiling joists to the underside of the ridge. A guess is fine; leave it empty for a cellar.',
      unit: 'length',
      min: 0.5,
      max: 10,
    },
    cellar_condition: {
      kind: 'select',
      label: 'In a cellar: is it dry?',
      options: options(['dry', 'Dry'], ['damp', 'Damp in places'], ['water', 'Water gets in'], ['unsure', 'Not sure'], ['no-cellar', 'Not a cellar project']),
    },
    whole_home_parts: {
      kind: 'multiSelect',
      label: 'Which parts of the home are involved?',
      required: true,
      options: options(
        ['kitchen', 'Kitchen'],
        ['bathrooms', 'Bathrooms'],
        ['living', 'Living and dining rooms'],
        ['bedrooms', 'Bedrooms'],
        ['hall-stairs', 'Hall and stairs'],
        ['rewire', 'Rewiring'],
        ['heating', 'Heating and hot water'],
        ['extension', 'An extension or conversion as well'],
      ),
    },
    storeys: { kind: 'number', label: 'How many floors does the home have?', unit: 'count', integer: true, min: 1, max: 6 },
    layout_change: {
      kind: 'multiSelect',
      label: 'What would you like to change?',
      required: true,
      options: options(
        ['knock-through', 'Knock two rooms into one'],
        ['open-kitchen', 'Open the kitchen to the dining or living room'],
        ['new-wall', 'Add or move a partition wall'],
        ['widen-opening', 'Widen a doorway or opening'],
        ['stairs', 'Move or turn the stairs'],
      ),
    },
    walls_count: { kind: 'number', label: 'How many walls are involved?', help: 'Count each wall you’d like to take out, move or open up.', unit: 'count', integer: true, min: 1, max: 20 },

    // ---- What changes -------------------------------------------------------
    changes: {
      kind: 'multiSelect',
      label: 'What would move or change?',
      help: 'Choose all that apply — it tells us who needs to be involved.',
      required: true,
      options: options(
        ['walls', 'Walls taken out or moved'],
        ['plumbing', 'Sinks, toilets, showers or the boiler moved'],
        ['electrics', 'New sockets, lighting or circuits'],
        ['openings', 'New or wider windows or doors'],
        ['floors', 'New floors or underfloor heating'],
        ['finishes', 'Nothing structural — new fittings and finishes'],
      ),
    },
    load_bearing: {
      kind: 'select',
      label: 'If a wall is coming out: do you know whether it holds anything up?',
      help: 'Most people don’t. We look at the visit; a wall that carries load needs a structural engineer’s design.',
      options: options(['no-wall', 'No wall is coming out'], ['unsure', 'Not sure'], ['load-bearing', 'Yes — it is load-bearing'], ['not-load-bearing', 'Yes — it isn’t load-bearing'], ['engineer', 'We already have an engineer’s calculations']),
    },
    keep_facilities: { kind: 'yesNo', label: 'Do you need a working kitchen or bathroom throughout the work?', help: 'It decides how the work is phased — a temporary kitchen, or one bathroom at a time.' },

    // ---- Where you're up to ------------------------------------------------
    stage: {
      kind: 'select',
      label: 'Where are you up to?',
      required: true,
      options: options(
        ['ideas', 'Ideas so far'],
        ['sketches', 'Sketches or pictures of what we like'],
        ['drawings', 'Drawings from an architect or designer'],
        ['approved', 'Drawings with the approvals they need'],
      ),
    },
    approvals: {
      kind: 'select',
      label: 'Planning and building regulations',
      help: 'Extensions and conversions often need building-regulations approval, and some need planning permission. These are the homeowner’s to arrange; we explain what is involved.',
      options: options(['not-started', 'Not looked into yet'], ['in-hand', 'An architect or designer is dealing with it'], ['applied', 'Applied for'], ['approved', 'Approved'], ['unsure', 'Not sure what is needed']),
    },
    design_help: { kind: 'yesNo', label: 'Would you like help thinking through the layout?' },
    budget_set: {
      kind: 'select',
      label: 'Have you set a budget?',
      help: 'No figures needed here — it helps us know how to start the conversation.',
      options: options(['firm', 'Yes, a firm figure'], ['rough', 'A rough idea'], ['not-yet', 'Not yet — we’d like a sense of costs first']),
    },
    work_timing: {
      kind: 'select',
      label: 'When would you like the work to start?',
      help: 'A preference to plan around — not a booking. Start dates come with the written quotation.',
      options: options(['3-months', 'Within three months'], ['3-6-months', 'In three to six months'], ['6-12-months', 'In six to twelve months'], ['flexible', 'We’re flexible']),
    },
    access: {
      kind: 'multiSelect',
      label: 'Anything about access we should know?',
      options: options(
        ['parking', 'Limited parking, or no driveway'],
        ['no-skip', 'No room for a skip'],
        ['narrow', 'Steps or a narrow side passage only'],
        ['shared-wall', 'The work is on or near a wall shared with a neighbour'],
        ['flat-building', 'A flat in a shared building'],
      ),
    },
  },
  services: [
    {
      slug: 'kitchen-remodelling',
      name: 'Kitchen remodelling',
      summary: 'New kitchens, new layouts, and kitchens opened into the rooms beside them.',
      description:
        'A kitchen is the room most often re-planned: the sink moved to the window, an island where a wall was, the dining room joined on. We plan the whole job — strip-out, any wall or plumbing changes, electrics, plastering, floors — and fit the kitchen you choose.\n\nIf a wall comes out, the visit tells us whether it carries load. A load-bearing wall needs a structural engineer’s design and building-regulations approval before any work, which the homeowner arranges; we explain what is involved and work to the engineer’s design.\n\n- Strip-out and making good\n- Moving sinks, appliances and their services\n- New lighting and sockets, by a qualified electrician\n- Plastering, flooring and fitting\n- Kitchens supplied by you or sourced with you',
      priceNote: 'Priced after a site visit',
      questions: ['kitchen_scope', 'property_type', 'room_size', 'changes', 'load_bearing', 'keep_facilities', 'stage', 'budget_set', 'work_timing', 'access'],
    },
    {
      slug: 'bathroom-remodelling',
      name: 'Bathrooms & en-suites',
      summary: 'Bathroom refits, new layouts, and en-suites where there was a cupboard or a corner.',
      description:
        'Bathrooms are small rooms with a lot in them: waste runs, water, ventilation, waterproofing under the tiles. Moving a toilet or adding an en-suite depends on where the waste can go, so that is the first thing we look at.\n\n- Refits in the same layout\n- New layouts and walk-in showers\n- New en-suites and cloakrooms\n- Waterproofing, tiling and ventilation\n- Phased work when there is only one bathroom',
      priceNote: 'Priced after a site visit',
      questions: ['bathroom_scope', 'bathroom_count', 'property_type', 'changes', 'keep_facilities', 'stage', 'budget_set', 'work_timing', 'access'],
    },
    {
      slug: 'extensions',
      name: 'Extensions',
      summary: 'Single-storey, side-return, wrap-around and two-storey extensions.',
      description:
        'An extension changes how a house works, not only how big it is — usually a kitchen opened to the garden. We build from your architect’s or designer’s drawings and the approvals that go with them.\n\nPlanning permission, building-regulations approval and any party wall agreement are the homeowner’s to arrange, usually through their architect. If you are not there yet, tell us where you are up to and we will say honestly what comes first.\n\n- Groundwork, foundations and drainage\n- Walls, roofs and rooflights\n- Opening into the existing house, to an engineer’s design\n- Glazing, insulation and finishes',
      priceNote: 'Priced from drawings, after a site visit',
      questions: ['extension_type', 'extension_size', 'property_type', 'property_age', 'changes', 'stage', 'approvals', 'budget_set', 'work_timing', 'access'],
    },
    {
      slug: 'loft-and-cellar-conversions',
      name: 'Loft & cellar conversions',
      summary: 'Turning a loft or a cellar into rooms you use every day.',
      description:
        'Not every loft or cellar can become a room. Headroom, the roof’s structure, the stairs and — below ground — damp decide what is possible, so we look before anyone draws.\n\nConversions need building-regulations approval and often a structural engineer; some need planning permission. These are the homeowner’s to arrange; we explain what is involved.\n\n- Loft conversions with roof windows or dormers\n- A new staircase where it fits\n- Cellar conversions, with damp dealt with first\n- Insulation, electrics and finishes',
      priceNote: 'Priced after a site visit',
      questions: ['conversion_type', 'loft_headroom', 'cellar_condition', 'property_type', 'property_age', 'stage', 'approvals', 'budget_set', 'work_timing', 'access'],
    },
    {
      slug: 'whole-home-renovation',
      name: 'Whole-home renovation',
      summary: 'A house taken back and put together again, planned as one project.',
      description:
        'For a house that needs most things at once — layout, kitchen, bathrooms, rewiring, heating, plaster, floors. Done as one project, the messy work happens once and in the right order.\n\nWe agree the order of work with you first, including which rooms stay usable and when.\n\n- One plan and one programme for the whole house\n- Rewiring and heating, by qualified trades\n- Layout changes, kitchens and bathrooms\n- Plastering, joinery and decoration',
      priceNote: 'Priced in stages, after a site visit',
      questions: ['whole_home_parts', 'property_type', 'property_age', 'storeys', 'changes', 'load_bearing', 'stage', 'design_help', 'budget_set', 'work_timing', 'access'],
    },
    {
      slug: 'layout-changes',
      name: 'Knock-throughs & layout changes',
      summary: 'Rooms joined, walls moved, openings widened — the house re-planned from inside.',
      description:
        'The smallest remodelling projects often change a house the most: a wall between two reception rooms taken out, a kitchen opened to the dining room, a doorway made wide enough to see the garden.\n\nA wall that holds something up needs a steel or timber beam designed by a structural engineer, with building-regulations approval, before any work — the homeowner arranges both. We look at the visit and explain what we find.\n\n- Knock-throughs and widened openings\n- New partition walls\n- Moving radiators, sockets and switches that are in the way\n- Plastering, floors and making good',
      priceNote: 'Priced after a site visit',
      questions: ['layout_change', 'walls_count', 'property_type', 'property_age', 'load_bearing', 'changes', 'stage', 'design_help', 'work_timing'],
    },
  ],
});

export default niche;
