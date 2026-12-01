// The words, photos and choices the owner edits in the dashboard
// (/admin/ → Website). Every field has a default, so the website is complete
// before anything is edited — and every default is true of any remodelling
// company: no business name, no town, no claim (the demo's Lintel Works and
// Sheffield words are in demo.ts). Bounded on purpose: the owner changes
// content, never the layout. Field ids are permanent — rename a label, never
// an id. See CUSTOMIZE.md for what each section controls.
import { defineSiteContent } from '@profitstudio/service-business-engine';
import { ACCENTS, DEFAULT_ACCENT } from './palette';

export const siteContent = defineSiteContent({
  sections: [
    {
      id: 'brand',
      label: 'Brand',
      description: 'Your logo and the accent colour of buttons and links. The business name, phone and email are in Settings.',
      fields: [
        { id: 'brand.logo', type: 'image', label: 'Logo', default: null, aspect: 'wide, transparent background', help: 'Optional. A wide PNG or WebP on a transparent background, at least 400 px wide, that reads on dark graphite. Without one, the business name is set as the wordmark.' },
        { id: 'brand.accent', type: 'color', label: 'Accent colour', default: DEFAULT_ACCENT, options: [...ACCENTS], help: 'Buttons and links. Every choice keeps text readable.' },
        { id: 'brand.descriptor', type: 'text', label: 'What you do, in a few words', default: 'Home remodelling', maxLength: 40, required: true, help: 'Shown beside your name in the header.' },
      ],
    },
    {
      id: 'home',
      label: 'Home page — top',
      fields: [
        { id: 'home.eyebrow', type: 'text', label: 'Line above the headline', default: 'Kitchens · bathrooms · extensions · conversions', maxLength: 60, help: 'For example your trade and your town.' },
        { id: 'home.headline', type: 'text', label: 'Headline', default: 'Same house. *A better plan.*', maxLength: 70, required: true, help: 'Put a word or two between *asterisks* to set them in the italic accent.' },
        { id: 'home.intro', type: 'longText', label: 'Introduction', default: 'Remodelling for homes that work against the people in them — rooms opened up, kitchens and bathrooms re-planned, extensions and conversions built. Every project starts with a visit, never a price from a form.', maxLength: 300 },
        { id: 'home.heroImage', type: 'image', label: 'Main photo', default: null, aspect: '4:3', help: 'Landscape, at least 2000 px wide: a finished room of your own. Without one, the bundled demonstration photograph is shown.' },
        { id: 'home.primaryCta', type: 'text', label: 'Main button', default: 'Start a project brief', maxLength: 30, required: true, help: 'Opens the request form.' },
        { id: 'home.secondaryLabel', type: 'text', label: 'Second link', default: 'See the projects', maxLength: 30 },
        { id: 'home.secondaryLink', type: 'link', label: 'Second link goes to', default: '/projects/', allow: ['path', 'anchor'] },
        { id: 'home.roomsTitle', type: 'text', label: 'Room strip: title', default: 'Start with the room', maxLength: 40, help: 'The row of services under the main photo; each opens the request form with that service chosen.' },
      ],
    },
    {
      id: 'overlay',
      label: 'Existing and proposed (the plan overlay)',
      description: 'The drawings themselves are illustrations built into the design: a knock-through, a rear extension and a bathroom. You can rename each one and rewrite its three numbered notes; the numbers match the markers on the drawing.',
      fields: [
        { id: 'overlay.show', type: 'toggle', label: 'Show the plan overlay on the home page', default: true },
        { id: 'overlay.title', type: 'text', label: 'Title', default: 'Existing, then proposed', maxLength: 60 },
        { id: 'overlay.intro', type: 'longText', label: 'Introduction', default: 'Remodelling is drawn on tracing paper laid over the house as it is. Slide the sheet across to see what changes — and what each change means before anyone can price it.', maxLength: 300 },
        {
          id: 'overlay.scenarios',
          type: 'list',
          label: 'Drawings',
          itemLabel: 'Drawing',
          maxItems: 3,
          fields: [
            { id: 'name', type: 'text', label: 'Name', default: '', maxLength: 40, required: true },
            { id: 'note1', type: 'longText', label: 'Note 1', default: '', maxLength: 240 },
            { id: 'note2', type: 'longText', label: 'Note 2', default: '', maxLength: 240 },
            { id: 'note3', type: 'longText', label: 'Note 3', default: '', maxLength: 240 },
          ],
          default: [
            {
              name: 'Opening up a kitchen',
              note1: 'Wall out. If it holds anything up, a structural engineer designs the beam and building-regulations approval comes first. The homeowner arranges both; we look at the visit and explain what is involved.',
              note2: 'Sink to the window. A new waste needs a fall all the way to the drain, so we check the route before promising the layout.',
              note3: 'New sockets and lighting, installed and certified by a qualified electrician.',
            },
            {
              name: 'A rear extension',
              note1: 'New floor area on the garden. Some extensions need planning permission and all need building-regulations approval — the homeowner’s to arrange, usually through an architect.',
              note2: 'The old back wall becomes an opening, carried on a beam designed by a structural engineer.',
              note3: 'Building on or near a shared wall may need a party wall notice to the neighbour. The homeowner serves it; we explain when.',
            },
            {
              name: 'Re-planning a bathroom',
              note1: 'The wall between the bathroom and the separate toilet comes out — usually a light partition, but we check before saying so.',
              note2: 'The toilet moves only as far as its waste can reach the soil pipe. That one fact decides most bathroom layouts.',
              note3: 'A walk-in shower: waterproofing under the tiles, and an extractor fan vented outside.',
            },
          ],
        },
      ],
    },
    {
      id: 'homeSections',
      label: 'Home page — sections',
      fields: [
        { id: 'home.visitTitle', type: 'text', label: 'Site visit: title', default: 'Nothing is priced from a form.', maxLength: 80 },
        { id: 'home.visitBody', type: 'longText', label: 'Site visit: text', default: 'A remodelling price depends on things nobody can see in a message: which walls carry load, where the drains run, what is under the floor. So the request form asks what you want to change and where you are up to, and the first real step is a visit to the house. The written quotation comes after that, with the scope set out room by room.', maxLength: 700 },
        {
          id: 'home.visitList',
          type: 'list',
          label: 'Site visit: what we need to know',
          itemLabel: 'Item',
          maxItems: 6,
          fields: [{ id: 'text', type: 'text', label: 'Item', default: '', maxLength: 80, required: true }],
          default: [
            { text: 'Which rooms, and roughly how big' },
            { text: 'Whether walls, water or electrics move' },
            { text: 'Where you are up to: ideas or drawings' },
            { text: 'Access to the house and the street' },
            { text: 'When you would like to start' },
          ],
        },
        { id: 'home.servicesIntro', type: 'longText', label: 'Services: introduction', default: 'Six kinds of project, from one room to the whole house.', maxLength: 300 },
        { id: 'home.workTitle', type: 'text', label: 'Projects: title', default: 'Projects', maxLength: 60 },
        { id: 'home.workIntro', type: 'longText', label: 'Projects: introduction', default: 'Kitchens, bathrooms, extensions and whole houses.', maxLength: 300 },
        { id: 'process.title', type: 'text', label: 'How a project starts: title', default: 'How a project starts', maxLength: 60 },
        {
          id: 'process.steps',
          type: 'list',
          label: 'How a project starts: steps',
          itemLabel: 'Step',
          maxItems: 6,
          fields: [
            { id: 'title', type: 'text', label: 'Step', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Explanation', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'Your project brief', body: 'The request form: what you want to change, where you are up to, and how to reach you. About five minutes, and it commits you to nothing.' },
            { title: 'A visit to the house', body: 'We look at the walls, floors, drains and access, and talk through what you want. This is where the real scope is set.' },
            { title: 'Drawings and approvals, where needed', body: 'Structural changes, extensions and conversions need drawings, an engineer’s design and approvals. These are the homeowner’s to arrange; we tell you plainly what applies.' },
            { title: 'A written quotation', body: 'The scope room by room, what is included and what is not, and the price — to read in your own time.' },
            { title: 'You decide', body: 'Work is agreed only when you accept the quotation. Until then nothing is booked and nothing is owed.' },
          ],
        },
        { id: 'home.closingTitle', type: 'text', label: 'Closing: title', default: 'Tell us what isn’t working.', maxLength: 60 },
        { id: 'home.closingBody', type: 'longText', label: 'Closing: text', default: 'A project brief is not a booking and not a price. It starts the conversation, and you decide once you have the written quotation.', maxLength: 300 },
      ],
    },
    {
      id: 'about',
      label: 'About page',
      fields: [
        { id: 'about.title', type: 'text', label: 'Title', default: 'Builders who start with the plan.', maxLength: 80, required: true },
        { id: 'about.intro', type: 'longText', label: 'Introduction', default: 'We remodel lived-in houses: kitchens, bathrooms, knock-throughs, extensions and conversions, one project at a time.', maxLength: 400 },
        { id: 'about.body', type: 'longText', label: 'Text', default: 'Most of the problems in a remodelling project are decided before anyone picks up a tool: a wall that turns out to be load-bearing, a drain in the wrong place, a start date nobody planned the kitchen around. So we spend time on the plan — at the visit, in the quotation, and in the order of work — and we say plainly what we do and what the homeowner, their architect or their engineer needs to arrange.\n\nWe work with the trades a remodelling project needs, and we keep one person as your point of contact from the first visit to the last day.', maxLength: 2000 },
        { id: 'about.image', type: 'image', label: 'Photo', default: null, aspect: '4:3', help: 'Without one, the bundled demonstration photograph is shown.' },
        {
          id: 'about.principles',
          type: 'list',
          label: 'How we work',
          itemLabel: 'Principle',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 50, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'The visit before the price', body: 'We do not quote remodelling work we have not seen. The visit is where the scope is set.' },
            { title: 'Plain about who does what', body: 'Engineers, approvals and party wall notices are named in the quotation, with who arranges each.' },
            { title: 'A house you can live in', body: 'Work phased so a kitchen or bathroom stays usable where it can, dust kept down, the site left tidy each day.' },
          ],
        },
      ],
    },
    {
      id: 'areas',
      label: 'Service areas page',
      description: 'The list of areas itself is in Settings → Service areas.',
      fields: [
        { id: 'areas.title', type: 'text', label: 'Title', default: 'Where we work', maxLength: 60, required: true },
        { id: 'areas.intro', type: 'longText', label: 'Introduction', default: 'Remodelling means many visits to one house, so we keep to the areas below. If yours is not listed, ask anyway — we will tell you straight away.', maxLength: 400 },
        { id: 'areas.image', type: 'image', label: 'Photo', default: null, aspect: '16:9', help: 'Without one, the bundled demonstration photograph is shown.' },
      ],
    },
    {
      id: 'contact',
      label: 'Contact page',
      description: 'Your phone number, email and address are in Settings → Business details.',
      fields: [
        { id: 'contact.intro', type: 'longText', label: 'Introduction', default: 'The quickest way to a site visit is a project brief. For anything else, call or email.', maxLength: 300 },
        { id: 'contact.hours', type: 'text', label: 'When you answer', default: '', maxLength: 80, help: 'Optional, e.g. “Monday to Friday, 8 am to 5 pm”. Leave empty to hide it.' },
      ],
    },
    {
      id: 'faq',
      label: 'Questions and answers',
      fields: [
        { id: 'faq.title', type: 'text', label: 'Title', default: 'Questions', maxLength: 60 },
        {
          id: 'faq.items',
          type: 'list',
          label: 'Questions',
          itemLabel: 'Question',
          maxItems: 8,
          fields: [
            { id: 'question', type: 'text', label: 'Question', default: '', maxLength: 120, required: true },
            { id: 'answer', type: 'longText', label: 'Answer', default: '', maxLength: 600 },
          ],
          default: [
            { question: 'Is sending a project brief the same as booking?', answer: 'No. It asks for a visit and a quotation. Nothing is booked until you have read the written quotation and accepted it.' },
            { question: 'Can you give me a rough price from the form?', answer: 'No — and nobody honest can. The price of remodelling depends on what is behind the walls and under the floors. The visit comes first; the written quotation follows.' },
            { question: 'Do I need an architect?', answer: 'For an extension, a conversion or a structural change, usually yes, or a designer: someone has to produce the drawings the approvals are based on. For a refit in the same layout, usually not. We will tell you at the visit which applies.' },
            { question: 'Who arranges planning permission, building regulations and the engineer?', answer: 'The homeowner — often through their architect. We explain what your project is likely to need and work to the approved drawings and the engineer’s design.' },
            { question: 'Can we stay at home during the work?', answer: 'Usually, yes. We plan the order of work so a kitchen or a bathroom stays usable where it can, and tell you in advance about the noisy, dusty days.' },
          ],
        },
      ],
    },
    {
      id: 'privacy',
      label: 'Privacy page',
      description: 'Check this text against how you actually handle requests before you publish.',
      fields: [
        {
          id: 'privacy.body',
          type: 'longText',
          label: 'Text',
          maxLength: 5000,
          default:
            'When you send a project brief through this website, we receive what you enter: your name, your email address and/or phone number, the area (and postcode, if you give it), your answers about the project and any description. We use them only to reply to you, to arrange a visit and to prepare a quotation.\n\nYour request is stored in this website’s own database, which only the owners of the business can open after signing in. It is never sold or used for advertising.\n\nThis website does not use advertising or tracking cookies, and the request form does not save what you type in your browser.\n\nWe keep requests for as long as we need them to reply, to quote and to keep basic business records, then delete them. To see, correct or delete what we hold about you, contact us using the details on the Contact page.',
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [
        { id: 'footer.note', type: 'text', label: 'Short line', default: 'Home remodelling.', maxLength: 80 },
        { id: 'footer.legal', type: 'text', label: 'Legal line', default: '', maxLength: 160, help: 'Optional, e.g. your company name and registration number. Leave empty to hide it.' },
        { id: 'footer.instagram', type: 'link', label: 'Instagram address', default: '', allow: ['https'], help: 'Optional: https://www.instagram.com/…' },
        { id: 'footer.ownerLink', type: 'toggle', label: 'Show “Owner sign-in” in the footer', default: true },
      ],
    },
    {
      id: 'seo',
      label: 'Search engines',
      fields: [
        { id: 'seo.description', type: 'longText', label: 'Home page description', default: 'Home remodelling: kitchens, bathrooms, knock-throughs, extensions, loft and cellar conversions and whole-home renovation. Every project starts with a site visit.', maxLength: 300, help: 'What search results show under your name: one or two plain sentences.' },
      ],
    },
  ],
});

export default siteContent;
