// The project brief: the engine's headless form controller (…/form) through
// its React bindings (…/react). The controller owns every rule — validation,
// the request key, retries, a changed form, a paused business, the receipt;
// this file arranges the fields the way a remodelling project is scoped:
//
//   The project → What changes → Where you're up to → The house → Your details → Check and send
//
// The service's questions are spread over the first three steps by key
// (STEP_OF_KEY); a question the owner adds later lands in "The project". A
// step with nothing to ask for the chosen service is left out. As the visitor
// answers, "Notes on your plan" says plainly what each kind of change involves
// (an engineer and approvals for a structural wall, a waste route for a moved
// toilet…) — information, never a price, a promise or a judgement.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { fieldDomId } from '@profitstudio/service-business-engine/form';
import type { InquiryFormController, InquiryFormState } from '@profitstudio/service-business-engine/form';
import { bindField, InquiryAnnouncer, Turnstile, useInquiryForm, useTurnstile } from '@profitstudio/service-business-engine/react';
import { formatMoney, type ContactMethod, type FormQuestion, type ServiceEngine } from '@profitstudio/service-business-engine';
import { useSite } from '../site/context';
import { serviceGlyph } from '../site/model';
import { Glyph } from '../components/Glyphs';
import { telHref } from '../components/Layout';

type StepId = 'project' | 'changes' | 'stage' | 'house' | 'details' | 'check';
const STEP_LABEL: Record<StepId, string> = {
  project: 'The project',
  changes: 'What changes',
  stage: 'Where you’re up to',
  house: 'The house',
  details: 'Your details',
  check: 'Check and send',
};
/** Every step, in order (the skeleton shows them all). */
export const STEPS: StepId[] = ['project', 'changes', 'stage', 'house', 'details', 'check'];
/** Which step asks a question (by its permanent key); anything else is part of "The project". */
const STEP_OF_KEY: Record<string, StepId> = {
  changes: 'changes',
  load_bearing: 'changes',
  keep_facilities: 'changes',
  stage: 'stage',
  approvals: 'stage',
  design_help: 'stage',
  budget_set: 'stage',
  work_timing: 'stage',
  access: 'house',
};
const stepOfQuestion = (key: string): StepId => STEP_OF_KEY[key] ?? 'project';

/** Names for the fields a changed form can name that are not questions (questions carry their own label). */
const FIELD_NAMES: Record<string, string> = {
  service: 'The kind of project',
  'location.area': 'Area or neighbourhood',
  'location.postcode': 'Postcode',
  'location.address': 'Address',
  description: 'Anything else about the house or the project?',
  budget: 'Budget',
  consent: 'Your consent',
  'contact.preferred': 'How should we reply?',
  'contact.email': 'Email',
  'contact.phone': 'Phone',
};
const METHOD_LABEL: Record<ContactMethod, string> = { email: 'Email', phone: 'Phone call', text: 'Text message', whatsapp: 'WhatsApp' };
/**
 * The optional security check (Cloudflare Turnstile, README → "A security
 * check on the form"): what the form says when it is missing, refused or
 * unavailable. The same words are shown and announced.
 */
const CHECK_SAYS = {
  challengeRequired: 'Please complete the security check above, then send your brief again.',
  challengeFailed: 'The security check did not go through, so nothing was sent. Please complete it again, then send your brief.',
  challengeUnavailable: 'The security check is not available at the moment, so nothing was sent. Please try again in a few minutes, or call or email us.',
} as const;

type Bound = ReturnType<typeof bindField>;
type Answers = InquiryFormState['values']['answers'];

// ---- Notes on your plan ------------------------------------------------------

interface PlanNote {
  id: string;
  title: string;
  body: string;
}

const has = (answers: Answers, key: string, ...ids: string[]) => {
  const v = answers[key];
  return Array.isArray(v) ? v.some((x) => ids.includes(x)) : typeof v === 'string' && ids.includes(v);
};

/**
 * What the answers so far mean for the project — the same honest notes a
 * contractor would make at the visit. Derived only from the visitor's own
 * answers; nothing is sent from here.
 */
