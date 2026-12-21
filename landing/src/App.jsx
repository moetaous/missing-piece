import { useEffect, useMemo, useRef, useState } from 'react';
import { BoilFilters, useBoil, Bit, BitHead, Jigsaw, Moth, Lighthouse, Stars, Waves, OpCoin, GatePlate, OsMark, C } from './art.jsx';
import Workbench from './Workbench.jsx';
import { RELEASE, VERSION, LINKS, PLATFORMS } from './config.js';
import { useI18n, Rich, LanguageSelect } from './i18n.jsx';

/* ---------- which computer is this? ---------- */

function detectOS() {
  if (typeof navigator === 'undefined') return 'other';
  const p = (navigator.userAgentData?.platform || navigator.platform || '').toLowerCase();
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod|android/.test(ua) || (p === 'macintel' && navigator.maxTouchPoints > 1)) return 'mobile';
  if (p.includes('mac') || ua.includes('mac os')) return 'mac';
  if (p.includes('win') || ua.includes('windows')) return 'windows';
  return 'other';
}

function useDownload() {
  const { t } = useI18n();
  const os = useMemo(detectOS, []);
  const match = PLATFORMS.find((p) => p.id === os);
  if (!RELEASE.published) return { os, match, href: '#download', label: t('dl.soon') };
  if (match) return { os, match, href: match.href, label: t('dl.for', { os: match.name }) };
  return { os, match, href: '#download', label: t('dl.either') };
}

/* ---------- header ---------- */

function Header() {
  const { t, g } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`top ${scrolled ? 'scrolled' : ''}`}>
      <a className="brand" href="#top" aria-label={t('nav.home', { game: g('game.title') })}>
        <BitHead className="brand-mark" />
        <span>{g('game.title')}</span>
      </a>
      <nav className="nav" aria-label={t('nav.main')}>
        <a href="#play">{t('nav.try')}</a>
        <a href="#worlds">{t('nav.worlds')}</a>
        <a href="#cast">{t('nav.cast')}</a>
        <a href="#faq">{t('nav.faq')}</a>
      </nav>
      <LanguageSelect className="top-langs" />
      <a className="button button-small top-dl" href="#download">
        {t('nav.download')}
      </a>
    </header>
  );
}

/* ---------- hero ---------- */

