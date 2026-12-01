// The plan overlay — Lintel Works' signature. A remodelling proposal is drawn
// on tracing paper laid over the plan of the house as it is: existing walls in
// graphite, walls to come out dashed, new work in marker red. Here the trace
// sheet slides across the existing plan (a native range input: keyboard and
// screen-reader friendly), with numbered notes on what each change means
// before anything can be priced.
//
// The three drawings are ILLUSTRATIONS built into the design (a terraced
// ground floor, a rear extension, a bathroom) — not any client's house and
// not a project result; the page says so. The owner renames them and rewrites
// their notes in the dashboard (content: overlay.*); the numbers stay matched
// to the markers.
//
// As built (and without JavaScript) each drawing shows existing and proposed
// side by side; once the page is interactive it becomes one frame with the
// sliding sheet and a choice of drawing.
import { useState, type ReactNode } from 'react';
import { useMounted, useSite } from '../site/context';
import { flag, list, text } from '../site/model';

interface Scenario extends Record<string, unknown> {
  name?: string;
  note1?: string;
  note2?: string;
  note3?: string;
}

interface Drawing {
  existing: ReactNode;
  proposed: ReactNode;
  /** One sentence each for screen readers (the drawings are pictures of these). */
  existingLabel: string;
  proposedLabel: string;
  markers: Array<{ x: number; y: number }>;
}

const W = 480;
const H = 320;

/** Room names and hand notes. */
const Label = ({ x, y, children }: { x: number; y: number; children: string }) => (
  <text x={x} y={y} className="plan-label" textAnchor="middle">
    {children}
  </text>
);
const Note = ({ x, y, children, anchor = 'start' }: { x: number; y: number; children: string; anchor?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} className="plan-note" textAnchor={anchor}>
    {children}
  </text>
);

const stairs = (x: number, y: number, w: number, h: number, n: number) => (
  <g className="plan-fit">
    <rect x={x} y={y} width={w} height={h} />
    {Array.from({ length: n - 1 }, (_, i) => {
      const xi = x + ((i + 1) * w) / n;
      return <line key={i} x1={xi} y1={y} x2={xi} y2={y + h} />;
    })}
  </g>
);

// ---- 1. Opening up a kitchen (a terraced ground floor; front on the left) ----
const kitchenShell = (
  <>
    {/* Outer walls: the main house and the narrower back addition (kitchen) beside a side passage. */}
    <path className="plan-wall" d="M40 40H440V196H306V280H40Z" />
    {/* Hall wall with the doors to the front room and the dining room. */}
    <path className="plan-wall" d="M40 104H96M128 104H204M236 104H300" />
    {/* Front room / dining room. */}
    <path className="plan-wall" d="M170 104V172M170 204V280" />
    {stairs(196, 48, 96, 44, 8)}
    <Label x={105} y={196}>Front room</Label>
    <Label x={118} y={76}>Hall</Label>
  </>
);
const kitchenDrawing: Drawing = {
  existingLabel: 'Existing plan of a terraced ground floor: front room, dining room and a separate galley kitchen at the back, behind a solid wall with a narrow door.',
  proposedLabel: 'Proposed plan: the wall between the dining room and the kitchen removed and carried on a new beam, a kitchen island, the sink moved under the back window, and new lighting.',
  existing: (
    <>
      {kitchenShell}
      <path className="plan-wall" d="M300 40V128M300 162V196" />
      <Label x={236} y={196}>Dining</Label>
      <Label x={372} y={150}>Kitchen</Label>
      <g className="plan-fit">
        <rect x={308} y={46} width={126} height={22} />
        <rect x={330} y={50} width={22} height={14} rx={3} />
      </g>
    </>
  ),
  proposed: (
    <>
      {kitchenShell}
      <path className="plan-removed" d="M300 40V196" />
      <path className="plan-beam" d="M300 46V190" />
      <Label x={260} y={232}>Kitchen–dining</Label>
      <g className="plan-new">
        <rect x={308} y={46} width={100} height={22} />
        <rect x={412} y={92} width={22} height={86} />
        <rect x={418} y={116} width={12} height={24} rx={3} />
        <rect x={334} y={110} width={58} height={30} />
      </g>
      <g className="plan-lamp">
        {[[214, 140], [250, 140], [363, 96], [363, 162]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={5} />
        ))}
      </g>
      <Note x={316} y={226}>wall out — new beam?</Note>
      <Note x={466} y={88} anchor="end">sink to the window</Note>
    </>
  ),
  markers: [
    { x: 300, y: 118 },
    { x: 446, y: 128 },
    { x: 232, y: 140 },
  ],
};

