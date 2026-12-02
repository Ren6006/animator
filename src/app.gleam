//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import examples
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://ren6006.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code =
  "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// Paths have no colour of their own; this stroke reads on the dark canvas.
const stroke_color = "#f0d78c"

// Select value that asks for a new drawing instead of opening one.
const new_drawing = "__new_drawing__"

// shape_slider is documented as an Int in [0, 100]. Speed is a multiple of
// normal: 1 plays forward, 0 pauses, and a negative rate plays backward.
const shape_min = 0

const shape_max = 100

const speed_min = -3.0

const speed_max = 3.0

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // Saved drawings, in menu order. The open one's source is `source`.
    drawings: List(data.Drawing),
    open: String,
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    // Empty when the current source draws; otherwise the message to show.
    error: String,
    shape_slider: Int,
    speed: Float,
    // Pause holds the clock without moving the speed slider.
    paused: Bool,
  )
}

pub type Msg {
  SetCode(String)
  ToggleCode
  SetShape(String)
  SetSpeed(String)
  SelectDrawing(String)
  CreateDrawing(String)
  Play
  Pause
  ResetClock
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let library = case data.load_library() {
    Ok(library) -> with_new_examples(library)
    Error(Nil) -> starter_library()
  }
  let source = library_source(library)
  #(
    Model(
      drawings: library.drawings,
      open: library.open,
      source:,
      code_open: True,
      error: "",
      shape_slider: 0,
      speed: 1.0,
      paused: False,
    ),
    // Mount the open drawing, then evaluate it. A saved drawing that does not
    // run shows its error and leaves the canvas empty.
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
    ]),
  )
}

fn starter_library() -> data.Library {
  let drawings =
    list.map(examples.all, fn(example) {
      let #(name, source) = example
      data.Drawing(name:, source:)
    })
  case drawings {
    [data.Drawing(name:, ..), ..] -> data.Library(open: name, drawings:)
    [] -> data.Library(open: "", drawings: [])
  }
}

// Keep saved drawings, and add any example that was introduced later so a new
// example shows up in the menu without erasing edits.
fn with_new_examples(saved: data.Library) -> data.Library {
  let starter = starter_library()
  let added =
    list.filter(starter.drawings, fn(drawing) {
      list.all(saved.drawings, fn(have) { have.name != drawing.name })
    })
  data.Library(..saved, drawings: list.append(saved.drawings, added))
}

fn library_source(library: data.Library) -> String {
  case
    list.find(library.drawings, fn(drawing) { drawing.name == library.open })
  {
    Ok(drawing) -> drawing.source
    Error(Nil) -> default_code
  }
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // Each edit is saved with the open drawing and played from the start.
    // A failure keeps the last frame up and shows the message.
    SetCode(text) -> {
      let model =
        Model(
          ..model,
          source: text,
          drawings: replace_source(model.drawings, model.open, text),
        )
      case run_source(model.shape_slider, text) {
        Ok(paths) -> {
          let model = Model(..model, error: "")
          #(
            model,
            effect.batch([
              show_drawing(paths, playback_rate(model), True),
              persist(model),
            ]),
          )
        }
        Error(message) -> {
          let model = Model(..model, error: message)
          #(model, persist(model))
        }
      }
    }

    // Dragging the shape slider re-runs draw at the current time, so a finished
    // drawing shows the new shape complete instead of restarting.
    SetShape(raw) ->
      case int.parse(raw) {
        Error(Nil) -> #(model, effect.none())
        Ok(n) -> {
          let n = int.clamp(n, shape_min, shape_max)
          let model = Model(..model, shape_slider: n)
          case run_source(n, model.source) {
            Ok(paths) -> #(
              Model(..model, error: ""),
              show_drawing(paths, playback_rate(model), False),
            )
            Error(message) -> #(Model(..model, error: message), effect.none())
          }
        }
      }

    SetSpeed(raw) ->
      case parse_rate(raw) {
        Error(Nil) -> #(model, effect.none())
        Ok(rate) -> #(
          Model(..model, speed: rate, paused: False),
          effect.from(fn(_) { render.set_speed(rate) }),
        )
      }

    SelectDrawing(name) ->
      case name == new_drawing {
        True -> #(
          model,
          effect.from(fn(dispatch) {
            dispatch(CreateDrawing(data.prompt_drawing_name()))
          }),
        )
        False -> open_drawing(model, name)
      }

    CreateDrawing(raw) ->
      case clean_name(raw) {
        "" -> #(model, effect.none())
        base -> {
          let name = case base == new_drawing {
            True -> unique_name(model.drawings, "drawing")
            False -> unique_name(model.drawings, base)
          }
          let drawings =
            list.append(model.drawings, [
              data.Drawing(name:, source: default_code),
            ])
          let model = Model(..model, drawings:, open: name)
          open_drawing(model, name)
        }
      }

    Play -> {
      let speed = case model.speed {
        0.0 -> 1.0
        _ -> model.speed
      }
      #(
        Model(..model, speed:, paused: False),
        effect.from(fn(_) { render.set_speed(speed) }),
      )
    }

    Pause -> #(
      Model(..model, paused: True),
      effect.from(fn(_) { render.set_speed(0.0) }),
    )

    ResetClock -> #(model, effect.from(fn(_) { render.reset_clock() }))
  }
}

