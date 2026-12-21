import { useEffect, useMemo, useState } from 'react';
import { BoilFilters, useBoil, Bit, BitHead, Jigsaw, Moth, Lighthouse, Stars, Waves, OpCoin, GatePlate, OsMark, C } from './art.jsx';
import Workbench from './Workbench.jsx';
import { RELEASE, VERSION, LINKS, PLATFORMS } from './config.js';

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
  const os = useMemo(detectOS, []);
  const match = PLATFORMS.find((p) => p.id === os);
  if (!RELEASE.published) return { os, match, href: '#download', label: 'Coming soon to macOS & Windows' };
  if (match) return { os, match, href: match.href, label: `Download for ${match.name}` };
  return { os, match, href: '#download', label: 'Download for Mac or Windows' };
}

/* ---------- header ---------- */

function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`top ${scrolled ? 'scrolled' : ''}`}>
      <a className="brand" href="#top" aria-label="Missing Piece, back to top">
        <BitHead className="brand-mark" />
        <span>Missing Piece</span>
      </a>
      <nav className="nav" aria-label="Main">
        <a href="#play">Try it</a>
        <a href="#worlds">Worlds</a>
        <a href="#cast">Cast</a>
        <a href="#faq">FAQ</a>
      </nav>
      <a className="button button-small" href="#download">
        Download
      </a>
    </header>
  );
}

/* ---------- hero ---------- */

