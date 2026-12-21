// Progress + settings in localStorage. A few bytes.
const KEY = 'missing-piece/save/v1';

const prefersCalm = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

const fresh = () => ({
  solved: {},
  name: '',
  settings: { sound: true, music: true, reduceMotion: prefersCalm() },
});

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw) return fresh();
    const base = fresh();
    return { solved: { ...raw.solved }, settings: { ...base.settings, ...raw.settings }, name: typeof raw.name === 'string' ? raw.name : '', askedName: raw.askedName === true };
  } catch {
    return fresh();
  }
}

let data = read();

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* private mode or full disk: the game still plays */
  }
}

export const save = {
  isSolved: (id) => Boolean(data.solved[id]),
  markSolved(id) {
    if (data.solved[id]) return;
    data.solved[id] = Date.now();
    write();
  },
  get settings() {
    return data.settings;
  },
  setSetting(key, value) {
    data.settings[key] = value;
    write();
  },
  /** The player's name (asked once, after Bit wakes up). Empty if they skipped. */
  get name() {
    return data.name || '';
  },
  get askedName() {
    return data.name !== undefined && data.askedName === true;
  },
  setName(name) {
    data.name = String(name || '').trim().slice(0, 18);
    data.askedName = true;
    write();
  },
  resetProgress() {
    data.solved = {};
    write();
  },
};
