import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { check, solutions, tokenize, parse, evaluate } from '../src/engine/check.js';

const { levels } = JSON.parse(readFileSync(new URL('../src/levels.json', import.meta.url), 'utf8'));
const L = (id) => levels.find((l) => l.id === id);
const run = (src, world, env) => evaluate(parse(tokenize(src), world), world, env);

test('17 levels in order: M1–M8, bridge, L1–L8', () => {
  assert.equal(levels.length, 17);
  assert.deepEqual(
    levels.map((l) => l.id),
    ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'B', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'],
  );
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
  for (const level of levels.filter((l) => l.world !== 'bridge')) {
    assert.ok(solutions(level).length > 0, `${level.id} has a solution`);
    if (level.switches) assert.equal(check(level, [], level.switches).ok, false, `${level.id} starts unsolved`);
  }
});

test('world 1 answers', () => {
  assert.equal(check(L('M1'), ['+']).ok, true);
  assert.equal(check(L('M1'), ['−']).ok, false);
  assert.equal(check(L('M1'), ['−']).value, -1, 'the ticket can show what the machine got');
  assert.deepEqual(solutions(L('M2')), [['−']]);
  assert.deepEqual(solutions(L('M3')), [['×']]);
  assert.deepEqual(solutions(L('M4')), [['÷']]);
  assert.deepEqual(solutions(L('M5')).map((s) => s[0]).sort(), ['+', '×'].sort(), 'M5 accepts + and ×');
  assert.deepEqual(solutions(L('M6')), [['5']]);
  assert.deepEqual(solutions(L('M7')), [['×', '+']]);
  assert.equal(solutions(L('M8')).length, 4, 'M8 has 2×6, 3×4, 4×3, 6×2');
});

test('world 2 answers', () => {
  assert.deepEqual(solutions(L('L1')), [['AND']]);
  assert.deepEqual(solutions(L('L2')), [['AND']]);
  assert.deepEqual(solutions(L('L3')), [['OR']]);
  assert.deepEqual(solutions(L('L4')), [['NOT']]);
  assert.equal(check(L('L4'), ['AND']).fits, false, 'AND cannot start an expression');
  assert.deepEqual(solutions(L('L5')), [['NOT', 'AND'], ['NOT', 'OR']]);
  assert.deepEqual(solutions(L('L6')), [{ A: true, B: true }]);
  assert.deepEqual(solutions(L('L7')), [{ A: false, B: false }]);
  assert.equal(solutions(L('L8')).length, 3);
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
