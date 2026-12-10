mod progress;

use progress::Subject;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::Manager;

/// Where progress.json lives. The lock makes sure two saves never write at the same time.
struct ProgressFile(Mutex<PathBuf>);

/// Called by the page at startup: the saved progress, or the default syllabus.
/// Fails if the file exists but can't be read, so the page knows not to save over it.
#[tauri::command]
fn load_progress(file: tauri::State<ProgressFile>) -> Result<Vec<Subject>, String> {
    let path = file.0.lock().unwrap();
    progress::load(&path)
}

/// Called by the page after every change.
#[tauri::command]
fn save_progress(file: tauri::State<ProgressFile>, subjects: Vec<Subject>) -> Result<(), String> {
    let path = file.0.lock().unwrap();
    progress::save(&path, &subjects).map_err(|error| format!("Could not save progress: {error}"))
}

/// Called by the Reset button.
#[tauri::command]
fn default_progress() -> Vec<Subject> {
    progress::default_syllabus()
}

/// Opens the app window and serves the tracker page from `src/`.
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            // e.g. ~/.local/share/io.github.fan-07.2ndt on Linux, %APPDATA%\io.github.fan-07.2ndt on Windows
            let data_folder = app.path().app_data_dir()?;
            app.manage(ProgressFile(Mutex::new(data_folder.join("progress.json"))));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![load_progress, save_progress, default_progress])
        .run(tauri::generate_context!())
        .expect("2ndt failed to start");
}
