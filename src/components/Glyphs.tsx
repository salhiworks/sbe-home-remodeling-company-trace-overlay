// Small plan glyphs, one per kind of project: a few lines of a floor plan or
// section in the drawing convention the plan overlay uses — existing walls in
// the line colour, new work dashed or in marker red. Decorative: the service
// name always sits beside them.
import type { GlyphKind } from '../site/model';

function Paths({ kind }: { kind: GlyphKind }) {
  switch (kind) {
    case 'kitchen':
      return (
        <>
          <path d="M6 6h52v36H6z" />
          <path d="M10 10h6v28h-6zM20 10h22v6H20z" className="glyph-fit" />
          <rect x="26" y="24" width="18" height="8" className="glyph-new" />
          <circle cx="31" cy="13" r="1.6" className="glyph-fit" />
        </>
      );
    case 'bathroom':
      return (
        <>
          <path d="M6 6h52v36H6z" />
          <path d="M32 6v14" className="glyph-removed" />
          <rect x="10" y="10" width="18" height="9" rx="4" className="glyph-fit" />
          <path d="M40 30h14v8H40z" className="glyph-new" />
          <ellipse cx="18" cy="35" rx="4" ry="3" className="glyph-fit" />
        </>
      );
    case 'extension':
      return (
        <>
          <path d="M6 6h34v24H6z" />
          <path d="M6 30v12h34V30" className="glyph-new" />
          <path d="M40 30v12" className="glyph-new" />
          <path d="M14 30h18" className="glyph-removed" />
          <path d="M14 36h6M24 36h6" className="glyph-new" />
        </>
      );
    case 'loft':
      return (
        <>
          <path d="M6 42V22L32 6l26 16v20z" />
          <path d="M6 22h52" />
          <path d="M14 22 32 10l18 12" className="glyph-new" />
          <path d="M40 14l6-3v5" className="glyph-new" />
          <path d="M22 32v10M42 32v10" className="glyph-fit" />
        </>
      );
    case 'house':
      return (
        <>
          <path d="M6 42V18L32 6l26 12v24z" />
          <path d="M6 30h52" />
          <path d="M28 30v12" className="glyph-removed" />
          <path d="M28 18v12" className="glyph-new" />
          <path d="M40 30v12" />
        </>
      );
    case 'knock-through':
      return (
        <>
          <path d="M6 6h52v36H6z" />
          <path d="M32 6v10M32 32v10" />
          <path d="M32 16v16" className="glyph-removed" />
          <path d="M26 16h12" className="glyph-new glyph-beam" />
        </>
      );
    default:
      return (
        <>
          <path d="M6 6h52v36H6z" />
          <path d="M20 42v-8" className="glyph-new" />
        </>
      );
  }
}

export function Glyph({ kind, className = '' }: { kind: GlyphKind; className?: string }) {
  return (
    <svg className={`glyph ${className}`.trim()} viewBox="0 0 64 48" width="64" height="48" aria-hidden="true" focusable="false">
      <Paths kind={kind} />
    </svg>
  );
}
