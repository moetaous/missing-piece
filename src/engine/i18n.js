// Languages: English, French and Arabic. Every word the game shows or speaks lives in
// src/i18n/{en,fr,ar}.json; code only ever asks for a key.
//
// Puzzle notation (digits, + − × ÷, x, A/B/C, gate words, ON/OFF) is always written left to right,
// in Western digits, in every language. In a string, notation goes between [[ and ]]: it is wrapped
// in Unicode isolates (LRI…PDI), so an Arabic sentence around it can never reorder "3 + 4 = 7",
// and its gate words are swapped for the language's own (AND → ET in French).

export const LANGS = ['en', 'fr', 'ar'];
const FALLBACK = 'en';
const LRI = '\u2066';
const RLI = '\u2067';
const PDI = '\u2069';

const packs = {};
let lang = FALLBACK;

/** Fetch all three packs (a few KB each) so switching language is instant. */
export async function loadLanguages(base = 'i18n/') {
  await Promise.all(
    LANGS.map(async (code) => {
      const res = await fetch(`${base}${code}.json`);
      if (!res.ok) throw new Error(`${code}.json: ${res.status}`);
      packs[code] = await res.json();
    }),
  );
}

/** For tests and tools: use already-parsed packs instead of fetching. */
export function usePacks(all) {
  Object.assign(packs, all);
}

/** The saved choice, else the first of the player's system languages we speak, else English. */
export function pickLanguage(saved, preferred = typeof navigator !== 'undefined' ? navigator.languages || [navigator.language] : []) {
  if (LANGS.includes(saved)) return saved;
  for (const tag of preferred) {
    const base = String(tag || '').toLowerCase().split('-')[0];
    if (LANGS.includes(base)) return base;
  }
  return FALLBACK;
}

export function setLanguage(code) {
  lang = packs[code] ? code : FALLBACK;
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dirOf(lang);
    document.title = t('game.title');
  }
  return lang;
}

export const language = () => lang;
export const dirOf = (code) => packs[code]?.meta?.dir || 'ltr';
export const isRTL = () => dirOf(lang) === 'rtl';
/** A language's own name, written in that language ("Français", "العربية"). */
export const autonym = (code) => packs[code]?.meta?.name || code;

const lookup = (pack, key) => key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), pack);

export function has(key) {
  return lookup(packs[lang], key) !== undefined || lookup(packs[FALLBACK], key) !== undefined;
}

/** Translate a key. {name} placeholders are filled from params; [[…]] becomes isolated notation. */
export function t(key, params = {}) {
  let v = lookup(packs[lang], key);
  if (v === undefined) v = lookup(packs[FALLBACK], key);
  if (v === undefined) return key;
  if (typeof v !== 'string') return v;
  return format(v, params);
}

export function format(template, params = {}) {
  const filled = template.replace(/\{(\w+)\}/g, (m, name) => (name in params ? String(params[name]) : m));
  return filled.replace(/\[\[(.+?)\]\]/g, (_, inner) => expr(inner));
}

/** One notation token in the current language: AND → ET in French; digits and + − × ÷ stay. */
export function nt(token) {
  return packs[lang]?.notation?.[token] ?? packs[FALLBACK]?.notation?.[token] ?? token;
}

/** A whole expression, gate words translated, isolated so it always reads left to right. */
export function expr(text) {
  const out = String(text).replace(/\b(AND|OR|NOT|ON|OFF)\b/g, (w) => nt(w));
  // Once gate words are Arabic, the expression reads right to left (RLI); math stays left to right (LRI).
  return (/[\u0600-\u06FF]/.test(out) ? RLI : LRI) + out + PDI;
}

export const levelName = (id) => t(`levels.${id}.name`);
export const list = (items) => items.join(t('common.listSep'));

/**
 * Split text into the pieces the chalk writes one at a time: letters in English and French,
 * whole words in Arabic (splitting Arabic letters into separate elements breaks their joining).
 */
export function chalkUnits(text) {
  if (isRTL()) return String(text).match(/\s+|\S+/g) || [];
  return Array.from(String(text));
}

/**
 * Shrink an element's font, 1px at a time, until it fits: a width for one-line labels,
 * or a height for text that wraps. Translations run longer than English; this keeps them inside
 * their paper. Sizes are layout pixels, unaffected by the stage's scale.
 */
export function fitText(el, { width, height, min = 11 } = {}) {
  if (!el) return;
  el.style.fontSize = '';
  let size = parseFloat(getComputedStyle(el).fontSize);
  // The text's own width: a block shrink-wraps for a moment (max-content); an inline label already does.
  const natural = () => {
    const before = el.style.width;
    el.style.width = 'max-content';
    const w = el.offsetWidth;
    el.style.width = before;
    return w;
  };
  const over = () => (width != null && natural() > width) || (height != null && el.scrollHeight > height);
  while (over() && size > min) {
    size -= 1;
    el.style.fontSize = `${size}px`;
  }
}