function Hero({ dl }) {
  const { t, g, nt } = useI18n();
  const [hops, setHops] = useState(0);
  return (
    <section className="hero" id="top">
      <svg className="hero-sky" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <Stars n={90} w={1000} h={420} seed={77} />
        <g className="moon">
          <circle cx="600" cy="70" r="26" fill={C.paper} />
          <circle cx="612" cy="63" r="24" fill={C.night} />
        </g>
      </svg>

      <div className="hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">{t('hero.eyebrow')}</p>
          <div className="sign" role="img" aria-label={g('game.title')}>
            <i className="tack t1" />
            <i className="tack t2" />
            <span className="sign-1">{g('title.line1')}</span>
            <span className="sign-2">{g('title.line2')}</span>
            <Jigsaw className="sign-piece" />
          </div>
          <h1 className="sr-only">{g('game.title')}</h1>
          <p className="lead">{t('hero.lead')}</p>
          <div className="actions">
            <a className="button" href={dl.href}>
              {dl.match && RELEASE.published && <OsMark os={dl.os} />}
              {dl.label}
            </a>
            <a className="quiet-link" href="#play">
              {t('hero.tryLink')} <span aria-hidden="true">↓</span>
            </a>
          </div>
          <p className="hero-meta">
            {RELEASE.published ? `${t('hero.version', { v: VERSION })} · ` : ''}
            {t('hero.meta')}
          </p>
        </div>

        <div className="hero-art">
          <svg className="hero-sea" viewBox="0 0 600 520" aria-hidden="true">
            <rect x="0" y="380" width="600" height="140" fill={C.ink} opacity=".55" />
            <g className="waves">
              <Waves w={600} y0={396} rows={8} gap={15} op={0.18} />
            </g>
            <g transform="translate(470 392) scale(1.15)">
              <Lighthouse lit={false} />
            </g>
            <path d="M-10 520 L-10 430 Q70 392 170 410 Q260 384 330 414 Q400 440 420 520 Z" fill={C.ink} />
          </svg>
          <div className="hero-glow" aria-hidden="true" />
          <button type="button" className="hero-bit" onClick={() => setHops((n) => n + 1)} aria-label={t('hero.bitAria')}>
            <Bit mood={hops ? 'happy' : 'open'} bounce={hops} />
          </button>
          <Moth className="hero-moth" />
          <div className="note note-hero" aria-hidden="true">
            <small>{t('hero.noteSmall')}</small>
            <span className="notation">
              {nt('ON')} <em>?</em> {nt('ON')} = {g('puzzle.lit')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- quick facts ---------- */

function Facts() {
  const { t } = useI18n();
  return (
    <section className="facts" aria-label={t('facts.label')}>
      <ul>
        {t('facts.items').map(([n, label]) => (
          <li key={label}>
            <b dir="ltr">{n}</b>
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- playable demo ---------- */

function Play({ dl }) {
  const { t, g, lang } = useI18n();
  const [mode, setMode] = useState('full');
  const frame = useRef(null);
  return (
    <section className="paper-section" id="play">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow eyebrow-ink">{t('play.eyebrow')}</p>
          <h2>{t('play.title')}</h2>
          <p>{t('play.body')}</p>
        </div>
        <div className="play-tabs" role="tablist" aria-label={t('play.tabs')}>
          <button type="button" role="tab" aria-selected={mode === 'full'} className={mode === 'full' ? 'on' : ''} onClick={() => setMode('full')}>
            {t('play.full')}
          </button>
          <button type="button" role="tab" aria-selected={mode === 'taste'} className={mode === 'taste' ? 'on' : ''} onClick={() => setMode('taste')}>
            {t('play.taste')}
          </button>
        </div>
        {mode === 'full' ? (
          <>
            <div className="play-frame" ref={frame}>
              <iframe key={lang} src={`play/index.html?lang=${lang}`} aria-label={t('play.frameTitle', { game: g('game.title') })} loading="lazy" allow="fullscreen; autoplay" />
            </div>
            <div className="play-cta">
              <button type="button" className="play-big" onClick={() => frame.current?.requestFullscreen?.()}>
                ⛶ {t('play.fullscreen')}
              </button>
              <p className="play-note">{t('play.note')}</p>
            </div>
          </>
        ) : (
          <Workbench key={lang} downloadHref={dl.href} downloadLabel={dl.label} />
        )}
      </div>
    </section>
  );
}

/* ---------- how it plays ---------- */

function HowItPlays() {
  const { t } = useI18n();
  return (
    <section className="night-section" id="how">
      <div className="wrap">
        <div className="section-head light">
          <p className="eyebrow">{t('how.eyebrow')}</p>
          <h2>{t('how.title')}</h2>
          <p>{t('how.body')}</p>
        </div>
        <ol className="steps">
          {t('how.steps').map(([title, body], i) => (
            <li key={title} className="card" style={{ '--tilt': `${[-1.2, 0.8, -0.6, 1.1][i]}deg` }}>
              <span className="step-n">{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- worlds ---------- */

const MATH = ['P1', 'P2', 'P3', 'S1', 'S2', 'S3', 'T1', 'T2', 'T3', 'D1', 'D2', 'D3', 'X1', 'X2', 'X3'];
const LOGIC = ['A1', 'A2', 'A3', 'O1', 'O2', 'O3', 'N1', 'N2', 'N3', 'F1', 'F2'];

function Worlds() {
  const { t, g } = useI18n();
  const levels = (ids) => (
    <ol className="level-list">
      {ids.map((id) => (
        <li key={id}>
          <span dir="ltr">{id}</span>
          {g(`levels.${id}.name`)}
        </li>
      ))}
    </ol>
  );
  return (
    <section className="paper-section" id="worlds">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow eyebrow-ink">{t('worlds.eyebrow')}</p>
          <h2>{t('worlds.title')}</h2>
          <p>{t('worlds.body')}</p>
        </div>

        <div className="worlds">
          <article className="world world-math">
            <header>
              <span className="world-num">{t('worlds.w1num')}</span>
              <h3>{t('bench.tinkery')}</h3>
              <p className="world-sub">{t('worlds.w1sub')}</p>
            </header>
            <div className="world-pieces" aria-hidden="true">
              {['+', '−', '×', '÷'].map((op) => (
                <OpCoin op={op} key={op} />
              ))}
            </div>
            <p>{t('worlds.w1body')}</p>
            {levels(MATH)}
          </article>

          <article className="world world-bridge">
            <span className="world-num">{t('worlds.bridgeNum')}</span>
            <h3>{g('levels.A0.name')}</h3>
            <p>{t('worlds.bridgeBody')}</p>
            <blockquote>
              “{g('discover.and.note').replace(/\[\[|\]\]/g, '')}”
              <cite>{g('bridge.sign')}</cite>
            </blockquote>
          </article>

          <article className="world world-logic">
            <header>
              <span className="world-num">{t('worlds.w2num')}</span>
              <h3>{t('bench.lantern')}</h3>
              <p className="world-sub">{t('worlds.w2sub')}</p>
            </header>
            <div className="world-pieces" aria-hidden="true">
              {['AND', 'OR', 'NOT'].map((gate) => (
                <GatePlate gate={gate} key={gate} />
              ))}
            </div>
            <p>{t('worlds.w2body')}</p>
            {levels(LOGIC)}
          </article>
        </div>
      </div>
    </section>
  );
}

/* ---------- cast ---------- */

function CastCard({ who, className = '', children }) {
  const { t } = useI18n();
  const [name, role, body] = t(`cast.${who}`);
  return (
    <article className={`cast-card ${className}`}>
      <div className={`cast-art ${who === 'bit' ? '' : 'cast-art-small'}`}>{children}</div>
      <h3>{name}</h3>
      <p className="role">{role}</p>
      <p>{body}</p>
    </article>
  );
}

function Cast() {
  const { t, g } = useI18n();
  return (
    <section className="night-section" id="cast">
      <div className="wrap">
        <div className="section-head light">
          <p className="eyebrow">{t('cast.eyebrow')}</p>
          <h2>{t('cast.title')}</h2>
        </div>
        <div className="cast">
          <CastCard who="bit" className="cast-bit">
            <Bit />
          </CastCard>
          <CastCard who="wick">
            <Moth className="cast-moth" />
          </CastCard>
          <CastCard who="keeper">
            <div className="keeper-note">
              {g('discover.times.note')}
              <span>{g('bridge.sign')}</span>
            </div>
          </CastCard>
          <CastCard who="glim">
            <svg viewBox="-80 -210 160 220" className="cast-glim" aria-hidden="true">
              <Lighthouse lit beam={false} />
            </svg>
          </CastCard>
          <CastCard who="penny">
            <div className="letter" aria-hidden="true">
              <span className="seal" />
            </div>
          </CastCard>
        </div>
      </div>
    </section>
  );
}

/* ---------- features ---------- */

function Features() {
  const { t } = useI18n();
  return (
    <section className="paper-section" id="features">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow eyebrow-ink">{t('features.eyebrow')}</p>
          <h2>{t('features.title')}</h2>
        </div>
        <ul className="features">
          {t('features.items').map(([title, body]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- downloads ---------- */

function Downloads({ dl }) {
  const { t } = useI18n();
  const showHelp = !RELEASE.macNotarized || !RELEASE.windowsSigned;
  return (
    <section className="download-section" id="download">
      <div className="wrap">
        <div className="section-head light">
          <p className="eyebrow">{t('download.eyebrow')}</p>
          <h2>{t('download.title')}</h2>
          <p>
            {t('download.body')}
            {RELEASE.published && (
              <>
                {' '}
                <Rich text={t('download.current', { v: VERSION })} />
              </>
            )}
          </p>
        </div>

        <div className="platforms">
          {PLATFORMS.map((p) => {
            const yours = dl.os === p.id;
            const words = t(`download.${p.id}_`);
            return (
              <article className={`platform ${yours ? 'yours' : ''}`} key={p.id}>
                {yours && <span className="yours-flag">{t('download.yours')}</span>}
                <div className="platform-head">
                  <OsMark os={p.id} />
                  <div>
                    <h3 dir="ltr">{p.name}</h3>
                    <p className="chip">{words.chip}</p>
                  </div>
                </div>
                <dl className="needs">
                  {p.needs.map(([label, key]) => (
                    <div key={label}>
                      <dt>{t(`download.labels.${label}`)}</dt>
                      <dd>{words[key]}</dd>
                    </div>
                  ))}
                </dl>
                {RELEASE.published ? (
                  <a className="button button-wide" href={p.href}>
                    {t('dl.for', { os: p.name })}
                    <small>{words.file}</small>
                  </a>
                ) : (
                  <span className="button button-wide button-soon" aria-disabled="true">
                    {t('download.soon')}
                    <small>{words.file}</small>
                  </span>
                )}
              </article>
            );
          })}
        </div>

        {dl.os === 'mobile' && <p className="mobile-note">{t('download.mobile')}</p>}

        {showHelp && (
          <details className="first-launch">
            <summary>{t('download.help')}</summary>
            <div className="first-launch-body">
              {!RELEASE.macNotarized && (
                <div>
                  <h4>{t('download.macTitle')}</h4>
                  <p>
                    <Rich text={t('download.mac')} />
                  </p>
                </div>
              )}
              {!RELEASE.windowsSigned && (
                <div>
                  <h4>{t('download.winTitle')}</h4>
                  <p>
                    <Rich text={t('download.win')} />
                  </p>
                </div>
              )}
            </div>
          </details>
        )}

        <p className="releases-link">
          {t('download.older')} <a href={LINKS.releases}>{t('download.all')}</a>
        </p>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

function Faq() {
  const { t } = useI18n();
  return (
    <section className="paper-section" id="faq">
      <div className="wrap wrap-narrow">
        <div className="section-head">
          <p className="eyebrow eyebrow-ink">{t('faq.eyebrow')}</p>
          <h2>{t('faq.title')}</h2>
        </div>
        <div className="faq">
          {t('faq.items').map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- closing ---------- */

function Finale({ dl }) {
  const { t } = useI18n();
  return (
    <section className="finale" aria-labelledby="finale-title">
      <svg className="finale-art" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <Stars n={110} w={1200} h={330} seed={21} />
        <rect y="350" width="1200" height="170" fill={C.ink} opacity=".6" />
        <g className="waves">
          <Waves w={1200} y0={366} rows={10} gap={16} op={0.2} />
        </g>
        <g transform="translate(960 380) scale(1.05)">
          <Lighthouse lit />
        </g>
        <path d="M-20 520 L-20 420 Q60 380 170 398 Q260 368 340 400 Q420 430 450 520 Z" fill={C.ink} />
      </svg>
      <div className="finale-copy">
        <h2 id="finale-title">{t('finale.title')}</h2>
        <p>{t('finale.body')}</p>
        <div className="actions">
          <a className="button" href={dl.href}>
            {dl.label}
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { t, g } = useI18n();
  return (
    <footer className="foot">
      <div className="wrap foot-inner">
        <div className="foot-brand">
          <BitHead className="brand-mark" />
          <div>
            <b>{g('game.title')}</b>
            <p>{t('footer.tagline')}</p>
          </div>
        </div>
        <nav aria-label={t('nav.footer')}>
          <a href="#play">{t('nav.try')}</a>
          <a href="#worlds">{t('nav.worlds')}</a>
          <a href="#download">{t('nav.download')}</a>
          <a href="#faq">{t('nav.faq')}</a>
          <a href={LINKS.releases}>{t('footer.releases')}</a>
        </nav>
        <LanguageSelect className="foot-langs" />
        <p className="foot-small">{t('footer.small')}</p>
      </div>
    </footer>
  );
}

export default function App() {
  useBoil();
  const { t } = useI18n();
  const dl = useDownload();
  return (
    <div className="page">
      <BoilFilters />
      <div className="grain" aria-hidden="true" />
      <a className="skip" href="#play">
        {t('nav.skip')}
      </a>
      <Header />
      <main>
        <Hero dl={dl} />
        <Facts />
        <Play dl={dl} />
        <HowItPlays />
        <Worlds />
        <Cast />
        <Features />
        <Downloads dl={dl} />
        <Faq />
        <Finale dl={dl} />
      </main>
      <Footer />
    </div>
  );
}