// ---- 2. A rear extension (a house with its garden on the right) -------------
const extensionShell = (
  <>
    <path className="plan-wall" d="M40 40H290M40 40V280H290" />
    <path className="plan-wall" d="M150 40V140M150 176V280" />
    <path className="plan-boundary" d="M290 40H460M290 280H460" />
    <Label x={95} y={164}>Living</Label>
  </>
);
const extensionDrawing: Drawing = {
  existingLabel: 'Existing plan of the back of a house: a kitchen behind a solid back wall with a door, and the garden beyond, between the boundaries with the neighbours.',
  proposedLabel: 'Proposed plan: a single-storey extension built out into the garden with two rooflights, the old back wall opened up on a new beam, and the extension running along the boundary with the neighbour.',
  existing: (
    <>
      {extensionShell}
      <path className="plan-wall" d="M290 40V196M290 232V280" />
      <Label x={220} y={164}>Kitchen</Label>
      <Label x={380} y={164}>Garden</Label>
      <g className="plan-fit">
        <rect x={158} y={46} width={124} height={22} />
      </g>
    </>
  ),
  proposed: (
    <>
      {extensionShell}
      <path className="plan-removed" d="M290 40V280" />
      <path className="plan-beam" d="M290 48V272" />
      <rect className="plan-new plan-hatch" x={290} y={40} width={130} height={240} />
      <path className="plan-wall plan-wall--new" d="M290 40H420V280H290" />
      <g className="plan-new">
        <rect x={318} y={84} width={44} height={56} />
        <rect x={318} y={180} width={44} height={56} />
        <path d="M420 120V200" className="plan-glazing" />
      </g>
      <Label x={220} y={164}>Kitchen</Label>
      <Note x={452} y={164} anchor="end">new</Note>
      <Note x={300} y={30}>along the neighbour’s wall</Note>
    </>
  ),
  markers: [
    { x: 392, y: 252 },
    { x: 290, y: 160 },
    { x: 452, y: 40 },
  ],
};

// ---- 3. Re-planning a bathroom (with a separate toilet beside it) -----------
const bathroomShell = (
  <>
    <path className="plan-wall" d="M60 60H420V260H60Z" />
    <path className="plan-wall" d="M60 60V260" />
    <circle className="plan-stack" cx={404} cy={76} r={9} />
    <Note x={390} y={50} anchor="end">soil pipe</Note>
  </>
);
const bathroomDrawing: Drawing = {
  existingLabel: 'Existing plan: a bathroom with a bath along one wall and a basin, and a separate toilet in a narrow room beside it, behind a partition with its own door.',
  proposedLabel: 'Proposed plan: the partition removed to make one room, the toilet moved next to the soil pipe, a walk-in shower where the bath was, and an extractor fan.',
  existing: (
    <>
      {bathroomShell}
      <path className="plan-wall" d="M300 60V188M300 224V260" />
      <g className="plan-fit">
        <rect x={72} y={196} width={150} height={52} rx={20} />
        <rect x={150} y={72} width={48} height={30} rx={10} />
        <ellipse cx={360} cy={226} rx={16} ry={20} />
        <rect x={344} y={240} width={32} height={14} />
      </g>
      <Label x={180} y={152}>Bathroom</Label>
      <Label x={360} y={152}>Toilet</Label>
    </>
  ),
  proposed: (
    <>
      {bathroomShell}
      <path className="plan-removed" d="M300 60V260" />
      <g className="plan-new">
        <rect x={72} y={176} width={130} height={72} />
        <path d="M72 176l130 72M202 176l-130 72" className="plan-fall" />
        <rect x={150} y={72} width={48} height={30} rx={10} />
        <ellipse cx={376} cy={100} rx={16} ry={20} />
        <rect x={360} y={70} width={32} height={14} />
        <rect x={250} y={66} width={26} height={18} />
        <path d="M254 70l18 10M272 70l-18 10" />
      </g>
      <Label x={240} y={168}>Bathroom</Label>
      <Note x={214} y={244}>walk-in shower</Note>
      <Note x={292} y={112}>fan</Note>
    </>
  ),
  markers: [
    { x: 300, y: 150 },
    { x: 340, y: 116 },
    { x: 137, y: 212 },
  ],
};

const DRAWINGS: Drawing[] = [kitchenDrawing, extensionDrawing, bathroomDrawing];