export function planNotes(service: string | null, answers: Answers, units: 'metric' | 'imperial'): PlanNote[] {
  const notes: PlanNote[] = [];
  const structural =
    has(answers, 'changes', 'walls') ||
    has(answers, 'load_bearing', 'unsure', 'load-bearing') ||
    has(answers, 'layout_change', 'knock-through', 'open-kitchen', 'widen-opening', 'stairs') ||
    has(answers, 'kitchen_scope', 'open-up');
  if (structural)
    notes.push({
      id: 'structure',
      title: 'A wall that may hold something up',
      body: 'We check at the visit whether it carries load. If it does, a structural engineer designs the beam and building-regulations approval is needed before work starts. The homeowner arranges both; we explain what is involved and build to the engineer’s design.',
    });
  if (has(answers, 'changes', 'plumbing') || has(answers, 'bathroom_scope', 'new-layout', 'new-room') || has(answers, 'kitchen_scope', 'move'))
    notes.push({
      id: 'waste',
      title: 'Water and waste moving',
      body: 'A sink, shower or toilet can only go where its waste can fall to the drain or the soil pipe. We trace the route at the visit before any layout is promised.',
    });
  if (has(answers, 'changes', 'electrics') || has(answers, 'whole_home_parts', 'rewire'))
    notes.push({ id: 'electrics', title: 'New electrics', body: 'New circuits, sockets and lighting are installed and certified by a qualified electrician, as the regulations require.' });
  if (has(answers, 'changes', 'openings'))
    notes.push({ id: 'openings', title: 'New or wider openings', body: 'A new opening in a wall needs a lintel or beam over it, and on the outside of the house it can need planning permission. We say which at the visit.' });
  if (service === 'extensions' || service === 'loft-and-cellar-conversions' || has(answers, 'whole_home_parts', 'extension'))
    notes.push({
      id: 'approvals',
      title: 'Drawings and approvals',
      body: 'Extensions and conversions need building-regulations approval, often a structural engineer, and sometimes planning permission. These are the homeowner’s to arrange, usually through an architect or designer.',
    });
  if (has(answers, 'access', 'shared-wall') || (service === 'extensions' && has(answers, 'extension_type', 'rear', 'side-return', 'wrap-around', 'two-storey')))
    notes.push({ id: 'party-wall', title: 'A shared wall', body: 'Building on or near a wall shared with a neighbour may need a party wall notice. The homeowner serves it; we explain when it applies.' });
  if (has(answers, 'cellar_condition', 'damp', 'water'))
    notes.push({ id: 'damp', title: 'Damp below ground', body: 'A cellar is made dry before it is made a room. We look at where the water comes from before suggesting how to deal with it.' });
  const headroom = typeof answers.loft_headroom === 'string' ? Number(answers.loft_headroom.replace(',', '.')) : NaN;
  const limit = units === 'imperial' ? 7.2 : 2.2;
  if (Number.isFinite(headroom) && headroom > 0 && headroom < limit)
    notes.push({
      id: 'headroom',
      title: 'Low headroom in the loft',
      body: `Under about ${units === 'imperial' ? '7 ft 2 in' : '2.2 m'} at the highest point, a loft usually needs the roof altered or the ceilings below lowered to become a room. We look at what is possible before anyone draws.`,
    });
  return notes;
}

