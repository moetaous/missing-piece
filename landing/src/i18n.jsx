// Three languages, like the game: English, French and Arabic (right to left).
// Names that exist in the game (title, level names, cast, gate words, Headmistress Wren's notes) are read
// straight from the game's own packs in ../src/i18n, so the site and the game never disagree.
// Everything else the page says lives in ./strings.js.
import { createContext, useContext, useEffect, useMemo, useState, Fragment } from 'react';
import gameEn from '../../src/i18n/en.json';
import gameFr from '../../src/i18n/fr.json';
import gameAr from '../../src/i18n/ar.json';
import { STRINGS } from './strings.js';

export const LANGS = ['en', 'fr', 'ar'];
const GAME = { en: gameEn, fr: gameFr, ar: gameAr };
const KEY = 'mp-landing-lang';

const lookup = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const fill = (s, params) => s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m));

function pick() {
  const url = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(url)) return url;
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS.includes(saved)) return saved;
  } catch {}
  for (const tag of navigator.languages || [navigator.language]) {
    const base = String(tag || '').toLowerCase().split('-')[0];
    if (LANGS.includes(base)) return base;
  }
  return 'en';
}

function makeApi(lang) {
  const page = STRINGS[lang];
  const game = GAME[lang];
  const t = (key, params = {}) => {
    let v = lookup(page, key);
    if (v === undefined) v = lookup(STRINGS.en, key);
    if (v === undefined) return key;
    return typeof v === 'string' ? fill(v, params) : v;
  };
  /** A string from the game's own pack (levels.P1.name, title.line1, discover.and.note…). */
  const g = (key) => lookup(game, key) ?? lookup(gameEn, key) ?? key;
  /** A notation token in this language: AND → ET / و; ON → تشغيل. Digits and + − × ÷ never change. */
  const nt = (token) => game.notation?.[token] ?? token;
  return { lang, dir: game.meta.dir, rtl: game.meta.dir === 'rtl', t, g, nt, autonym: (c) => GAME[c].meta.name };
}

const Ctx = createContext(makeApi('en'));
export const useI18n = () => useContext(Ctx);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(pick);
  const api = useMemo(() => ({ ...makeApi(lang), setLang }), [lang]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = api.dir;
    document.title = api.t('meta.title', { game: api.g('game.title') });
    document.querySelector('meta[name="description"]')?.setAttribute('content', api.t('meta.description'));
    try {
      localStorage.setItem(KEY, lang);
    } catch {}
  }, [lang, api]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

/** Render **bold** marks inside a translated sentence. */
export function Rich({ text }) {
  return String(text)
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>));
}

/** A small language selector styled like a brass control on the game's machines. */
export function LanguageSelect({ className = '' }) {
  const { lang, setLang, t, autonym } = useI18n();
  return (
    <div className={`language-select ${className}`}>
      <select
        aria-label={t('nav.language')}
        lang={lang}
        dir="ltr"
        value={lang}
        onChange={(event) => setLang(event.target.value)}
      >
        {LANGS.map((code) => (
          <option key={code} value={code} lang={code}>
            {autonym(code)}
          </option>
        ))}
      </select>
    </div>
  );
}