// Switch the editor to a saved drawing and play it. If that source does not
// parse or evaluate, show the error and draw nothing.
fn open_drawing(model: Model, name: String) -> #(Model, Effect(Msg)) {
  case list.find(model.drawings, fn(drawing) { drawing.name == name }) {
    Error(Nil) -> #(model, effect.none())
    Ok(drawing) -> {
      let model = Model(..model, open: drawing.name, source: drawing.source)
      case run_source(model.shape_slider, drawing.source) {
        Ok(paths) -> {
          let model = Model(..model, error: "")
          #(
            model,
            effect.batch([
              editor.mount(drawing.source, SetCode),
              show_drawing(paths, playback_rate(model), True),
              persist(model),
            ]),
          )
        }
        Error(message) -> {
          let model = Model(..model, error: message)
          #(
            model,
            effect.batch([
              editor.mount(drawing.source, SetCode),
              clear_drawing(),
              persist(model),
            ]),
          )
        }
      }
    }
  }
}

fn replace_source(
  drawings: List(data.Drawing),
  open: String,
  source: String,
) -> List(data.Drawing) {
  list.map(drawings, fn(drawing) {
    case drawing.name == open {
      True -> data.Drawing(..drawing, source:)
      False -> drawing
    }
  })
}

fn clean_name(raw: String) -> String {
  raw
  |> string.replace("\n", " ")
  |> string.replace("\r", " ")
  |> string.trim
}

fn unique_name(drawings: List(data.Drawing), base: String) -> String {
  unique_name_from(drawings, base, base, 2)
}

fn unique_name_from(
  drawings: List(data.Drawing),
  base: String,
  candidate: String,
  n: Int,
) -> String {
  case list.any(drawings, fn(drawing) { drawing.name == candidate }) {
    False -> candidate
    True ->
      unique_name_from(drawings, base, base <> " " <> int.to_string(n), n + 1)
  }
}

// Range inputs report whole numbers without a decimal point ("-2", "1"), which
// float.parse rejects.
fn parse_rate(raw: String) -> Result(Float, Nil) {
  case float.parse(raw) {
    Ok(rate) -> Ok(rate)
    Error(Nil) ->
      case int.parse(raw) {
        Ok(n) -> Ok(int.to_float(n))
        Error(Nil) -> Error(Nil)
      }
  }
}

fn playback_rate(model: Model) -> Float {
  case model.paused {
    True -> 0.0
    False -> model.speed
  }
}

fn persist(model: Model) -> Effect(Msg) {
  effect.from(fn(_) {
    data.save_library(data.Library(open: model.open, drawings: model.drawings))
  })
}

// Play paths at the current speed. `restart` jumps back to an empty canvas;
// the shape slider leaves the clock alone. The canvas stops when the last
// path finishes.
fn show_drawing(paths: List(Path), speed: Float, restart: Bool) -> Effect(Msg) {
  effect.from(fn(_) {
    paths
    |> list.map(fn(path) { render.render_path(path, stroke_color) })
    |> render.set_drawing
    case restart {
      True -> render.reset_clock()
      False -> Nil
    }
    render.set_speed(speed)
  })
}

fn clear_drawing() -> Effect(Msg) {
  effect.from(fn(_) { render.set_drawing([]) })
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left, and the drawing menu,
// sliders, and canvas on the right. The code column can be hidden.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    html.div([attr.class("anim-col")], [
      view_controls(model),
      view_anim(model),
    ]),
  ])
}

fn view_controls(model: Model) -> Element(Msg) {
  html.div([attr.class("controls")], [
    html.select(
      [
        attr.class("drawing-select"),
        attr.attribute("data-test-id", "drawing-select"),
        attr.attribute("aria-label", "Drawing"),
        attr.value(model.open),
        event.on_change(SelectDrawing),
      ],
      list.append(
        list.map(model.drawings, fn(drawing) {
          html.option(
            [
              attr.value(drawing.name),
              attr.selected(drawing.name == model.open),
            ],
            drawing.name,
          )
        }),
        [html.option([attr.value(new_drawing)], "New drawing…")],
      ),
    ),
    slider(
      "shape",
      "Value passed to draw as shape_slider",
      "shape-slider",
      int.to_string(shape_min),
      int.to_string(shape_max),
      "1",
      int.to_string(model.shape_slider),
      int.to_string(model.shape_slider),
      SetShape,
    ),
    slider(
      "speed",
      "Animation speed. Negative plays backward.",
      "speed-slider",
      float.to_string(speed_min),
      float.to_string(speed_max),
      "0.1",
      float.to_string(model.speed),
      float.to_string(model.speed),
      SetSpeed,
    ),
    html.div([attr.class("playback")], [
      icon_button("▶", "Play", Play),
      icon_button("⏸", "Pause", Pause),
      icon_button("↺", "Restart", ResetClock),
    ]),
  ])
}

fn slider(
  label: String,
  title: String,
  test_id: String,
  min: String,
  max: String,
  step: String,
  value: String,
  readout: String,
  on_input: fn(String) -> Msg,
) -> Element(Msg) {
  html.label([attr.class("control"), attr.attribute("title", title)], [
    html.span([], [html.text(label)]),
    html.input([
      attr.type_("range"),
      attr.min(min),
      attr.max(max),
      attr.step(step),
      attr.value(value),
      attr.attribute("data-test-id", test_id),
      event.on_input(on_input),
    ]),
    html.span([attr.class("control-value")], [html.text(readout)]),
  ])
}

fn icon_button(label: String, title: String, msg: Msg) -> Element(Msg) {
  html.button(
    [
      attr.class("icon-btn"),
      attr.attribute("title", title),
      attr.attribute("aria-label", title),
      event.on_click(msg),
    ],
    [html.text(label)],
  )
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    view_error(model.error),
  ])
}

fn view_error(message: String) -> Element(Msg) {
  case message {
    "" -> element.none()
    _ ->
      html.div([attr.class("draw-error"), attr.attribute("role", "alert")], [
        html.text(message),
      ])
  }
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