function Sheet({ drawing, layer, withMarkers }: { drawing: Drawing; layer: 'existing' | 'proposed'; withMarkers?: boolean }) {
  return (
    <svg className={`plan plan--${layer}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={layer === 'existing' ? drawing.existingLabel : drawing.proposedLabel}>
      <defs>
        <pattern id={`hatch-${layer}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" className="plan-hatch-line" />
        </pattern>
      </defs>
      {layer === 'existing' ? drawing.existing : drawing.proposed}
      {withMarkers
        ? drawing.markers.map((m, i) => (
            <g key={i} className="plan-marker" transform={`translate(${m.x} ${m.y})`}>
              <circle r={11} />
              <text y={4.5} textAnchor="middle">
                {i + 1}
              </text>
            </g>
          ))
        : null}
    </svg>
  );
}

export function PlanOverlay() {
  const { data } = useSite();
  const mounted = useMounted();
  const v = data.values;
  const scenarios = list<Scenario>(v, 'overlay.scenarios')
    .filter((s) => (s.name ?? '').trim())
    .slice(0, DRAWINGS.length);
  const [active, setActive] = useState(0);
  const [reveal, setReveal] = useState(68);
  if (!flag(v, 'overlay.show') || !scenarios.length) return null;
  const index = Math.min(active, scenarios.length - 1);
  const scenario = scenarios[index]!;
  const drawing = DRAWINGS[index]!;
  const notes = [scenario.note1, scenario.note2, scenario.note3].map((n) => (n ?? '').trim());
  const intro = text(v, 'overlay.intro');

  return (
    <section className="overlay" aria-labelledby="overlay-title">
      <div className="overlay-inner">
        <header className="overlay-head">
          <p className="label">Plan overlay · illustration</p>
          <h2 id="overlay-title" className="display overlay-title">
            {text(v, 'overlay.title') || 'Existing, then proposed'}
          </h2>
          {intro ? <p className="overlay-intro">{intro}</p> : null}
        </header>
        {mounted && scenarios.length > 1 ? (
          <div className="overlay-choose" role="group" aria-label="Choose a drawing">
            {scenarios.map((s, i) => (
              <button key={i} type="button" className="overlay-tab" aria-pressed={i === index} onClick={() => setActive(i)}>
                <span className="overlay-tab-no" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {s.name}
              </button>
            ))}
          </div>
        ) : null}
        {mounted ? (
          <figure className="overlay-frame" style={{ ['--reveal' as string]: `${reveal}%` }}>
            <div className="overlay-stage">
              <div className="overlay-layer overlay-layer--existing">
                <Sheet drawing={drawing} layer="existing" />
              </div>
              <div className="overlay-layer overlay-layer--proposed" aria-hidden={reveal === 0 ? true : undefined}>
                <Sheet drawing={drawing} layer="proposed" withMarkers />
              </div>
              <span className="overlay-edge" aria-hidden="true" />
              <span className="overlay-tag overlay-tag--existing" aria-hidden="true">
                Existing
              </span>
              <span className="overlay-tag overlay-tag--proposed" aria-hidden="true">
                Proposed
              </span>
            </div>
            <div className="overlay-controls">
              <button type="button" className="overlay-set" aria-pressed={reveal === 0} onClick={() => setReveal(0)}>
                Existing
              </button>
              <label className="overlay-range">
                <span className="visually-hidden">Slide the tracing paper across: how much of the drawing shows the proposed plan</span>
                <input type="range" min={0} max={100} step={1} value={reveal} onChange={(e) => setReveal(Number(e.target.value))} aria-valuetext={`${reveal}% proposed plan, ${100 - reveal}% existing plan`} />
              </label>
              <button type="button" className="overlay-set" aria-pressed={reveal === 100} onClick={() => setReveal(100)}>
                Proposed
              </button>
            </div>
            <figcaption className="overlay-caption">
              <span className="overlay-caption-name">{scenario.name}</span> — an illustration of how a proposal is drawn, not a client’s house.
            </figcaption>
          </figure>
        ) : (
          <figure className="overlay-static">
            <div className="overlay-static-pair">
              <div>
                <p className="overlay-static-tag">Existing</p>
                <Sheet drawing={drawing} layer="existing" />
              </div>
              <div className="overlay-static-trace">
                <p className="overlay-static-tag">Proposed</p>
                <Sheet drawing={drawing} layer="proposed" withMarkers />
              </div>
            </div>
            <figcaption className="overlay-caption">
              <span className="overlay-caption-name">{scenario.name}</span> — an illustration of how a proposal is drawn, not a client’s house.
            </figcaption>
          </figure>
        )}
        <ol className="overlay-notes" aria-label={`What changes: ${scenario.name}`}>
          {notes.map((n, i) =>
            n ? (
              <li key={`${index}-${i}`}>
                <span className="overlay-note-no" aria-hidden="true">
                  {i + 1}
                </span>
                <p>{n}</p>
              </li>
            ) : null,
          )}
        </ol>
      </div>
    </section>
  );
}
