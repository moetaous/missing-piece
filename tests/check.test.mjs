import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { check, solutions, tokenize, parse, evaluate } from '../src/engine/check.js';

const { levels } = JSON.parse(readFileSync(new URL('../src/levels.json', import.meta.url), 'utf8'));
const L = (id) => levels.find((l) => l.id === id);
const run = (src, world, env) => evaluate(parse(tokenize(src), world), world, env);

const STAGES = ['plus', 'minus', 'times', 'divide', 'order', 'and', 'or', 'not'];

test('every stage goes discover → easy → medium → hard, then the final lamp', () => {
  for (const stage of STAGES) {
    const tiers = levels.filter((l) => l.stage === stage).map((l) => l.tier);
    assert.deepEqual(tiers, ['discover', 'easy', 'medium', 'hard'], `${stage} has the four steps in order`);
  }
  assert.deepEqual(levels.filter((l) => l.stage === 'lamp').map((l) => l.tier), ['medium', 'hard']);
  assert.equal(levels.at(-1).id, 'F2', 'the Great Lamp comes last');
  assert.equal(new Set(levels.map((l) => l.id)).size, levels.length, 'ids are unique');
});

test('discover levels have a kind; the rest have something to solve', () => {
  for (const l of levels) {
    if (l.world === 'discover') assert.ok(['plus', 'minus', 'times', 'divide', 'order', 'and', 'or', 'not'].includes(l.kind), l.id);
    else assert.ok(l.parts || l.expr, l.id);
  }
});

test('math precedence: × ÷ before + −', () => {
  assert.equal(run('2 + 3 × 4', 'math'), 14);
  assert.equal(run('12 ÷ 3 − 1', 'math'), 3);
  assert.equal(run('(2 + 3) × 4', 'math'), 20);
  assert.equal(run('9 - 4 * 2', 'math'), 1, 'ascii aliases work');
});

test('logic precedence: NOT before AND before OR', () => {
  assert.equal(run('ON OR OFF AND OFF', 'logic'), true);
  assert.equal(run('NOT ON AND OFF', 'logic'), false);
  assert.equal(run('NOT OFF AND ON', 'logic'), true);
  assert.equal(run('(A OR B) AND NOT C', 'logic', { A: true, B: false, C: false }), true);
});

test('every puzzle level has an answer, and no switch level starts solved', () => {
  for (const level of levels.filter((l) => l.world !== 'discover')) {
    assert.ok(solutions(level).length > 0, `${level.id} has a solution`);
    if (level.switches) assert.equal(check(level, [], level.switches).ok, false, `${level.id} starts unsolved`);
  }
});

test('equations with their own = sign compare both sides', () => {
  const r = check(L('P3'), ['2']);
  assert.equal(r.ok, false);
  assert.equal(r.value, 7, 'left side');
  assert.equal(r.want, 9, 'right side');
  assert.equal(check(L('P3'), ['4']).ok, true);
  assert.equal(check(L('P1'), ['4']).want, 4, 'a gap on the right is what the child says comes out');
  assert.equal(check(L('P1'), ['4']).value, 3);
});

test('math answers', () => {
  assert.deepEqual(solutions(L('P1')), [['3']]);
  assert.deepEqual(solutions(L('P2')), [['4']]);
  assert.deepEqual(solutions(L('P3')), [['4']]);
  assert.deepEqual(solutions(L('S1')), [['3']]);
  assert.deepEqual(solutions(L('S2')), [['−']]);
  assert.deepEqual(solutions(L('S3')), [['3']]);
  assert.deepEqual(solutions(L('T1')), [['6']]);
  assert.deepEqual(solutions(L('T2')), [['×']]);
  assert.equal(solutions(L('T3')).length, 4, 'T3 has 2×6, 3×4, 4×3, 6×2');
  assert.deepEqual(solutions(L('D1')), [['3']]);
  assert.deepEqual(solutions(L('D2')), [['÷']]);
  assert.deepEqual(solutions(L('D3')), [['3']]);
  assert.deepEqual(solutions(L('X1')), [['7']]);
  assert.deepEqual(solutions(L('X2')), [['×', '+']]);
  assert.deepEqual(solutions(L('X3')), [['4']]);
  assert.equal(check(L('S2'), ['+']).value, 13, 'the result note can show what the machine made');
});

test('logic answers', () => {
  assert.deepEqual(solutions(L('A1')), [{ A: true, B: true }]);
  assert.equal(solutions(L('A2')).length, 3, 'any OFF keeps AND dark');
  assert.deepEqual(solutions(L('A3')), [{ A: true, B: true, C: true }]);
  assert.equal(solutions(L('O1')).length, 3, 'one ON is enough');
  assert.deepEqual(solutions(L('O2')), [['OR']]);
  assert.deepEqual(solutions(L('O3')), [{ A: false, B: false }]);
  assert.deepEqual(solutions(L('N1')), [{ A: false }]);
  assert.deepEqual(solutions(L('N2')), [['NOT']]);
  assert.equal(check(L('N2'), ['AND']).fits, false, 'AND cannot start an expression');
  assert.deepEqual(solutions(L('N3')), [{ A: true, B: false }]);
  assert.deepEqual(solutions(L('F1')), [['NOT', 'AND'], ['NOT', 'OR']]);
  assert.equal(solutions(L('F2')).length, 3);
});

test('dividing by zero does not crash', () => {
  const r = check({ world: 'math', parts: ['4', '?', '0'], target: '1' }, ['÷']);
  assert.equal(r.ok, false);
  assert.equal(r.fits, true);
});

test('the checker never uses eval or Function', () => {
  const src = readFileSync(new URL('../src/engine/check.js', import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n');
  assert.doesNotMatch(src, /\beval\s*\(/);
  assert.doesNotMatch(src, /\bFunction\s*\(/);
});
