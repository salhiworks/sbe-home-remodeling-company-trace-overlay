// Lintel Works' colours. ACCENTS colour buttons and links: each keeps white
// text readable on it and stays readable as text on white, on the page
// background and on the trace-yellow sheets (WCAG AA, 4.5:1 or more — the
// ratios below are against trace yellow #f3e9c2, the lowest of the three).
// The owner picks one in the dashboard and cannot pick anything else.
// The drawings' own colours (graphite for existing work, marker red for new
// work) are fixed: they carry meaning in the plan legend.

export const ACCENTS = [
  { value: '#b3361f', label: 'Marker red' }, // 4.98:1 on trace, 6.06:1 white on it
  { value: '#2f5d62', label: 'Teal' }, // 6.02:1
  { value: '#7a4b1e', label: 'Umber' }, // 6.05:1
  { value: '#3d4f7a', label: 'Indigo' }, // 6.64:1
  { value: '#5a3e6b', label: 'Plum' }, // 7.38:1
] as const;

export const DEFAULT_ACCENT = ACCENTS[0].value;

/** A darker shade of an approved accent for hover and pressed states. */
export function accentHover(value: string): string {
  const n = parseInt(value.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * 0.8);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
