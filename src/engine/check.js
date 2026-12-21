// The checker: fill the gaps, parse with normal precedence, evaluate.
// It never compares against a stored answer, so every answer that works counts.
// No eval() and no Function(): a tiny precedence-climbing parser (Tauri CSP friendly).
//
//   math:  × ÷  bind tighter than  + −
//   logic: NOT  binds tighter than  AND, which binds tighter than OR

const ALIAS = { '-': '−', '*': '×', '/': '÷', TRUE: 'ON', FALSE: 'OFF' };

const GRAMMAR = {
  math: {
    binary: {
      '+': [1, (a, b) => a + b],
      '−': [1, (a, b) => a - b],
      '×': [2, (a, b) => a * b],
      '÷': [2, (a, b) => a / b],
    },
    unary: {},
    atom: (t) => (/^\d+(\.\d+)?$/.test(t) ? { k: 'num', v: Number(t) } : null),
  },
  logic: {
    binary: {
      OR: [1, (a, b) => a || b],
      AND: [2, (a, b) => a && b],
    },
    unary: { NOT: (a) => !a },
    atom: (t) => {
      if (t === 'ON' || t === 'OFF') return { k: 'num', v: t === 'ON' };
      if (/^[A-Z]$/.test(t)) return { k: 'var', name: t };
      return null;
    },
  },
};

export function normalize(tok) {
  const t = String(tok).trim();
  if (/^[a-z]+$/i.test(t)) return ALIAS[t.toUpperCase()] ?? t.toUpperCase();
  return ALIAS[t] ?? t;
}

export function tokenize(src) {
  const s = String(src);
  const re = /\s*(\d+(?:\.\d+)?|[A-Za-z]+|[()+\-−×÷*/?=])/y;
  const out = [];
  while (re.lastIndex < s.length) {
    const at = re.lastIndex;
    const m = re.exec(s);
    if (!m) {
      if (/^\s*$/.test(s.slice(at))) break;
      throw new SyntaxError(`Unexpected character at ${at}`);
    }
    out.push(normalize(m[1]));
  }
  return out;
}

export function parse(tokens, world) {
  const g = GRAMMAR[world];
  if (!g) throw new Error(`Unknown world: ${world}`);
  const toks = tokens.map(normalize);
  let i = 0;

  const expr = (minPrec) => {
    let left = unary();
    for (;;) {
      const op = toks[i];
      const def = g.binary[op];
      if (!def || def[0] < minPrec) return left;
      i++;
      left = { k: 'bin', op, a: left, b: expr(def[0] + 1) };
    }
  };
  const unary = () => {
    const t = toks[i++];
    if (t === undefined) throw new SyntaxError('Expression ends too early');
    if (g.unary[t]) return { k: 'un', op: t, a: unary() };
    if (t === '(') {
      const e = expr(1);
      if (toks[i++] !== ')') throw new SyntaxError('Missing )');
      return e;
    }
    const atom = g.atom(t);
    if (atom) return atom;
    throw new SyntaxError(`Unexpected ${t}`);
  };

  const ast = expr(1);
  if (i !== toks.length) throw new SyntaxError(`Unexpected ${toks[i]}`);
  return ast;
}

export function evaluate(ast, world, env = {}) {
  const g = GRAMMAR[world];
  switch (ast.k) {
    case 'num':
      return ast.v;
    case 'var':
      if (!(ast.name in env)) throw new ReferenceError(`No switch named ${ast.name}`);
      return Boolean(env[ast.name]);
    case 'un':
      return g.unary[ast.op](evaluate(ast.a, world, env));
    case 'bin':
      return g.binary[ast.op][1](evaluate(ast.a, world, env), evaluate(ast.b, world, env));
    default:
      throw new Error('Bad expression node');
  }
}

/** The level's tokens, with "?" marking each gap. */
export function levelParts(level) {
  return level.parts ? level.parts.map(normalize) : tokenize(level.expr);
}

export function gapCount(level) {
  return levelParts(level).filter((t) => t === '?').length;
}

export function targetOf(level) {
  if (level.world === 'math') return Number(level.target);
  return level.target === true || level.target === 'lit' || level.target === 'ON';
}

/** Where the gaps sit: 'left' of the = sign, 'right' of it, or 'both'. */
export function gapSide(level) {
  const toks = levelParts(level);
  const eq = toks.indexOf('=');
  if (eq < 0) return 'left';
  const left = toks.slice(0, eq).includes('?');
  const right = toks.slice(eq + 1).includes('?');
  return left && right ? 'both' : right ? 'right' : 'left';
}

/**
 * Try a set of pieces (and switch settings) on a level.
 * Returns { ok, complete, fits, value, want }:
 *   complete: every gap has a piece
 *   fits:     the filled expression parses (e.g. AND can't start an expression)
 *   value:    what the machine computed (the left side, when the level has an = sign)
 *   want:     what it had to make (the target, or the right side's value)
 * A math level either has a target ("3 ? 4" makes 12) or its own = sign ("5 + ? = 3 + 6").
 */
export function check(level, fills = [], switches = level.switches ?? {}) {
  const { world } = level;
  let k = 0;
  const toks = levelParts(level).map((t) => (t === '?' ? fills[k++] : t));
  if (toks.some((t) => t === undefined || t === null)) return { ok: false, complete: false };
  const eq = toks.indexOf('=');
  let value;
  let want;
  try {
    if (eq >= 0) {
      value = evaluate(parse(toks.slice(0, eq), world), world, switches);
      want = evaluate(parse(toks.slice(eq + 1), world), world, switches);
    } else {
      value = evaluate(parse(toks, world), world, switches);
      want = targetOf(level);
    }
  } catch (err) {
    return { ok: false, complete: true, fits: false, error: err.message };
  }
  const ok =
    world === 'math' ? Number.isFinite(value) && Number.isFinite(want) && Math.abs(value - want) < 1e-9 : value === want;
  return { ok, complete: true, fits: true, value, want, tokens: toks.map(normalize) };
}

/** Every answer that works: gap fillings for drawer levels, switch settings for switch levels. */
export function solutions(level) {
  const out = [];
  if (level.switches) {
    const names = Object.keys(level.switches);
    for (let m = 0; m < 1 << names.length; m++) {
      const sw = Object.fromEntries(names.map((n, j) => [n, Boolean(m & (1 << j))]));
      if (check(level, [], sw).ok) out.push(sw);
    }
    return out;
  }
  const n = gapCount(level);
  const drawer = (level.drawer ?? []).map(normalize);
  const walk = (acc) => {
    if (acc.length === n) {
      if (check(level, acc).ok) out.push(acc);
      return;
    }
    for (const t of drawer) walk([...acc, t]);
  };
  walk([]);
  return out;
}

export function formatValue(v, world) {
  if (world === 'logic') return v ? 'ON' : 'OFF';
  if (!Number.isFinite(v)) return '?!';
  const r = Math.round(v * 100) / 100;
  return String(r).replace('-', '−');
}