function NotesPanel({ notes, compact = false }: { notes: PlanNote[]; compact?: boolean }) {
  return (
    <aside className={`plan-notes${compact ? ' plan-notes--compact' : ''}`} aria-labelledby="plan-notes-title">
      <h3 id="plan-notes-title" className="plan-notes-title">
        Notes on your plan
      </h3>
      {notes.length ? (
        <ol className="plan-notes-list">
          {notes.map((n, i) => (
            <li key={n.id} data-note={n.id}>
              <span className="plan-notes-no" aria-hidden="true">
                {i + 1}
              </span>
              <span>
                <strong>{n.title}.</strong> {n.body}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="plan-notes-empty">As you answer, notes appear here on what each change involves — engineers, approvals, drains, electrics. They are information, not a price.</p>
      )}
    </aside>
  );
}

// ---- Fields ------------------------------------------------------------------

/**
 * The form's first step, inert, in the same layout: shown while the form
 * loads (and in the built page) so nothing moves when the real form arrives.
 */
export function QuoteSkeleton({ className = '' }: { className?: string }) {
  const { data } = useSite();
  return (
    <div className={`quote-skeleton ${className}`.trim()} aria-hidden="true">
      <ol className="steps">
        {STEPS.map((id, i) => (
          <li key={id} className={i === 0 ? 'current' : ''}>
            <span>
              <span className="steps-no">{i + 1}</span> <span className="steps-label">{STEP_LABEL[id]}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="quote-step-title">{STEP_LABEL.project}</p>
      <div className="field">
        <p className="field-label">What kind of project is it?</p>
        <div className="choices choices--projects">
          {data.services.map((s) => (
            <div key={s.slug} className="choice choice--project">
              <Glyph kind={serviceGlyph(s.slug)} className="choice-glyph" />
              <span>
                <span className="choice-title">{s.name}</span>
                {s.summary ? <span className="choice-help">{s.summary}</span> : null}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="quote-nav">
        <span />
        <span className="button button--accent button--large">Continue</span>
      </div>
    </div>
  );
}

function Field({ b, label, optional, help, children }: { b: Bound; label: string; optional?: boolean; help?: string | null; children: ReactNode }) {
  return (
    <div className={`field${b.error ? ' field--error' : ''}`}>
      <label className="field-label" htmlFor={b.id}>
        {label}
        {optional ? <span className="optional"> (optional)</span> : null}
      </label>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      {children}
    </div>
  );
}

function Group({ b, legend, optional, help, wide = false, children }: { b: Bound; legend: string; optional?: boolean; help?: string | null; wide?: boolean; children: ReactNode }) {
  const describedBy = [help ? `${b.id}-help` : null, b.error ? b.errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className={`field${b.error ? ' field--error' : ''}`} aria-describedby={describedBy}>
      <legend className="field-label">
        {legend}
        {optional ? <span className="optional"> (optional)</span> : null}
      </legend>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      <div className={`choices${wide ? ' choices--wide' : ''}`}>{children}</div>
    </fieldset>
  );
}

function Choice({ id, type, name, checked, onChange, children }: { id?: string; type: 'radio' | 'checkbox'; name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className={`choice choice--${type}`}>
      <input id={id} type={type} name={name} checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}

const unitOf = (q: FormQuestion, units: 'metric' | 'imperial') =>
  q.kind !== 'number' ? null : q.config.unit === 'area' ? (units === 'imperial' ? 'sq ft' : 'm²') : q.config.unit === 'length' ? (units === 'imperial' ? 'ft' : 'm') : null;

function Question({ q, state, form, units }: { q: FormQuestion; state: InquiryFormState; form: InquiryFormController; units: 'metric' | 'imperial' }) {
  const field = `answers.${q.key}`;
  const b = bindField(form, state, field, { helpId: q.help ? `${fieldDomId(field)}-help` : undefined });
  const draft = state.values.answers[q.key];
  const optional = !q.required;
  const set = (value: Parameters<InquiryFormController['setAnswer']>[1]) => form.setAnswer(q.key, value);
  switch (q.kind) {
    case 'select':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help} wide={q.options.some((o) => o.label.length > 28)}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="radio" name={b.id} checked={draft === o.id} onChange={() => set(o.id)}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    case 'multiSelect': {
      const chosen = Array.isArray(draft) ? draft : [];
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help ?? 'Choose all that apply.'} wide={q.options.some((o) => o.label.length > 28)}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="checkbox" name={b.id} checked={chosen.includes(o.id)} onChange={() => set(chosen.includes(o.id) ? chosen.filter((x) => x !== o.id) : [...chosen, o.id])}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    }
    case 'yesNo':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <Choice id={b.id} type="radio" name={b.id} checked={draft === true} onChange={() => set(true)}>
            Yes
          </Choice>
          <Choice type="radio" name={b.id} checked={draft === false} onChange={() => set(false)}>
            No
          </Choice>
        </Group>
      );
    case 'number': {
      const unit = unitOf(q, units);
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <span className="input-unit">
            <input {...b.inputProps} className="input input--short" type="text" inputMode={q.config.integer ? 'numeric' : 'decimal'} autoComplete="off" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
            {unit ? <span className="unit">{unit}</span> : null}
          </span>
        </Field>
      );
    }
    case 'longText':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <textarea {...b.inputProps} className="input" rows={5} maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'date':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input input--short" type="date" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'place': {
      const place = draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : { area: '', postcode: '' };
      const area = bindField(form, state, `${field}.area`);
      const postcode = bindField(form, state, `${field}.postcode`);
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <Field b={area} label="Area or town">
            <input {...area.inputProps} className="input" type="text" value={place.area} onChange={(e) => set({ ...place, area: e.target.value })} />
          </Field>
          <Field b={postcode} label="Postcode" optional>
            <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="off" value={place.postcode} onChange={(e) => set({ ...place, postcode: e.target.value })} />
          </Field>
        </Group>
      );
    }
    default:
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input" type="text" maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
  }
}

function display(q: FormQuestion, draft: unknown, units: 'metric' | 'imperial'): string {
  if (draft === null || draft === undefined || draft === '') return '—';
  if (q.kind === 'select') return q.options.find((o) => o.id === draft)?.label ?? '—';
  if (q.kind === 'multiSelect') return Array.isArray(draft) && draft.length ? q.options.filter((o) => draft.includes(o.id)).map((o) => o.label).join(', ') : '—';
  if (q.kind === 'yesNo') return draft === true ? 'Yes' : draft === false ? 'No' : '—';
  if (q.kind === 'place' && typeof draft === 'object') {
    const p = draft as { area: string; postcode: string };
    return [p.area, p.postcode].filter((x) => x.trim()).join(', ') || '—';
  }
  const unit = unitOf(q, units);
  const value = String(draft).trim();
  return value ? (unit ? `${value} ${unit}` : value) : '—';
}

/** "£15,000 to £30,000" — an owner-defined budget range in the business's currency. */
function budgetLabel(range: { id: string; minMinor?: number | null; maxMinor?: number | null }, currency: string | null, locale: string): string {
  if (!currency) return range.id;
  const money = (minor: number) => formatMoney(minor, currency, locale);
  const min = range.minMinor ?? null;
  const max = range.maxMinor ?? null;
  if (min !== null && max !== null) return `${money(min)} to ${money(max)}`;
  if (max !== null) return `Up to ${money(max)}`;
  if (min !== null) return `${money(min)} or more`;
  return range.id;
}

// ---- The form ------------------------------------------------------------------

export function QuoteForm({ engine, turnstileSiteKey = null }: { engine: ServiceEngine; turnstileSiteKey?: string | null }) {
  const { data } = useSite();
  const initialService = useRef(new URLSearchParams(location.search).get('service')).current;
  // Off (no site key): no challenge, no markup, no script. Demo and preview: the engine's simulated check.
  const turnstile = useTurnstile({ siteKey: turnstileSiteKey, engine });
  const [state, form] = useInquiryForm({ engine, initialService, sourcePage: location.pathname, challenge: turnstile.challenge, announcements: CHECK_SAYS });
  const [step, setStep] = useState(0);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const handled = useRef<InquiryFormState | null>(null);
  const moved = useRef(false);

  const f = state.form;
  const service = f?.services.find((s) => s.slug === state.service) ?? null;
  const units = f?.units ?? 'metric';
  const demo = engine.mode === 'demo';
  const b = data.business;
  const budgetShown = !!f && f.budget.field !== 'hidden' && f.budget.ranges.length > 0;

  // The steps this service needs: one with nothing to ask is left out.
  const questionsOf = (id: StepId) => service?.questions.filter((q) => stepOfQuestion(q.key) === id) ?? [];
  const steps: StepId[] = STEPS.filter((id) => (id === 'changes' ? !service || questionsOf('changes').length > 0 : id === 'stage' ? !service || questionsOf('stage').length > 0 || budgetShown : true));
  const current = steps[Math.min(step, steps.length - 1)]!;
  const last = steps.length - 1;

  const fieldsOf = (id: StepId): string[] => {
    if (!f) return [];
    if (id === 'project') return ['service', ...questionsOf('project').map((q) => `answers.${q.key}`)];
    if (id === 'changes') return questionsOf('changes').map((q) => `answers.${q.key}`);
    if (id === 'stage') return [...questionsOf('stage').map((q) => `answers.${q.key}`), ...(budgetShown ? ['budget'] : [])];
    if (id === 'house')
      return [
        ...(['area', 'postcode', 'address'] as const).filter((p) => f.location[p] !== 'hidden').map((p) => `location.${p}`),
        ...questionsOf('house').map((q) => `answers.${q.key}`),
        ...(f.description !== 'hidden' ? ['description'] : []),
      ];
    if (id === 'details') return ['contact.name', 'contact.email', 'contact.phone', 'contact.emailOrPhone', 'contact.preferred', ...(f.consent ? ['consent'] : [])];
    return [];
  };
  const stepOf = (field: string): number | null => {
    for (let n = 0; n < steps.length; n++) if (fieldsOf(steps[n]!).some((s) => field === s || field.startsWith(`${s}.`))) return n;
    // A question of a step that is not shown (the service changed): back to the first step.
    return field.startsWith('answers.') ? 0 : null;
  };
  const focusField = (field: string) => {
    const el = document.getElementById(fieldDomId(field)) ?? document.getElementById(fieldDomId(field.replace(/\.(area|postcode)$/, '')));
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  // The controller asks for focus after a submission (an invalid field, the receipt…): go to its step first.
  useEffect(() => {
    if (!state.focus || handled.current === state) return;
    handled.current = state;
    const target = state.focus;
    const n = stepOf(target);
    if (n !== null && n !== step) {
      pendingFocus.current = target;
      setStep(n);
      return;
    }
    requestAnimationFrame(() => focusField(target));
  });
  useEffect(() => {
    if (pendingFocus.current) {
      const target = pendingFocus.current;
      pendingFocus.current = null;
      requestAnimationFrame(() => focusField(target));
    } else if (moved.current) {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    moved.current = false;
  }, [step]);

  // The summary of a step's problems goes once they are all fixed.
  useEffect(() => {
    if (stepErrors.length && !stepErrors.some((k) => state.errors[k])) setStepErrors([]);
  }, [state, stepErrors]);

  const go = (n: number) => {
    setStepErrors([]);
    moved.current = true;
    setStep(n);
  };
  const goTo = (id: StepId) => {
    const n = steps.indexOf(id);
    if (n >= 0) go(n);
  };
  const next = () => {
    const fields = fieldsOf(current);
    for (const field of fields) form.touch(field);
    const errors = Object.keys(form.getState().errors).filter((k) => fields.some((s) => k === s || k.startsWith(`${s}.`)));
    if (errors.length) {
      setStepErrors(errors);
      requestAnimationFrame(() => focusField(errors[0]!));
      return;
    }
    go(step + 1);
  };

  const contactBlock = (
    <ul className="plain-list contact-alt">
      {b.phone ? (
        <li>
          <a href={telHref(b.phone)}>{b.phone}</a>
        </li>
      ) : null}
      {b.email ? (
        <li>
          <a href={`mailto:${b.email}`}>{b.email}</a>
        </li>
      ) : null}
    </ul>
  );

  if (state.status === 'idle' || state.status === 'loading') {
    return (
      <div className="quote-card" aria-busy="true">
        <InquiryAnnouncer state={state} />
        <QuoteSkeleton />
      </div>
    );
  }
  if (state.status === 'unavailable') {
    return (
      <div className="quote-card">
        <InquiryAnnouncer state={state} />
        <h2 className="quote-card-title">The form could not be loaded</h2>
        <p>{state.loadError?.code === 'NETWORK' ? 'Check your connection and try again.' : 'Please try again in a moment.'} You can also call or email us:</p>
        {contactBlock}
        <button type="button" className="button button--accent" onClick={() => void form.load()}>
          Try again
        </button>
      </div>
    );
  }
  if (state.status === 'paused' || (f && !f.accepting && state.status !== 'submitted')) {
    return (
      <div className="quote-card">
        <InquiryAnnouncer state={state} />
        <h2 className="quote-card-title">Online requests are paused</h2>
        <p>We are not taking project briefs through the website right now. Please call or email instead:</p>
        {contactBlock}
      </div>
    );
  }
  if (state.status === 'submitted' && state.receipt) {
    const received = new Intl.DateTimeFormat(b.locale || 'en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: b.timezone || undefined }).format(new Date(state.receipt.receivedAt));
    const preferred = state.values.contact.preferred;
    return (
      <div className="quote-card receipt" id={fieldDomId('receipt')} tabIndex={-1}>
        <InquiryAnnouncer state={state} />
        <p className="label">{demo ? 'Demo request recorded' : 'Project brief received'}</p>
        <h2 className="quote-card-title">{demo ? 'Recorded in this demo — not sent to anyone.' : 'Thank you — we have your project brief.'}</h2>
        {demo ? <p className="demo-note">{DEMO_NOTICE.receipt}</p> : null}
        <dl className="spec">
          <div>
            <dt>Reference</dt>
            <dd className="receipt-reference">{state.receipt.reference}</dd>
          </div>
          <div>
            <dt>Received</dt>
            <dd>{received}</dd>
          </div>
        </dl>
        <h3 className="receipt-next-title">What happens next</h3>
        <ol className="next-steps">
          <li>We read your brief and reply{preferred ? ` by ${METHOD_LABEL[preferred].toLowerCase()}` : ''} to arrange a visit to the house.</li>
          <li>After the visit you receive a written quotation, with the scope set out room by room.</li>
          <li>Nothing is booked unless you accept the quotation.</li>
        </ol>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => {
            form.reset();
            go(0);
          }}
        >
          Start another brief
        </button>
      </div>
    );
  }
  if (!f) return null;

  const values = state.values;
  const notes = planNotes(state.service, values.answers, units);
  const bf = (field: string, help = false) => bindField(form, state, field, help ? { helpId: `${fieldDomId(field)}-help` } : {});
  const area = bf('location.area', data.areas.length > 0);
  const postcode = bf('location.postcode');
  const address = bf('location.address');
  const notesField = bf('description', true);
  const name = bf('contact.name');
  const email = bf('contact.email');
  const phone = bf('contact.phone', f.contact.mode === 'email_or_phone');
  const errorSummary = stepErrors.length ? (
    <div className="error-summary" role="alert">
      <p>
        <strong>Check {stepErrors.length === 1 ? 'this answer' : `these ${stepErrors.length} answers`}:</strong>
      </p>
      <ul>
        {stepErrors.map((k) => (
          <li key={k}>
            <a
              href={`#${fieldDomId(k)}`}
              onClick={(e) => {
                e.preventDefault();
                focusField(k);
              }}
            >
              {state.errors[k] ?? 'Check this answer.'}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

  const progress = (
    <ol className="steps" aria-label="Steps" style={{ ['--count' as string]: steps.length }}>
      {steps.map((id, i) => (
        <li key={id} className={i < step ? 'done' : i === step ? 'current' : ''} aria-current={i === step ? 'step' : undefined}>
          {i < step ? (
            <button type="button" className="steps-back" onClick={() => go(i)}>
              <span className="steps-no">{i + 1}</span> <span className="steps-label">{STEP_LABEL[id]}</span>
              <span className="visually-hidden"> (done — change)</span>
            </button>
          ) : (
            <span>
              <span className="steps-no">{i + 1}</span> <span className="steps-label">{STEP_LABEL[id]}</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );

  const change = (id: StepId, what: string) =>
    steps.includes(id) ? (
      <dd className="review-change">
        <button type="button" className="link-button" onClick={() => goTo(id)}>
          Change<span className="visually-hidden"> {what}</span>
        </button>
      </dd>
    ) : null;
  const reviewRows = (id: StepId) =>
    questionsOf(id).map((q) => (
      <div key={q.key}>
        <dt>{q.label}</dt>
        <dd>{display(q, values.answers[q.key], units)}</dd>
      </div>
    ));

  const services = data.services;
  return (
    <form
      className="quote-card quote-form"
      noValidate
      data-step={current}
      onSubmit={(e) => {
        e.preventDefault();
        if (step < last) next();
        else void form.submit();
      }}
    >
      <InquiryAnnouncer state={state} />
      {progress}
      <h2 className="quote-step-title" ref={headingRef} tabIndex={-1}>
        <span className="visually-hidden">
          Step {step + 1} of {steps.length}:{' '}
        </span>
        {STEP_LABEL[current]}
      </h2>
      {state.urgent && f.urgentNotice ? (
        <div className="notice notice--urgent" role="note">
          <p>{f.urgentNotice}</p>
          {b.phone ? (
            <p>
              <a href={telHref(b.phone)}>Call {b.phone}</a>
            </p>
          ) : null}
        </div>
      ) : null}
      {state.status === 'review' ? (
        <div className="notice" id={fieldDomId('changes')} tabIndex={-1}>
          <p>
            <strong>The form changed while you were filling it in.</strong> Check these answers, then send again:
          </p>
          <ul>
            {state.changes.map((c, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => {
                    const n = stepOf(c.field);
                    if (n !== null) go(n);
                  }}
                >
                  {c.label ?? FIELD_NAMES[c.field] ?? 'An answer'}
                </button>{' '}
                — {c.kind === 'service_unavailable' ? 'this kind of project is no longer offered online' : c.kind === 'answer_removed' ? 'an option you chose was removed' : c.kind === 'newly_required' ? 'now needs an answer' : c.kind === 'field_hidden' ? 'no longer asked' : 'the consent text changed'}
              </li>
            ))}
          </ul>
          <button type="button" className="button button--quiet" onClick={() => form.confirmReview()}>
            I’ve checked them
          </button>
        </div>
      ) : null}
      {errorSummary}

      <div className="quote-step" hidden={current !== 'project'}>
        <Group b={bindField(form, state, 'service')} legend="What kind of project is it?">
          {f.services.map((s, i) => {
            const summary = services.find((x) => x.slug === s.slug)?.summary;
            return (
              <label key={s.slug} className="choice choice--project">
                <input id={i === 0 ? fieldDomId('service') : undefined} type="radio" name="service" checked={state.service === s.slug} onChange={() => form.selectService(s.slug)} />
                <Glyph kind={serviceGlyph(s.slug)} className="choice-glyph" />
                <span>
                  <span className="choice-title">{s.name}</span>
                  {summary ? <span className="choice-help">{summary}</span> : null}
                </span>
              </label>
            );
          })}
        </Group>
        {questionsOf('project').map((q) => (
          <Question key={q.key} q={q} state={state} form={form} units={units} />
        ))}
      </div>

      <div className="quote-step quote-step--with-notes" hidden={current !== 'changes'}>
        <div className="quote-step-fields">
          {questionsOf('changes').map((q) => (
            <Question key={q.key} q={q} state={state} form={form} units={units} />
          ))}
        </div>
        {current === 'changes' ? <NotesPanel notes={notes} /> : null}
      </div>

      <div className="quote-step" hidden={current !== 'stage'}>
        {questionsOf('stage').map((q) => (
          <Question key={q.key} q={q} state={state} form={form} units={units} />
        ))}
        {budgetShown ? (
          <Group b={bindField(form, state, 'budget')} legend="Your budget for the project" optional={f.budget.field !== 'required'}>
            {f.budget.ranges.map((r, i) => (
              <Choice key={r.id} id={i === 0 ? fieldDomId('budget') : undefined} type="radio" name="budget" checked={values.budget === r.id} onChange={() => form.setBudget(r.id)}>
                {budgetLabel(r, f.budget.currency, b.locale)}
              </Choice>
            ))}
          </Group>
        ) : null}
      </div>

      <div className="quote-step" hidden={current !== 'house'}>
        {f.location.area !== 'hidden' ? (
          <Field b={area} label="Area or neighbourhood" optional={f.location.area !== 'required'} help={data.areas.length ? `For example ${data.areas.slice(0, 3).map((a) => a.name).join(', ')}.` : null}>
            <input {...area.inputProps} className="input" type="text" autoComplete="address-level2" list={data.areas.length ? 'area-suggestions' : undefined} value={values.location.area} onChange={(e) => form.setLocation('area', e.target.value)} />
            {data.areas.length ? (
              <datalist id="area-suggestions">
                {data.areas.map((a) => (
                  <option key={a.name} value={a.name} />
                ))}
              </datalist>
            ) : null}
          </Field>
        ) : null}
        {f.location.postcode !== 'hidden' ? (
          <Field b={postcode} label="Postcode" optional={f.location.postcode !== 'required'}>
            <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="postal-code" value={values.location.postcode} onChange={(e) => form.setLocation('postcode', e.target.value)} />
          </Field>
        ) : null}
        {f.location.address !== 'hidden' ? (
          <Field b={address} label="Address" optional={f.location.address !== 'required'}>
            <input {...address.inputProps} className="input" type="text" autoComplete="street-address" value={values.location.address} onChange={(e) => form.setLocation('address', e.target.value)} />
          </Field>
        ) : null}
        {questionsOf('house').map((q) => (
          <Question key={q.key} q={q} state={state} form={form} units={units} />
        ))}
        {f.description !== 'hidden' ? (
          <Field b={notesField} label="Anything else about the house or the project?" optional={f.description !== 'required'} help="What isn’t working now, what you have in mind, anything unusual about the house. Please don’t include bank or card details, or door or alarm codes.">
            <textarea {...notesField.inputProps} className="input" rows={5} value={values.description} onChange={(e) => form.setDescription(e.target.value)} />
          </Field>
        ) : null}
      </div>

      <div className="quote-step" hidden={current !== 'details'}>
        <Field b={name} label="Your name">
          <input {...name.inputProps} className="input" type="text" autoComplete="name" value={values.contact.name} onChange={(e) => form.setContact('name', e.target.value)} />
        </Field>
        {state.errors['contact.emailOrPhone'] ? (
          <p className="field-error field-error--block" id={fieldDomId('contact.emailOrPhone')} tabIndex={-1}>
            {state.errors['contact.emailOrPhone']}
          </p>
        ) : null}
        <Field b={email} label="Email" optional={f.contact.mode === 'phone_required' || f.contact.mode === 'email_or_phone'}>
          <input {...email.inputProps} className="input" type="email" autoComplete="email" spellCheck={false} value={values.contact.email} onChange={(e) => form.setContact('email', e.target.value)} />
        </Field>
        <Field b={phone} label="Phone" optional={f.contact.mode === 'email_required' || f.contact.mode === 'email_or_phone'} help={f.contact.mode === 'email_or_phone' ? 'An email address or a phone number is enough.' : null}>
          <input {...phone.inputProps} className="input" type="tel" autoComplete="tel" value={values.contact.phone} onChange={(e) => form.setContact('phone', e.target.value)} />
        </Field>
        {f.contact.preferred.length > 1 ? (
          <Group b={bindField(form, state, 'contact.preferred')} legend="How should we reply?" optional>
            {f.contact.preferred.map((m, i) => (
              <Choice key={m} id={i === 0 ? fieldDomId('contact.preferred') : undefined} type="radio" name="preferred" checked={values.contact.preferred === m} onChange={() => form.setContact('preferred', m)}>
                {METHOD_LABEL[m]}
              </Choice>
            ))}
          </Group>
        ) : null}
        {f.consent ? (
          <div className={`field${state.errors.consent ? ' field--error' : ''}`}>
            {state.errors.consent ? (
              <p className="field-error" id={`${fieldDomId('consent')}-error`}>
                {state.errors.consent}
              </p>
            ) : null}
            <label className="choice choice--checkbox">
              <input id={fieldDomId('consent')} type="checkbox" checked={values.consent} onChange={(e) => form.setConsent(e.target.checked)} aria-describedby={state.errors.consent ? `${fieldDomId('consent')}-error` : undefined} />
              <span>
                {f.consent.text}
                {f.consent.privacyPolicyUrl ? (
                  <>
                    {' '}
                    <a href={f.consent.privacyPolicyUrl}>Privacy</a>
                  </>
                ) : null}
              </span>
            </label>
          </div>
        ) : null}
        <div className="hp" aria-hidden="true">
          <label>
            Leave this empty
            <input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => form.setHoneypot(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="quote-step" hidden={current !== 'check'}>
        <div className="brief">
          <p className="brief-head">
            <span className="label">Draft project brief</span>
            <span className="brief-stamp">Not a quotation</span>
          </p>
          <dl className="review">
            <div className="review-group">
              <dt>The project</dt>
              <dd>{service?.name ?? '—'}</dd>
              {change('project', 'the project')}
            </div>
            {reviewRows('project')}
            {questionsOf('changes').length ? (
              <div className="review-group">
                <dt>What changes</dt>
                <dd />
                {change('changes', 'what changes')}
              </div>
            ) : null}
            {reviewRows('changes')}
            {questionsOf('stage').length || budgetShown ? (
              <div className="review-group">
                <dt>Where you’re up to</dt>
                <dd />
                {change('stage', 'where you’re up to')}
              </div>
            ) : null}
            {reviewRows('stage')}
            {budgetShown ? (
              <div>
                <dt>Budget</dt>
                <dd>{f.budget.ranges.find((r) => r.id === values.budget) ? budgetLabel(f.budget.ranges.find((r) => r.id === values.budget)!, f.budget.currency, b.locale) : '—'}</dd>
              </div>
            ) : null}
            <div className="review-group">
              <dt>The house</dt>
              <dd>{[values.location.area, values.location.postcode, values.location.address].filter((x) => x.trim()).join(', ') || '—'}</dd>
              {change('house', 'the house')}
            </div>
            {reviewRows('house')}
            {f.description !== 'hidden' ? (
              <div>
                <dt>Notes</dt>
                <dd className="review-long">{values.description.trim() || '—'}</dd>
              </div>
            ) : null}
            <div className="review-group">
              <dt>Your details</dt>
              <dd>{[values.contact.name, values.contact.email, values.contact.phone].filter((x) => x.trim()).join(' · ') || '—'}</dd>
              {values.contact.preferred ? <dd>Reply by {METHOD_LABEL[values.contact.preferred].toLowerCase()}</dd> : null}
              {change('details', 'your details')}
            </div>
          </dl>
          {notes.length ? <NotesPanel notes={notes} compact /> : null}
        </div>
        <div className="quote-terms">
          <p>
            <strong>This asks for a visit and a quotation — it is not a booking and not a price.</strong> You are not agreeing to any work. We reply to arrange a visit; the written quotation follows it, and work is agreed only if you accept it.
          </p>
          {f.acknowledgment && !demo ? <p>If you give an email address, a confirmation is normally sent to it.</p> : null}
          {demo ? <p className="demo-note">{DEMO_NOTICE.website}</p> : null}
        </div>
        {current === 'check' ? <Turnstile turnstile={turnstile} className="quote-check" unavailableText="The security check could not load. Please reload the page, or call or email us." /> : null}
        {state.submitError && (state.submitError.code === 'PREVIEW_MODE' || state.submitError.code === 'NOT_CONFIGURED') ? (
          <div className="notice" id={fieldDomId('submit-error')} tabIndex={-1} role="status">
            <p>
              <strong>Preview — nothing was sent or saved.</strong> The form works once the website is connected to its Supabase project (README, steps 5–7).
            </p>
          </div>
        ) : state.submitError ? (
          <div className="notice notice--error" id={fieldDomId('submit-error')} tabIndex={-1} role="alert">
            {state.retrySafe ? (
              <p>We could not confirm that your brief arrived. Check your connection and send again — it will not be sent twice.</p>
            ) : state.submitError.code === 'RATE_LIMITED' ? (
              <p>Too many requests have been sent from this connection. Please wait a few minutes, or call or email us.</p>
            ) : state.submitError.code === 'VERIFICATION_REQUIRED' ? (
              <p>{CHECK_SAYS.challengeRequired}</p>
            ) : state.submitError.code === 'VERIFICATION_FAILED' ? (
              <p>{CHECK_SAYS.challengeFailed}</p>
            ) : state.submitError.code === 'VERIFICATION_UNAVAILABLE' ? (
              <p>{CHECK_SAYS.challengeUnavailable}</p>
            ) : (
              <p>Your brief could not be sent. Please try again, or call or email us.</p>
            )}
          </div>
        ) : null}
      </div>

      <div className="quote-nav">
        {step > 0 ? (
          <button type="button" className="button button--quiet" onClick={() => go(step - 1)}>
            Back
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="button button--accent button--large" disabled={state.status === 'submitting'}>
          {step < last ? 'Continue' : state.status === 'submitting' ? 'Sending…' : state.submitError && state.retrySafe ? 'Send again' : 'Send brief'}
        </button>
      </div>
    </form>
  );
}
