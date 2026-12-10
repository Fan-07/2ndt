// Stops an extra console window from opening next to the app on Windows (release builds only).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    twondt_lib::run();
}
