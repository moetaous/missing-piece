// Everything about releases lives here. Edit this file only; the page follows.
//
// 1. `repo` is the same GitHub "owner/name" you put in the game's updater endpoint
//    (src-tauri/tauri.conf.json → plugins.updater.endpoints).
// 2. Set `published: true` once the release for the current version is published on GitHub.
//    Until then the download buttons say "Coming soon" instead of linking to files that don't exist.
// 3. Set `macNotarized` / `windowsSigned` to true once those builds are signed, and the
//    "first launch" help for that system disappears.
//
// The version comes from the game's package.json at build time, so it never drifts.

export const RELEASE = {
  repo: 'moetaous/missing-piece',
  published: false,
  macNotarized: false,
  windowsSigned: false,
};

export const VERSION = __GAME_VERSION__;

const base = `https://github.com/${RELEASE.repo}/releases`;

// File names are the ones tauri-action uploads (GitHub turns the spaces in "The Missing Spell" into dots).
export const LINKS = {
  releases: base,
  mac: `${base}/download/v${VERSION}/The.Missing.Spell_${VERSION}_universal.dmg`,
  windows: `${base}/download/v${VERSION}/The.Missing.Spell_${VERSION}_x64-setup.exe`,
};

// Words for each platform (chip, file type, requirements) are in strings.js under download.mac_ / windows_.
export const PLATFORMS = [
  { id: 'mac', name: 'macOS', href: LINKS.mac, needs: [['system', 'system'], ['chip', 'cpu'], ['install', 'install']] },
  { id: 'windows', name: 'Windows', href: LINKS.windows, needs: [['system', 'system'], ['runtime', 'runtime'], ['install', 'install']] },
];
