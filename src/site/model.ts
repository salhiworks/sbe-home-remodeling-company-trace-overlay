// What every page renders from: the business's PUBLIC data (exactly what the
// engine's public API returns) and the resolved website content. The same
// object is rendered at build time (templates.tsx) and in the browser
// (main.tsx), which is what lets the browser take over the built HTML.
import type { Business, Project, ProjectImage, ProjectSummary, Service, ServiceArea } from '@profitstudio/service-business-engine';

export type SiteMode = 'live' | 'demo' | 'preview' | 'unconfigured';

export interface SiteData {
  mode: SiteMode;
  business: Business;
  services: Service[];
  areas: ServiceArea[];
  projects: ProjectSummary[];
  /** The full project of a project page (with its story), else null. */
  project: Project | null;
  /** Resolved website content: every field of content.ts, published value or default. */
  values: Record<string, unknown>;
  /** An owner's preview (?sbe-preview=1): showing the draft, or why it could not be shown. */
  preview?: 'draft' | 'not_authorized' | 'mfa_required' | 'error' | null;
}

export type Route =
  | { kind: 'home' }
  | { kind: 'services' }
  | { kind: 'service'; slug: string }
  | { kind: 'projects' }
  | { kind: 'project'; slug: string }
  | { kind: 'about' }
  | { kind: 'areas' }
  | { kind: 'contact' }
  | { kind: 'quote' }
  | { kind: 'privacy' }
  | { kind: 'notFound' };

/** The starter's own pages (templates.pages): path → route kind. */
export const OWN_PAGES = {
  services: 'services',
  about: 'about',
  areas: 'areas',
  contact: 'contact',
  quote: 'quote',
  privacy: 'privacy',
} as const satisfies Record<string, Route['kind']>;

export interface PageInfo {
  kind: 'home' | 'service' | 'projects' | 'project' | 'page' | 'notFound';
  slug: string | null;
}

/** The route of a page the engine named (virtual:service-business-engine's `page`). */
export function routeOf(page: PageInfo): Route {
  switch (page.kind) {
    case 'home':
      return { kind: 'home' };
    case 'service':
      return page.slug ? { kind: 'service', slug: page.slug } : { kind: 'notFound' };
    case 'projects':
      return { kind: 'projects' };
    case 'project':
      return page.slug ? { kind: 'project', slug: page.slug } : { kind: 'notFound' };
    case 'page': {
      const kind = page.slug ? (OWN_PAGES as Record<string, Route['kind']>)[page.slug] : undefined;
      return kind ? ({ kind } as Route) : { kind: 'notFound' };
    }
    default:
      return { kind: 'notFound' };
  }
}

/** A site path for a route (without the base). */
export function pathOf(route: Route): string {
  switch (route.kind) {
    case 'home':
      return '/';
    case 'service':
      return `/services/${route.slug}/`;
    case 'project':
      return `/projects/${route.slug}/`;
    case 'notFound':
      return '/404.html';
    default:
      return `/${route.kind}/`;
  }
}

// ---- Reading content values (resolved, so every field exists) -------------

export const text = (values: Record<string, unknown>, id: string): string => {
  const v = values[id];
  return typeof v === 'string' ? v : '';
};
export const flag = (values: Record<string, unknown>, id: string): boolean => values[id] === true;
export interface ContentImage {
  path: string;
  alt?: string;
  width?: number;
  height?: number;
}
export const image = (values: Record<string, unknown>, id: string): ContentImage | null => {
  const v = values[id] as ContentImage | null | undefined;
  return v && typeof v === 'object' && typeof v.path === 'string' ? v : null;
};
export const list = <T extends Record<string, unknown>>(values: Record<string, unknown>, id: string): T[] => {
  const v = values[id];
  return Array.isArray(v) ? (v as T[]) : [];
};

/** Paragraphs from a long text (blank lines separate them). */
export const paragraphs = (value: string): string[] =>
  value
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

/**
 * A service description by the starter's convention: lines starting with "- "
 * form the list of what is included; everything else is prose.
 */
export function splitDescription(description: string | null): { prose: string[]; included: string[] } {
  const prose: string[] = [];
  const included: string[] = [];
  for (const block of paragraphs(description ?? '')) {
    const lines = block.split('\n');
    if (lines.every((l) => /^\s*-\s+/.test(l))) included.push(...lines.map((l) => l.replace(/^\s*-\s+/, '').trim()).filter(Boolean));
    else prose.push(block);
  }
  return { prose, included };
}

/** "YYYY-MM" → "September 2026". */
export function monthLabel(month: string | null, locale: string): string | null {
  if (!month || !/^\d{4}-\d{2}$/.test(month)) return null;
  const [y, m] = month.split('-').map(Number) as [number, number];
  return new Intl.DateTimeFormat(locale || 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
}

/** The before/after pairs of a project, and its other images. */
export function imagePairs(images: ProjectImage[]): { pairs: Array<{ before: ProjectImage; after: ProjectImage }>; others: ProjectImage[] } {
  const pairs: Array<{ before: ProjectImage; after: ProjectImage }> = [];
  const used = new Set<ProjectImage>();
  for (const img of images) {
    if (img.role !== 'after' || img.pairKey === null) continue;
    const before = images.find((b) => b.role === 'before' && b.pairKey === img.pairKey);
    if (before) {
      pairs.push({ before, after: img });
      used.add(before).add(img);
    }
  }
  return { pairs, others: images.filter((i) => !used.has(i)) };
}

/** The image that represents a project: an "after", else the first. */
export function coverImage(project: ProjectSummary): ProjectImage | null {
  return project.images.find((i) => i.role === 'after') ?? project.images.find((i) => i.role !== 'before') ?? project.images[0] ?? null;
}

/** Which plan glyph (components/Glyphs.tsx) stands for a service; unknown services get the generic room. */
const GLYPHS: Record<string, GlyphKind> = {
  'kitchen-remodelling': 'kitchen',
  'bathroom-remodelling': 'bathroom',
  extensions: 'extension',
  'loft-and-cellar-conversions': 'loft',
  'whole-home-renovation': 'house',
  'layout-changes': 'knock-through',
};
export type GlyphKind = 'kitchen' | 'bathroom' | 'extension' | 'loft' | 'house' | 'knock-through' | 'room';
export function serviceGlyph(slug: string): GlyphKind {
  return GLYPHS[slug] ?? 'room';
}