function Hero({ dl }) {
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
          <p className="eyebrow">A cozy puzzle game for macOS &amp; Windows</p>
          <div className="sign" role="img" aria-label="Missing Piece">
            <i className="tack t1" />
            <i className="tack t2" />
            <span className="sign-1">Missing</span>
            <span className="sign-2">Piece</span>
            <Jigsaw className="sign-piece" />
          </div>
          <h1 className="sr-only">Missing Piece</h1>
          <p className="lead">
            Bit, a small brass robot, lives in a workshop by the sea. The lighthouse has gone dark and every machine is
            missing a piece. Drop the right one in, first math and then logic, and bring the light back.
          </p>
          <div className="actions">
            <a className="button" href={dl.href}>
              {dl.match && RELEASE.published && <OsMark os={dl.os} />}
              {dl.label}
            </a>
            <a className="quiet-link" href="#play">
              Try the first puzzle here ↓
            </a>
          </div>
          <p className="hero-meta">
            {RELEASE.published ? `Version ${VERSION} · ` : ''}17 puzzles · about 15 minutes · English, Français, العربية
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
          <button
            type="button"
            className="hero-bit"
            onClick={() => setHops((n) => n + 1)}
            aria-label="Bit, the little brass robot. Click to make him hop."
          >
            <Bit mood={hops ? 'happy' : 'open'} bounce={hops} />
          </button>
          <Moth className="hero-moth" />
          <div className="note note-hero" aria-hidden="true">
            <small>the lighthouse · not fixed yet</small>
            <span>
              ON <em>?</em> ON = lit
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- quick facts ---------- */

const FACTS = [
  ['17', 'hand-made puzzles'],
  ['~15', 'minutes, start to finish'],
  ['0', 'timers, lives or scores'],
  ['3', 'languages, incl. right-to-left Arabic'],
  ['100%', 'offline once installed'],
  ['<10 MB', 'tiny installer'],
];

function Facts() {
  return (
    <section className="facts" aria-label="At a glance">
      <ul>
        {FACTS.map(([n, label]) => (
          <li key={label}>
            <b>{n}</b>
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- playable demo ---------- */

function Play({ dl }) {
  return (
    <section className="paper-section" id="play">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow eyebrow-ink">Play it right here</p>
          <h2>The whole game, right in your browser</h2>
          <p>
            Click Bit to wake him, then drag a piece from the drawer into the gap. Your progress saves in this browser;
            the desktop app adds automatic updates through the mailbox.
          </p>
        </div>
        <div className="play-frame">
          <iframe src="./play/index.html" title="Missing Piece, playable" allow="autoplay; fullscreen" loading="lazy" />
        </div>
        <p className="play-cta">
          <a className="button" href={dl.href}>{dl.label}</a>
          <a className="quiet-link" href="./play/index.html" target="_blank" rel="noopener">Open full screen</a>
        </p>
      </div>
    </section>
  );
}

/* ---------- how it plays ---------- */

const STEPS = [
  ['Look at the machine', 'Every machine shows a little equation with a hole in it: 3 ▢ 4 = 7.'],
  ['Pick a piece', 'Brass coins, wooden number tiles and circuit plates wait in the drawer below.'],
  ['Drop it in the gap', 'If it fits, gears spin, counters roll, the lamp glows and Bit hops for joy.'],
  ['Watch the chalk', 'Only after you solve it does the formula appear in chalk. You do it first; it gets its name after.'],
];

function HowItPlays() {
  return (
    <section className="night-section" id="how">
      <div className="wrap">
        <div className="section-head light">
          <p className="eyebrow">How it plays</p>
          <h2>One move. That’s the whole game.</h2>
          <p>No rules to read, no controls to learn. New ideas arrive as new pieces, never as new buttons.</p>
        </div>
        <ol className="steps">
          {STEPS.map(([title, body], i) => (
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

const MATH = ['The Kettle', 'Cuckoo Clock', 'Gear Press', 'Bread Slicer', 'Twin Bellows', 'Mystery Crate', 'Conveyor Belt', 'Window Frame'];
const LOGIC = ['Porch Lamp', 'Stair Light', 'Hall Switch', 'Day Sensor', 'Signal Box', 'Twin Keys', 'Quiet Hours', 'The Great Lamp'];

function Worlds() {
  return (
    <section className="paper-section" id="worlds">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow eyebrow-ink">Two worlds and a bridge</p>
          <h2>From the workshop to the top of the lighthouse</h2>
          <p>Each world introduces an idea, plays with it, twists it, then wraps it up. All on Glimmer Point, all at night.</p>
        </div>

        <div className="worlds">
          <article className="world world-math">
            <header>
              <span className="world-num">World 1</span>
              <h3>The Tinkery</h3>
              <p className="world-sub">Bit’s workshop · math</p>
            </header>
            <div className="world-pieces" aria-hidden="true">
              {['+', '−', '×', '÷'].map((op) => (
                <OpCoin op={op} key={op} />
              ))}
            </div>
            <p>
              Warm wood, brass machines and a window onto the dark lighthouse. Learn plus, minus, times and divide, then
              meet a box with an unknown number inside, a belt where × goes first, and a frame with four right answers.
            </p>
            <ol className="level-list">
              {MATH.map((n, i) => (
                <li key={n}>
                  <span>M{i + 1}</span>
                  {n}
                </li>
              ))}
            </ol>
          </article>

          <article className="world world-bridge">
            <span className="world-num">The bridge</span>
            <h3>Bit’s Eye</h3>
            <p>Up close on Bit’s own screen, 1 × 1 = 1 turns into something new.</p>
            <blockquote>
              “Logic is math with only two numbers.”
              <cite>— K.</cite>
            </blockquote>
          </article>

          <article className="world world-logic">
            <header>
              <span className="world-num">World 2</span>
              <h3>The Lantern Room</h3>
              <p className="world-sub">Inside the lighthouse · logic</p>
            </header>
            <div className="world-pieces" aria-hidden="true">
              {['AND', 'OR', 'NOT'].map((g) => (
                <GatePlate gate={g} key={g} />
              ))}
            </div>
            <p>
              Brick walls, brass pipes and a garland of eight dead bulbs. Wire up AND, OR and NOT, then flip the switches
              yourself. Every circuit you fix lights one more bulb, until the great lamp wakes.
            </p>
            <ol className="level-list">
              {LOGIC.map((n, i) => (
                <li key={n}>
                  <span>L{i + 1}</span>
                  {n}
                </li>
              ))}
            </ol>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ---------- cast ---------- */

function Cast() {
  return (
    <section className="night-section" id="cast">
      <div className="wrap">
        <div className="section-head light">
          <p className="eyebrow">Who’s who on Glimmer Point</p>
          <h2>A small cast with big hearts</h2>
        </div>
        <div className="cast">
          <article className="cast-card cast-bit">
            <div className="cast-art">
              <Bit />
            </div>
            <h3>Bit</h3>
            <p className="role">The hero</p>
            <p>
              A fix-it robot about the height of a teapot. Earnest, curious, a bit clumsy. His face is a screen with one
              big lamp-yellow eye, and he never talks: he beeps.
            </p>
          </article>
          <article className="cast-card">
            <div className="cast-art cast-art-small">
              <Moth className="cast-moth" />
            </div>
            <h3>Wick</h3>
            <p className="role">The moth</p>
            <p>A paper-white moth who lives wherever there’s a lamp. Always the first to arrive when a bulb lights.</p>
          </article>
          <article className="cast-card">
            <div className="cast-art cast-art-small">
              <div className="keeper-note">
                Logic is math with only two numbers.
                <span>— K.</span>
              </div>
            </div>
            <h3>The Keeper</h3>
            <p className="role">The absent inventor</p>
            <p>Built Bit, the machines and the lighthouse. Never seen, only felt, through handwritten notes.</p>
          </article>
          <article className="cast-card">
            <div className="cast-art cast-art-small">
              <svg viewBox="-80 -210 160 220" className="cast-glim" aria-hidden="true">
                <Lighthouse lit beam={false} />
              </svg>
            </div>
            <h3>Old Glim</h3>
            <p className="role">The lighthouse</p>
            <p>Dark through the workshop window the whole game. Light it at the end, and the credits roll under its beam.</p>
          </article>
          <article className="cast-card">
            <div className="cast-art cast-art-small">
              <div className="letter" aria-hidden="true">
                <span className="seal" />
              </div>
            </div>
            <h3>Penny</h3>
            <p className="role">The post gull</p>
            <p>Runs the Glimmer Point Post, and signs every letter that arrives with a new version of the game.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ---------- features ---------- */

const FEATURES = [
  ['Cozy, with no way to fail', 'No timers, lives, scores or red crosses. A wrong piece is just information, and after two tries the right piece gives a little hop.'],
  ['Every right answer counts', 'Answers are worked out, not matched against a key. If 2 + 2 and 2 × 2 both make 4, both are right, and Bit is delighted.'],
  ['Mouse, touch, pen or keyboard', 'Drag, or click to carry. Or play with the keyboard only: Tab to pick a piece, Enter to drop it.'],
  ['Calm motion', 'One switch in the desk drawer stills the wobble, shakes and bounces. Colour, sound and the chalk still tell you everything.'],
  ['Never just colour', 'ON is always a filled sun with the word ON, OFF a hollow ring with OFF, so colour blindness never hides an answer.'],
  ['Speaks three languages', 'English, French and Arabic, right-to-left and all. It picks your system language, and you can switch on the title screen.'],
  ['Updates arrive by mail', 'When a new version is out, the flag on Bit’s mailbox goes up. Open the letter, and the game updates itself.'],
  ['Hand-drawn, hand-made', 'Every drawing is ink-lined and gently wobbling; every sound is synthesized on the spot. Not a single image or audio file inside.'],
];

function Features() {
  return (
    <section className="paper-section" id="features">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow eyebrow-ink">Made with care</p>
          <h2>Small game, no rough edges</h2>
        </div>
        <ul className="features">
          {FEATURES.map(([title, body]) => (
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
  const showHelp = !RELEASE.macNotarized || !RELEASE.windowsSigned;
  return (
    <section className="download-section" id="download">
      <div className="wrap">
        <div className="section-head light">
          <p className="eyebrow">Download</p>
          <h2>Pick your computer</h2>
          <p>
            Missing Piece is made for desktop. One small installer, then it plays offline forever.
            {RELEASE.published && <> Current version: <b>{VERSION}</b>.</>}
          </p>
        </div>

        <div className="platforms">
          {PLATFORMS.map((p) => {
            const yours = dl.os === p.id;
            return (
              <article className={`platform ${yours ? 'yours' : ''}`} key={p.id}>
                {yours && <span className="yours-flag">Your computer</span>}
                <div className="platform-head">
                  <OsMark os={p.id} />
                  <div>
                    <h3>{p.name}</h3>
                    <p className="chip">{p.chip}</p>
                  </div>
                </div>
                <dl className="needs">
                  {p.needs.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                {RELEASE.published ? (
                  <a className="button button-wide" href={p.href}>
                    Download for {p.name}
                    <small>{p.file}</small>
                  </a>
                ) : (
                  <span className="button button-wide button-soon" aria-disabled="true">
                    Coming soon
                    <small>{p.file}</small>
                  </span>
                )}
              </article>
            );
          })}
        </div>

        {dl.os === 'mobile' && (
          <p className="mobile-note">
            You’re on a phone or tablet. Missing Piece is for Mac and Windows computers, so come back on one of those to
            download it.
          </p>
        )}

        {showHelp && (
          <details className="first-launch">
            <summary>First time opening it? Your computer may ask you to confirm.</summary>
            <div className="first-launch-body">
              {!RELEASE.macNotarized && (
                <div>
                  <h4>On a Mac</h4>
                  <p>
                    If macOS says it can’t check the app for malicious software, open <b>System Settings → Privacy &amp; Security</b>,
                    scroll down and click <b>Open Anyway</b> next to Missing Piece. You only need to do this once.
                  </p>
                </div>
              )}
              {!RELEASE.windowsSigned && (
                <div>
                  <h4>On Windows</h4>
                  <p>
                    If a blue “Windows protected your PC” box appears, click <b>More info</b>, then <b>Run anyway</b>. You
                    only need to do this once.
                  </p>
                </div>
              )}
            </div>
          </details>
        )}

        <p className="releases-link">
          Looking for an older version or release notes? <a href={LINKS.releases}>See all releases</a>
        </p>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const FAQ = [
  ['Who is it for?', 'Anyone who likes a gentle puzzle. If you know a little addition, you can start; the game teaches the rest by doing, from times tables to AND, OR and NOT. It’s just as nice for grown-ups who want fifteen quiet minutes.'],
  ['How long does it take?', 'About 15 minutes for all 17 puzzles. Afterwards, every machine stays on the corkboard map so you can play any of them again.'],
  ['Do I need to be online?', 'No. The game plays fully offline. It only looks online to see whether a new version has arrived in the mailbox.'],
  ['Is my progress saved?', 'Yes, automatically, on your own computer. To start over, open the desk drawer and hold the erase button.'],
  ['Can I play with just a keyboard?', 'Yes. Tab picks a piece and Enter drops it, everywhere in the game. Mouse, touchscreen and pen work too.'],
  ['Which languages does it speak?', 'English, French and Arabic. It picks the one your computer uses, and you can change it any time from the title screen.'],
  ['How do updates work?', 'When a new version is out, the flag on Bit’s mailbox goes up. Click it to read a letter from Penny about what’s new, and the game updates and restarts itself.'],
  ['Is there a Linux, iPhone, iPad or Android version?', 'Not yet. Missing Piece is made for Mac and Windows computers for now.'],
];

function Faq() {
  return (
    <section className="paper-section" id="faq">
      <div className="wrap wrap-narrow">
        <div className="section-head">
          <p className="eyebrow eyebrow-ink">Questions</p>
          <h2>Good to know</h2>
        </div>
        <div className="faq">
          {FAQ.map(([q, a]) => (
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
        <h2 id="finale-title">Bring the light back.</h2>
        <p>One missing piece at a time.</p>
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
  return (
    <footer className="foot">
      <div className="wrap foot-inner">
        <div className="foot-brand">
          <BitHead className="brand-mark" />
          <div>
            <b>Missing Piece</b>
            <p>A cozy puzzle about the gaps between things.</p>
          </div>
        </div>
        <nav aria-label="Footer">
          <a href="#play">Try it</a>
          <a href="#worlds">Worlds</a>
          <a href="#download">Download</a>
          <a href="#faq">FAQ</a>
          <a href={LINKS.releases}>Releases</a>
        </nav>
        <p className="foot-small">© Missing Piece · macOS &amp; Windows</p>
      </div>
    </footer>
  );
}

export default function App() {
  useBoil();
  const dl = useDownload();
  return (
    <div className="page">
      <BoilFilters />
      <div className="grain" aria-hidden="true" />
      <a className="skip" href="#play">
        Skip to the playable demo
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
