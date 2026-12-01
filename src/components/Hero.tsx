import { useHref, useSite } from '../site/context';
import { image, serviceGlyph, text } from '../site/model';
import { PHOTOS } from '../site/photos.generated';
import { Glyph } from './Glyphs';
import { MediaPicture } from './Picture';

/** "Same house. *A better plan.*" → the asterisked words in the italic accent. */
export function Headline({ text: value }: { text: string }) {
  const parts = value.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

function BundledHero() {
  const { env } = useSite();
  const photo = PHOTOS.hero;
  const set = (ext: string) => photo.widths.map((w) => `${env.base}photos/hero-${w}.${ext} ${w}w`).join(', ');
  const sizes = '(min-width: 90em) 760px, (min-width: 60em) 54vw, 100vw';
  return (
    <picture className="hero-picture">
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img src={`${env.base}photos/hero-1024.webp`} alt={photo.alt} width={photo.width} height={photo.height} fetchPriority="high" decoding="async" />
    </picture>
  );
}

/** The services as rooms: each opens the request form with that service chosen. */
function RoomStrip() {
  const { data } = useSite();
  const href = useHref();
  if (!data.services.length) return null;
  const title = text(data.values, 'home.roomsTitle') || 'Start with the room';
  return (
    <nav className="rooms" aria-labelledby="rooms-title">
      <h2 id="rooms-title" className="rooms-title">
        {title}
      </h2>
      <ul className="rooms-list">
        {data.services.map((s) => (
          <li key={s.slug}>
            <a className="room" href={href(`/quote/?service=${encodeURIComponent(s.slug)}`)}>
              <Glyph kind={serviceGlyph(s.slug)} className="room-glyph" />
              <span className="room-name">{s.name}</span>
              <span className="visually-hidden">: start a project brief</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Hero() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'home.heroImage');
  const secondaryLabel = text(v, 'home.secondaryLabel');
  // A link to the portfolio waits until there is a project to show.
  const secondaryLink = text(v, 'home.secondaryLink').startsWith('/projects') && !data.projects.length ? '' : text(v, 'home.secondaryLink');
  const intro = text(v, 'home.intro');
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div className="hero-text">
          {text(v, 'home.eyebrow') ? <p className="label">{text(v, 'home.eyebrow')}</p> : null}
          <h1 id="hero-title" className="display hero-title">
            <Headline text={text(v, 'home.headline') || data.business.name} />
          </h1>
          {intro ? <p className="hero-intro">{intro}</p> : null}
          <div className="hero-actions">
            <a className="button button--accent button--large" href={href('/quote/')}>
              {text(v, 'home.primaryCta') || 'Start a project brief'}
            </a>
            {secondaryLabel && secondaryLink ? (
              <a className="link-arrow" href={secondaryLink.startsWith('/') ? href(secondaryLink) : secondaryLink}>
                {secondaryLabel}
              </a>
            ) : null}
          </div>
        </div>
        <figure className="hero-figure">
          <div className="hero-photo">{own ? <MediaPicture image={own} sizes="(min-width: 90em) 760px, (min-width: 60em) 54vw, 100vw" priority className="hero-picture" /> : <BundledHero />}</div>
          {!own ? <figcaption className="hero-caption">Demonstration photograph</figcaption> : null}
        </figure>
      </div>
      <RoomStrip />
    </section>
  );
}
