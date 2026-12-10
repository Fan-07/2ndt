//! The tracker's data: the syllabus types, the default syllabus, and saving/loading progress.json.

use serde::{Deserialize, Serialize};
use std::fs;
use std::io;
use std::path::Path;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Chapter {
    pub id: String,
    pub name: String,
    pub done: bool,
    pub note: String,
    pub status: u8,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Unit {
    pub id: String,
    pub name: String,
    pub chapters: Vec<Chapter>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Subject {
    pub id: String,
    pub name: String,
    pub units: Vec<Unit>,
}

/// The syllabus a fresh install starts with, and what Reset brings back.
/// Ids are fixed (like "phy-u2-c3") so the defaults are the same every time.
pub fn default_syllabus() -> Vec<Subject> {
    let syllabus: [(&str, &str, &[(&str, &[&str])]); 3] = [
        ("phy", "Physics", &[
            ("Mechanics", &["Physical Quantity", "Vectors and Scalars", "Kinematics", "Dynamics", "Work Energy Power"]),
            ("Heat and Optics", &["Heat and Temperature", "Thermal Expansion", "Reflection at a curved mirror", "Refraction at plane surfaces", "Reflection Through Prisms", "Lenses", "Quantity of Heat"]),
            ("Electrostatics", &["Electric Field", "Electric Charge", "Electric Potential", "DC Circuit", "Capacitors and Capacitance"]),
        ]),
        ("chem", "Chemistry", &[
            ("Physical Chem", &["Foundation and Fundamentals", "Periodic Table", "Atomic Structure", "State of Matter", "Oxidation and Reduction"]),
            ("Inorganic Chem", &["Metallurgy", "Alkali and Alkaline Earth Metals", "Non Metals"]),
            ("Organic Chem", &["Basic Concepts", "Nomenclature", "Hydrocarbons"]),
        ]),
        ("math", "Mathematics", &[
            ("Algebra and Vector", &["Complex Number", "Vectors", "Quadratic Equations", "Sequence and Series", "Logic, Set, and Real Numbers", "Functions"]),
            ("Trigonometry and Coordinate Geometry", &["Trigonometry", "Analytic Geometry", "Pair of Straight Lines", "Coordinates in Space"]),
            ("Calculus", &["Limit and Continuity", "Derivatives", "Application of Derivatives"]),
        ]),
    ];

    syllabus
        .iter()
        .map(|(subject_id, subject_name, units)| Subject {
            id: subject_id.to_string(),
            name: subject_name.to_string(),
            units: units
                .iter()
                .enumerate()
                .map(|(unit_index, (unit_name, chapter_names))| {
                    let unit_id = format!("{subject_id}-u{}", unit_index + 1);
                    Unit {
                        chapters: chapter_names
                            .iter()
                            .enumerate()
                            .map(|(chapter_index, chapter_name)| Chapter {
                                id: format!("{unit_id}-c{}", chapter_index + 1),
                                name: chapter_name.to_string(),
                                done: false,
                                note: String::new(),
                                status: 0,
                            })
                            .collect(),
                        id: unit_id,
                        name: unit_name.to_string(),
                    }
                })
                .collect(),
        })
        .collect()
}

/// Reads saved progress. A missing or empty file gives the default syllabus.
/// A file that can't be understood is renamed to `progress.json.bad` (so it isn't
/// overwritten by the next save) and the defaults are used instead.
/// A file that exists but can't be read (locked, no permission) is an error: returning
/// the defaults then would let the next save wipe out real progress.
pub fn load(path: &Path) -> Result<Vec<Subject>, String> {
    let text = match fs::read_to_string(path) {
        Ok(text) => text,
        Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(default_syllabus()),
        Err(error) => return Err(format!("Could not read {}: {error}", path.display())),
    };
    match serde_json::from_str::<Vec<Subject>>(&text) {
        Ok(subjects) if !subjects.is_empty() => Ok(subjects),
        Ok(_) => Ok(default_syllabus()),
        Err(_) => {
            let _ = fs::rename(path, path.with_extension("json.bad"));
            Ok(default_syllabus())
        }
    }
}

/// Saves progress. It writes a temporary file first and then swaps it in,
/// so a crash halfway through never leaves a half-written progress file.
pub fn save(path: &Path, subjects: &[Subject]) -> io::Result<()> {
    if let Some(folder) = path.parent() {
        fs::create_dir_all(folder)?;
    }
    let temp_path = path.with_extension("json.tmp");
    let json = serde_json::to_string_pretty(subjects).map_err(io::Error::other)?;
    fs::write(&temp_path, json)?;
    fs::rename(&temp_path, path)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;
    use std::path::PathBuf;

    /// A fresh, empty folder for one test.
    fn temp_folder(test_name: &str) -> PathBuf {
        let folder = std::env::temp_dir().join(format!("2ndt-test-{}-{}", test_name, std::process::id()));
        let _ = fs::remove_dir_all(&folder);
        fs::create_dir_all(&folder).unwrap();
        folder
    }

    fn chapter_count(subjects: &[Subject]) -> usize {
        subjects.iter().flat_map(|s| &s.units).map(|u| u.chapters.len()).sum()
    }

    #[test]
    fn defaults_have_three_subjects_and_41_chapters() {
        let subjects = default_syllabus();
        let ids: Vec<&str> = subjects.iter().map(|s| s.id.as_str()).collect();
        assert_eq!(ids, ["phy", "chem", "math"]);
        assert_eq!(chapter_count(&subjects), 41);
        assert!(subjects.iter().flat_map(|s| &s.units).flat_map(|u| &u.chapters).all(|c| !c.done && c.note.is_empty() && c.status == 0));
    }

    #[test]
    fn ids_are_unique() {
        let subjects = default_syllabus();
        let mut seen = HashSet::new();
        for subject in &subjects {
            assert!(seen.insert(subject.id.clone()));
            for unit in &subject.units {
                assert!(seen.insert(unit.id.clone()), "duplicate id {}", unit.id);
                for chapter in &unit.chapters {
                    assert!(seen.insert(chapter.id.clone()), "duplicate id {}", chapter.id);
                }
            }
        }
    }

    #[test]
    fn missing_file_gives_defaults() {
        let file = temp_folder("missing").join("progress.json");
        assert_eq!(load(&file).unwrap(), default_syllabus());
    }

    #[test]
    fn save_then_load_round_trips() {
        let file = temp_folder("roundtrip").join("nested").join("progress.json");
        let mut subjects = default_syllabus();
        let chapter = &mut subjects[1].units[0].chapters[2];
        chapter.done = true;
        chapter.status = 2;
        chapter.note = "<b>tricky</b> & \"quoted\"".into();

        save(&file, &subjects).unwrap();
        assert_eq!(load(&file).unwrap(), subjects);
        assert!(!file.with_extension("json.tmp").exists(), "temp file left behind");
    }

    #[test]
    fn corrupt_file_gives_defaults_and_is_kept_as_bad() {
        let folder = temp_folder("corrupt");
        let file = folder.join("progress.json");
        fs::write(&file, "{ not json").unwrap();

        assert_eq!(load(&file).unwrap(), default_syllabus());
        assert_eq!(fs::read_to_string(folder.join("progress.json.bad")).unwrap(), "{ not json");
        assert!(!file.exists());
    }

    #[test]
    fn unreadable_file_is_an_error_not_defaults() {
        // A folder where the file should be can't be read (like a file locked by antivirus).
        // Loading must fail, so the page never saves defaults over real progress.
        let file = temp_folder("unreadable").join("progress.json");
        fs::create_dir_all(&file).unwrap();
        assert!(load(&file).is_err());
        assert!(file.is_dir(), "the unreadable path must be left alone");
    }

    #[test]
    fn empty_list_gives_defaults() {
        let file = temp_folder("empty").join("progress.json");
        fs::write(&file, "[]").unwrap();
        assert_eq!(load(&file).unwrap(), default_syllabus());
    }
}
