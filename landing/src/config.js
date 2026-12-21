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

// File names are the ones tauri-action uploads (GitHub turns the space in "Missing Piece" into a dot).
export const LINKS = {
  releases: base,
  mac: `${base}/download/v${VERSION}/Missing.Piece_${VERSION}_universal.dmg`,
  windows: `${base}/download/v${VERSION}/Missing.Piece_${VERSION}_x64-setup.exe`,
};

export const PLATFORMS = [
  {
    id: 'mac',
    name: 'macOS',
    file: 'Disk image (.dmg)',
    href: LINKS.mac,
    chip: 'Universal: Apple silicon + Intel',
    needs: [
      ['System', 'macOS 11 Big Sur or later'],
      ['Chip', 'Apple silicon (M1 and newer) or Intel'],
      ['Install', 'Open the .dmg, drag Missing Piece to Applications'],
    ],
  },
  {
    id: 'windows',
    name: 'Windows',
    file: 'Installer (.exe)',
    href: LINKS.windows,
    chip: '64-bit · no admin rights needed',
    needs: [
      ['System', 'Windows 10 or 11, 64-bit'],
      ['Runtime', 'Microsoft Edge WebView2 (built into Windows 11; the installer adds it if missing)'],
      ['Install', 'Run the setup; it installs just for you'],
    ],
  },
];
