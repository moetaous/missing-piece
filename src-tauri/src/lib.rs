//! Missing Piece desktop shell.
//!
//! The whole game is the static page in `../src`. Rust only opens the window and
//! hosts two plugins the mailbox needs:
//! - updater: `window.__TAURI__.updater.check()` finds a signed release on GitHub;
//! - process: `window.__TAURI__.process.relaunch()` restarts into the new version.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_process::init())
        .setup(|app| {
            #[cfg(desktop)]
            app.handle()
                .plugin(tauri_plugin_updater::Builder::new().build())?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Missing Piece could not start");
}
