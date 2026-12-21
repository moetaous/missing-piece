// The mailbox: quiet update checks through the Tauri updater plugin.
// Offline, no update, or running in a plain browser: nothing happens, no error popups.
// In a browser, add ?mail=1 to the URL to simulate a letter and test the whole flow.

let pending = null;
let announced = false;
const listeners = new Set();

const tauri = () => (typeof window !== 'undefined' ? window.__TAURI__ : undefined);

export function onMail(fn) {
  listeners.add(fn);
  if (pending) fn(pending, false);
  return () => listeners.delete(fn);
}

export const hasMail = () => Boolean(pending);
export const mail = () => pending;

export async function checkMail() {
  const T = tauri();
  try {
    if (T?.updater?.check) {
      const update = await T.updater.check();
      pending = update ? { version: update.version, body: update.body ?? '', update } : null;
    } else if (new URLSearchParams(location.search).has('mail')) {
      pending = {
        version: '0.2.0',
        body: '', // the letter shows the translated sample text (mail.sampleBody)
        simulated: true,
      };
    }
  } catch {
    pending = null; // offline = stay quiet
  }
  if (!pending) return;
  const fresh = !announced;
  announced = true;
  listeners.forEach((fn) => fn(pending, fresh));
}

/** Download + install, reporting progress 0..1 (or null when the size is unknown), then relaunch. */
export async function installMail(onProgress) {
  if (!pending) return;
  if (pending.simulated) {
    for (let i = 0; i <= 24; i++) {
      onProgress(i / 24);
      await new Promise((r) => setTimeout(r, 70));
    }
    location.href = location.pathname;
    return;
  }
  let total = 0;
  let got = 0;
  await pending.update.downloadAndInstall((e) => {
    if (e.event === 'Started') total = e.data.contentLength ?? 0;
    if (e.event === 'Progress') {
      got += e.data.chunkLength;
      onProgress(total ? got / total : null);
    }
    if (e.event === 'Finished') onProgress(1);
  });
  await tauri().process.relaunch();
}
