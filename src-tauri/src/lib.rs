/// Opens the app window and serves the tracker page from `src/`.
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("2ndt failed to start");
}
