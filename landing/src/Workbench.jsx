// A playable taste of the game: three real spells from the level list (S2, T2, O2).
// Drag a piece into the gap, or click it / press Enter. Answers are evaluated, never matched,
// exactly like the game's checker, so a wrong piece shows what it would have made.
import { useEffect, useRef, useState } from 'react';
import { Bit, OpCoin, GatePlate, Bulb } from './art.jsx';
import { sfx, sound } from './sfx.js';
import { useI18n } from './i18n.jsx';

const MACHINES = [
  { id: 'S2', world: 'tinkery', a: 9, b: 4, want: 5, drawer: ['+', '−'] },
  { id: 'T2', world: 'tinkery', a: 3, b: 4, want: 12, drawer: ['+', '−', '×'] },
  { id: 'O2', world: 'lantern', a: true, b: false, want: true, drawer: ['AND', 'OR'], logic: true },
];

const SPOKEN = { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by', AND: 'AND', OR: 'OR' };

function run(op, a, b) {
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return a / b;
    case 'AND': return a && b;
    case 'OR': return a || b;
    default: return null;
  }
}

const show = (v) => (typeof v === 'boolean' ? (v ? 'lit' : 'dark') : String(Math.round(v * 100) / 100).replace('-', '−'));
const onoff = (v) => (v ? 'ON' : 'OFF');

function Value({ v, logic }) {
  const { nt } = useI18n();
  if (logic) {
    return (
      <span className={`drum onoff ${v ? 'on' : 'off'}`}>
        <i />
        {nt(onoff(v))}
      </span>
    );
  }
  return <span className="drum">{v}</span>;
}

