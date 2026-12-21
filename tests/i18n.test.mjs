// Language files: same keys everywhere, same placeholders, Western digits only, notation intact.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LANGS, usePacks, setLanguage, t, format, nt, pickLanguage, chalkUnits } from '../src/engine/i18n.js';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const packs = Object.fromEntries(LANGS.map((code) => [code, read(`../src/i18n/${code}.json`)]));
const levels = read('../src/levels.json').levels;
usePacks(packs);

/** Every leaf as [path, value]; arrays keep their shape so credits must line up too. */
function leaves(obj, path = []) {
  if (typeof obj === 'string') return [[path.join('.'), obj]];
  if (Array.isArray(obj) || (obj && typeof obj === 'object')) {
    return Object.entries(obj).flatMap(([k, v]) => leaves(v, [...path, k]));
  }
  return [[path.join('.'), obj]];
}
const placeholders = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test('every language has exactly the keys English has', () => {
  const en = new Set(leaves(packs.en).map(([k]) => k));
  for (const code of LANGS) {
    const keys = new Set(leaves(packs[code]).map(([k]) => k));
    assert.deepEqual([...keys].filter((k) => !en.has(k)), [], `${code} has extra keys`);
    assert.deepEqual([...en].filter((k) => !keys.has(k)), [], `${code} is missing keys`);
  }
});

test('placeholders and notation brackets match English', () => {
  const en = Object.fromEntries(leaves(packs.en));
  for (const code of LANGS) {
    for (const [key, value] of leaves(packs[code])) {
      if (typeof value !== 'string') continue;
      assert.deepEqual(placeholders(value), placeholders(en[key]), `${code}:${key} placeholders`);
      const open = (value.match(/\[\[/g) || []).length;
      assert.equal(open, (value.match(/\]\]/g) || []).length, `${code}:${key} has unbalanced [[ ]]`);
    }
  }
});

test('Western digits only: no Arabic-Indic or Persian digits anywhere', () => {
  for (const code of LANGS) {
    for (const [key, value] of leaves(packs[code])) {
      if (typeof value === 'string') assert.doesNotMatch(value, /[\u0660-\u0669\u06F0-\u06F9]/, `${code}:${key}`);
    }
  }
});

test('strings are safe to place in HTML and attributes', () => {
  for (const code of LANGS) {
    for (const [key, value] of leaves(packs[code])) {
      if (typeof value === 'string') assert.doesNotMatch(value, /[<>&"]/, `${code}:${key}`);
    }
  }
});

test('direction, names and notation per language', () => {
  assert.equal(packs.ar.meta.dir, 'rtl');
  assert.equal(packs.en.meta.dir, 'ltr');
  assert.equal(packs.fr.meta.dir, 'ltr');
  for (const code of LANGS) {
    assert.ok(packs[code].meta.name, `${code} needs its own name for the picker`);
    assert.deepEqual(Object.keys(packs[code].notation).sort(), ['AND', 'NOT', 'OFF', 'ON', 'OR']);
  }
});

test('every stage has its discover text, hint tip and gate words in every language', () => {
  for (const code of LANGS) {
    for (const l of levels.filter((x) => x.world === 'discover')) {
      for (const k of ['title', 'prompt', 'key']) assert.ok(packs[code].discover[l.kind]?.[k], `${code} discover.${l.kind}.${k}`);
    }
    for (const stage of new Set(levels.map((x) => x.stage))) assert.ok(packs[code].hints.tip[stage], `${code} hints.tip.${stage}`);
    for (const g of ['AND', 'OR', 'NOT']) assert.ok(packs[code].gateWord[g], `${code} gateWord.${g}`);
  }
});

test('every level has a name in every language; text no longer lives in levels.json', () => {
  for (const l of levels) {
    assert.equal(l.name, undefined, `${l.id} name belongs in the language files`);
    assert.equal(l.reveal, undefined, `${l.id} reveal belongs in the language files`);
    for (const code of LANGS) assert.ok(packs[code].levels[l.id]?.name, `${code} lacks ${l.id}`);
  }
});

test('notation is isolated left-to-right and uses the language’s gate words', () => {
  setLanguage('fr');
  assert.equal(format('[[A AND B]] vaut [[ON]]'), '\u2066A ET B\u2069 vaut \u2066ON\u2069');
  assert.equal(nt('NOT'), 'NON');
  setLanguage('ar');
  const got = t('feedback.makes', { got: '[[−1]]', want: '[[7]]' });
  assert.ok(got.includes('\u2066−1\u2069'), 'a negative result stays in one left-to-right piece');
  assert.equal(t('map.count', { n: 3, total: 34 }), 'أُصلح 3 من 34');
  setLanguage('en');
  assert.equal(t('levels.X2.reveal', { 0: '×', 1: '+' }), '\u20662 × 3 + 1 = 7\u2069  (\u2066×\u2069 goes first!)');
});

test('the saved choice wins, then the system languages, then English', () => {
  assert.equal(pickLanguage('ar', ['fr-FR']), 'ar');
  assert.equal(pickLanguage(undefined, ['de-DE', 'fr-CA', 'en']), 'fr');
  assert.equal(pickLanguage(undefined, ['ar-EG']), 'ar');
  assert.equal(pickLanguage(undefined, ['de-DE']), 'en');
  assert.equal(pickLanguage('xx', []), 'en');
});

test('Arabic chalk is written word by word so letters keep their joins', () => {
  setLanguage('ar');
  assert.deepEqual(chalkUnits('المنطق رياضيات'), ['المنطق', ' ', 'رياضيات']);
  setLanguage('fr');
  assert.deepEqual(chalkUnits('ça'), ['ç', 'a']);
  setLanguage('en');
});

test('no hard-coded words left in scenes and UI', () => {
  const dirs = ['../src/scenes/', '../src/engine/'];
  for (const dir of dirs) {
    for (const f of readdirSync(new URL(dir, import.meta.url)).filter((x) => x.endsWith('.js'))) {
      const src = readFileSync(new URL(dir + f, import.meta.url), 'utf8');
      assert.doesNotMatch(src, /aria-label="[A-Za-z]/, `${f}: aria-label text belongs in the language files`);
      assert.doesNotMatch(src, /textContent = ['`][A-Za-z]/, `${f}: textContent text belongs in the language files`);
    }
  }
});
