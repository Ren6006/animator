//// The library of saved drawings. A drawing is a name and the source of its draw
//// function. The whole library lives under one localStorage key, and each
//// drawing's source is stored as text, so whatever the user typed is in there.

import gleam/dynamic/decode
import gleam/json
import gleam/list
import gleam/result

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

// ── The saved library ─────────────────────────────────────────────────────────

/// One named drawing: the label in the menu and the source in the editor.
pub type Drawing {
  Drawing(name: String, source: String)
}

/// Every saved drawing, plus the name of the one that should be open.
pub type Library {
  Library(open: String, drawings: List(Drawing))
}

/// One localStorage entry holds the whole library.
const library_key = "animator.library"

/// The library last saved in this browser, or Error if there is nothing usable
/// (missing, blocked, or not a library we wrote).
pub fn load_library() -> Result(Library, Nil) {
  use raw <- result.try(storage_get(library_key))
  case json.parse(raw, library_decoder()) {
    Ok(library) -> usable(library)
    Error(_) -> Error(Nil)
  }
}

/// Replace the saved library. Sources are written as text, so a drawing's code
/// is present in localStorage character for character aside from JSON escaping.
pub fn save_library(library: Library) -> Nil {
  let payload =
    json.object([
      #("open", json.string(library.open)),
      #("drawings", json.array(from: library.drawings, of: encode_drawing)),
    ])
  storage_set(library_key, json.to_string(payload))
}

fn usable(library: Library) -> Result(Library, Nil) {
  case library.drawings {
    [] -> Error(Nil)
    [first, ..] -> {
      let open = case
        list.find(library.drawings, fn(d) { d.name == library.open })
      {
        Ok(drawing) -> drawing.name
        Error(Nil) -> first.name
      }
      Ok(Library(open:, drawings: library.drawings))
    }
  }
}

fn encode_drawing(drawing: Drawing) -> json.Json {
  json.object([
    #("name", json.string(drawing.name)),
    #("source", json.string(drawing.source)),
  ])
}

fn drawing_decoder() -> decode.Decoder(Drawing) {
  use name <- decode.field("name", decode.string)
  use source <- decode.field("source", decode.string)
  decode.success(Drawing(name:, source:))
}

fn library_decoder() -> decode.Decoder(Library) {
  use open <- decode.field("open", decode.string)
  use drawings <- decode.field("drawings", decode.list(of: drawing_decoder()))
  decode.success(Library(open:, drawings:))
}
