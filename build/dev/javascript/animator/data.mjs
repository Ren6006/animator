//# sourceMappingURL=data.mjs.map
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class Drawing extends $CustomType {
  constructor(name, source) {
    super();
    this.name = name;
    this.source = source;
  }
}
export const Drawing$Drawing = (name, source) => new Drawing(name, source);
export const Drawing$isDrawing = (value) => value instanceof Drawing;
export const Drawing$Drawing$name = (value) => value.name;
export const Drawing$Drawing$0 = (value) => value.name;
export const Drawing$Drawing$source = (value) => value.source;
export const Drawing$Drawing$1 = (value) => value.source;

export class Library extends $CustomType {
  constructor(open, drawings) {
    super();
    this.open = open;
    this.drawings = drawings;
  }
}
export const Library$Library = (open, drawings) => new Library(open, drawings);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$open = (value) => value.open;
export const Library$Library$0 = (value) => value.open;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$1 = (value) => value.drawings;

/**
 * One localStorage entry holds the whole library.
 * 
 * @ignore
 */
const library_key = "animator.library";

function usable(library) {
  let $ = library.drawings;
  if ($ instanceof $Empty) {
    return new Error(undefined);
  } else {
    let first = $.head;
    let _block;
    let $1 = $list.find(
      library.drawings,
      (d) => { return d.name === library.open; },
    );
    if ($1 instanceof Ok) {
      let drawing = $1[0];
      _block = drawing.name;
    } else {
      _block = first.name;
    }
    let open = _block;
    return new Ok(new Library(open, library.drawings));
  }
}

function drawing_decoder() {
  return $decode.field(
    "name",
    $decode.string,
    (name) => {
      return $decode.field(
        "source",
        $decode.string,
        (source) => { return $decode.success(new Drawing(name, source)); },
      );
    },
  );
}

function library_decoder() {
  return $decode.field(
    "open",
    $decode.string,
    (open) => {
      return $decode.field(
        "drawings",
        $decode.list(drawing_decoder()),
        (drawings) => { return $decode.success(new Library(open, drawings)); },
      );
    },
  );
}

/**
 * The library last saved in this browser, or Error if there is nothing usable
 * (missing, blocked, or not a library we wrote).
 */
export function load_library() {
  return $result.try$(
    storage_get(library_key),
    (raw) => {
      let $ = $json.parse(raw, library_decoder());
      if ($ instanceof Ok) {
        let library = $[0];
        return usable(library);
      } else {
        return new Error(undefined);
      }
    },
  );
}

function encode_drawing(drawing) {
  return $json.object(
    listPrepend(
      ["name", $json.string(drawing.name)],
      listPrepend(["source", $json.string(drawing.source)], $List$Empty$const),
    ),
  );
}

/**
 * Replace the saved library. Sources are written as text, so a drawing's code
 * is present in localStorage character for character aside from JSON escaping.
 */
export function save_library(library) {
  let payload = $json.object(
    listPrepend(
      ["open", $json.string(library.open)],
      listPrepend(
        ["drawings", $json.array(library.drawings, encode_drawing)],
        $List$Empty$const,
      ),
    ),
  );
  return storage_set(library_key, $json.to_string(payload));
}