function Piece({ token, logic, gapRef, onDrop, hint, disabled }) {
  const { t, g, nt } = useI18n();
  const el = useRef(null);
  const drag = useRef(null);

  const down = (e) => {
    if (disabled || e.button > 0) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    el.current.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 6) {
      d.moved = true;
      el.current.classList.add('lifted');
      sfx.pick();
    }
    if (d.moved) {
      const tilt = Math.max(-16, Math.min(16, (e.movementX || 0) * 1.6));
      el.current.style.transform = `translate(${dx}px, ${dy}px) rotate(${tilt}deg) scale(1.12)`;
    }
  };
  const up = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const node = el.current;
    node.classList.remove('lifted');
    node.style.transform = '';
    if (!d.moved) return; // a plain click is handled by onClick
    const g = gapRef.current?.getBoundingClientRect();
    const hit = g && e.clientX > g.left - 30 && e.clientX < g.right + 30 && e.clientY > g.top - 30 && e.clientY < g.bottom + 30;
    if (hit) onDrop(token);
    else node.animate([{ transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' });
    node.dataset.dragged = '1';
  };
  const click = () => {
    if (el.current.dataset.dragged) {
      delete el.current.dataset.dragged;
      return;
    }
    if (!disabled) {
      sfx.pick();
      onDrop(token);
    }
  };

  return (
    <button
      ref={el}
      type="button"
      className={`piece ${logic ? 'piece-gate' : 'piece-op'} ${hint ? 'hint' : ''}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClick={click}
      disabled={disabled}
      aria-label={t('bench.piece', { name: logic ? nt(token) : g(`spoken.${token}`) })}
    >
      {logic ? <GatePlate gate={token} /> : <OpCoin op={token} />}
    </button>
  );
}

export default function Workbench({ downloadHref, downloadLabel }) {
  const [idx, setIdx] = useState(0);
  const [placed, setPlaced] = useState(null);
  const [state, setState] = useState('idle'); // idle | wrong | solved | done
  const [ticket, setTicket] = useState(null);
  const [misses, setMisses] = useState(0);
  const [mood, setMood] = useState('open');
  const [bounce, setBounce] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [announce, setAnnounce] = useState('');
  const gapRef = useRef(null);
  const machineRef = useRef(null);
  const timers = useRef([]);

  const { t, g, nt, rtl } = useI18n();
  const name = (mm) => g(`levels.${mm.id}.name`);
  const shown = (v) => (typeof v === 'boolean' ? g(v ? 'puzzle.lit' : 'puzzle.dark') : show(v));
  const m = MACHINES[idx];
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const correct = m.drawer.filter((op) => run(op, m.a, m.b) === m.want);

  const drop = (op) => {
    if (state === 'solved' || state === 'wrong') return;
    setPlaced(op);
    const got = run(op, m.a, m.b);
    if (got === m.want) {
      sfx.clunk();
      later(() => sfx.chime(), 220);
      setState('solved');
      setMood('happy');
      setBounce((n) => n + 1);
      setAnnounce(t('bench.fits', { expr: m.logic ? `${nt(onoff(m.a))} ${nt(op)} ${nt(onoff(m.b))} = ${shown(m.want)}` : `${m.a} ${g(`spoken.${op}`)} ${m.b} ${t('bench.equals')} ${m.want}` }));
    } else {
      sfx.boing();
      setState('wrong');
      setTicket(shown(got));
      setMood('confused');
      setBounce((n) => n + 1);
      setMisses((n) => n + 1);
      setAnnounce(t('bench.wrong', { v: shown(got) }));
      machineRef.current?.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }],
        { duration: 380 },
      );
      later(() => {
        setPlaced(null);
        setState('idle');
        setMood('open');
      }, 1100);
      later(() => setTicket(null), 2200);
    }
  };

  const next = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setTicket(null);
    setPlaced(null);
    setMisses(0);
    setMood('open');
    if (idx < MACHINES.length - 1) {
      setIdx(idx + 1);
      setState('idle');
      setAnnounce(t('bench.nextAnnounce', { name: name(MACHINES[idx + 1]) }));
    } else {
      setState('done');
      setMood('happy');
      setBounce((n) => n + 1);
    }
  };

  const restart = () => {
    setIdx(0);
    setState('idle');
    setMood('open');
  };

  const toggleSound = () => {
    const v = !soundOn;
    sound.set(v);
    setSoundOn(v);
    if (v) sfx.chirp();
  };

  const chalk = placed && state === 'solved' ? (m.logic ? `${nt(onoff(m.a))} ${nt(placed)} ${nt(onoff(m.b))} = ${shown(m.want)}` : `${m.a} ${placed} ${m.b} = ${m.want}`) : '';

  return (
    <div className={`bench ${m.logic ? 'is-logic' : ''}`}>
      <div className="bench-top">
        <div className="bench-tag">
          <small>
            {t('bench.machineOf', { world: t(`bench.${m.world}`), n: idx + 1, total: MACHINES.length })}
          </small>
          <b>{state === 'done' ? t('bench.allFixed') : name(m)}</b>
        </div>
        <button type="button" className={`sound-toggle ${soundOn ? 'on' : ''}`} onClick={toggleSound} aria-pressed={soundOn}>
          <span className="onoff">
            <i />
          </span>
          {t(soundOn ? 'bench.soundOn' : 'bench.soundOff')}
        </button>
      </div>

      <div className="bench-stage">
        <div className="bench-bit">
          <Bit mood={mood} bounce={bounce} label={t(mood === 'happy' ? 'bench.bitHappy' : mood === 'confused' ? 'bench.bitConfused' : 'bench.bitOpen')} />
        </div>

        {state === 'done' ? (
          <div className="bench-done">
            <p className="chalk-line">{t('bench.doneTitle')}</p>
            <p>{t('bench.doneBody')}</p>
            <div className="actions">
              <a className="button" href={downloadHref}>
                {downloadLabel}
              </a>
              <button type="button" className="quiet-link" onClick={restart}>
                {t('bench.again')}
              </button>
            </div>
          </div>
        ) : (
          <div className="bench-main">
            <div className="machine" ref={machineRef}>
              <div className="machine-lamp">
                <Bulb lit={state === 'solved'} />
              </div>
              <div className="equation" dir={m.logic && rtl ? 'rtl' : 'ltr'} aria-label={`${m.logic ? nt(onoff(m.a)) : m.a}, ${t('bench.gap')}, ${m.logic ? nt(onoff(m.b)) : m.b}, ${t('bench.equals')} ${shown(m.want)}`}>
                <Value v={m.a} logic={m.logic} />
                <span
                  ref={gapRef}
                  className={`gap ${m.logic ? 'gap-gate' : 'gap-op'} ${placed ? 'filled' : ''} ${state}`}
                  aria-hidden="true"
                >
                  {placed && (m.logic ? <GatePlate gate={placed} /> : <OpCoin op={placed} />)}
                </span>
                <Value v={m.b} logic={m.logic} />
                <span className="eq">=</span>
                {m.logic ? (
                  <span className={`drum onoff want ${m.want ? 'on' : 'off'}`}>
                    <i />
                    {shown(m.want)}
                  </span>
                ) : (
                  <span className="drum want">{m.want}</span>
                )}
              </div>
              {ticket && (
                <div className="ticket" role="presentation">
                  {t('bench.got')} <b>{ticket}</b>
                </div>
              )}
            </div>

            <div className="drawer" role="group" aria-label={t('bench.drawer')}>
              {m.drawer.map((op) => (
                <Piece
                  key={`${m.id}-${op}`}
                  token={op}
                  logic={m.logic}
                  gapRef={gapRef}
                  onDrop={drop}
                  hint={misses >= 2 && state === 'idle' && correct.includes(op)}
                  disabled={state !== 'idle' || placed === op}
                />
              ))}
            </div>
          </div>
        )}

        <div className="chalkboard" aria-hidden={!chalk}>
          {chalk ? (
            <p className="chalk-line" key={chalk}>
              {(rtl ? chalk.match(/\s+|\S+/g) : [...chalk]).map((ch, i) => (
                <span key={i} style={{ animationDelay: `${i * 45}ms` }}>
                  {/^\s+$/.test(ch) ? '\u00a0' : ch}
                </span>
              ))}
            </p>
          ) : (
            <p className="chalk-hint">{t(state === 'done' ? 'bench.lightNext' : 'bench.hint')}</p>
          )}
          {state === 'solved' && (
            <button type="button" className="button button-small next-btn" onClick={next}>
              {idx < MACHINES.length - 1 ? t('bench.next') : t('bench.finish')} <span aria-hidden="true">{rtl ? '←' : '→'}</span>
            </button>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
