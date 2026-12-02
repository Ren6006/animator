//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(drawings, open, source, code_open, error, shape_slider, speed, paused) {
    super();
    this.drawings = drawings;
    this.open = open;
    this.source = source;
    this.code_open = code_open;
    this.error = error;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.paused = paused;
  }
}
export const Model$Model = (drawings, open, source, code_open, error, shape_slider, speed, paused) =>
  new Model(drawings,
  open,
  source,
  code_open,
  error,
  shape_slider,
  speed,
  paused);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$0 = (value) => value.drawings;
export const Model$Model$open = (value) => value.open;
export const Model$Model$1 = (value) => value.open;
export const Model$Model$source = (value) => value.source;
export const Model$Model$2 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$3 = (value) => value.code_open;
export const Model$Model$error = (value) => value.error;
export const Model$Model$4 = (value) => value.error;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$5 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$6 = (value) => value.speed;
export const Model$Model$paused = (value) => value.paused;
export const Model$Model$7 = (value) => value.paused;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class SetShape extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShape = ($0) => new SetShape($0);
export const Msg$isSetShape = (value) => value instanceof SetShape;
export const Msg$SetShape$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class CreateDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$CreateDrawing = ($0) => new CreateDrawing($0);
export const Msg$isCreateDrawing = (value) => value instanceof CreateDrawing;
export const Msg$CreateDrawing$0 = (value) => value[0];

export class Play extends $CustomType {}
export const Msg$Play$const = new Play();
export const Msg$Play = () => Msg$Play$const;
export const Msg$isPlay = (value) => value instanceof Play;

export class Pause extends $CustomType {}
export const Msg$Pause$const = new Pause();
export const Msg$Pause = () => Msg$Pause$const;
export const Msg$isPause = (value) => value instanceof Pause;

export class ResetClock extends $CustomType {}
export const Msg$ResetClock$const = new ResetClock();
export const Msg$ResetClock = () => Msg$ResetClock$const;
export const Msg$isResetClock = (value) => value instanceof ResetClock;

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

const stroke_color = "#f0d78c";

const new_drawing = "__new_drawing__";

const shape_max = 100;

const shape_min = 0;

const speed_max = 3.0;

const speed_min = -3.0;

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

function library_source(library) {
  let $ = $list.find(
    library.drawings,
    (drawing) => { return drawing.name === library.open; },
  );
  if ($ instanceof Ok) {
    let drawing = $[0];
    return drawing.source;
  } else {
    return default_code;
  }
}

function starter_library() {
  let drawings = $list.map(
    $examples.all,
    (example) => {
      let name = example[0];
      let source = example[1];
      return new $data.Drawing(name, source);
    },
  );
  if (drawings instanceof $Empty) {
    return new $data.Library("", $List$Empty$const);
  } else {
    let name = drawings.head.name;
    return new $data.Library(name, drawings);
  }
}

function with_new_examples(saved) {
  let starter = starter_library();
  let added = $list.filter(
    starter.drawings,
    (drawing) => {
      return $list.all(
        saved.drawings,
        (have) => { return have.name !== drawing.name; },
      );
    },
  );
  return new $data.Library(saved.open, $list.append(saved.drawings, added));
}

export function init(_) {
  let _block;
  let $ = $data.load_library();
  if ($ instanceof Ok) {
    let library = $[0];
    _block = with_new_examples(library);
  } else {
    _block = starter_library();
  }
  let library = _block;
  let source = library_source(library);
  return [
    new Model(library.drawings, library.open, source, true, "", 0, 1.0, false),
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from((dispatch) => { return dispatch(new SetCode(source)); }),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function persist(model) {
  return $effect.from(
    (_) => {
      return $data.save_library(new $data.Library(model.open, model.drawings));
    },
  );
}

function clear_drawing() {
  return $effect.from((_) => { return $render.set_drawing($List$Empty$const); });
}

function playback_rate(model) {
  let $ = model.paused;
  if ($) {
    return 0.0;
  } else {
    return model.speed;
  }
}

function show_drawing(paths, speed, restart) {
  return $effect.from(
    (_) => {
      let _pipe = paths;
      let _pipe$1 = $list.map(
        _pipe,
        (path) => { return $render.render_path(path, stroke_color); },
      );
      $render.set_drawing(_pipe$1);
      if (restart) {
        $render.reset_clock();
      } else {
        undefined;
      }
      return $render.set_speed(speed);
    },
  );
}

function open_drawing(model, name) {
  let $ = $list.find(
    model.drawings,
    (drawing) => { return drawing.name === name; },
  );
  if ($ instanceof Ok) {
    let drawing = $[0];
    let model$1 = new Model(
      model.drawings,
      drawing.name,
      drawing.source,
      model.code_open,
      model.error,
      model.shape_slider,
      model.speed,
      model.paused,
    );
    let $1 = run_source(model$1.shape_slider, drawing.source);
    if ($1 instanceof Ok) {
      let paths = $1[0];
      let model$2 = new Model(
        model$1.drawings,
        model$1.open,
        model$1.source,
        model$1.code_open,
        "",
        model$1.shape_slider,
        model$1.speed,
        model$1.paused,
      );
      return [
        model$2,
        $effect.batch(
          listPrepend(
            $editor.mount(
              drawing.source,
              (var0) => { return new SetCode(var0); },
            ),
            listPrepend(
              show_drawing(paths, playback_rate(model$2), true),
              listPrepend(persist(model$2), $List$Empty$const),
            ),
          ),
        ),
      ];
    } else {
      let message = $1[0];
      let model$2 = new Model(
        model$1.drawings,
        model$1.open,
        model$1.source,
        model$1.code_open,
        message,
        model$1.shape_slider,
        model$1.speed,
        model$1.paused,
      );
      return [
        model$2,
        $effect.batch(
          listPrepend(
            $editor.mount(
              drawing.source,
              (var0) => { return new SetCode(var0); },
            ),
            listPrepend(
              clear_drawing(),
              listPrepend(persist(model$2), $List$Empty$const),
            ),
          ),
        ),
      ];
    }
  } else {
    return [model, $effect.none()];
  }
}

function unique_name_from(loop$drawings, loop$base, loop$candidate, loop$n) {
  while (true) {
    let drawings = loop$drawings;
    let base = loop$base;
    let candidate = loop$candidate;
    let n = loop$n;
    let $ = $list.any(
      drawings,
      (drawing) => { return drawing.name === candidate; },
    );
    if ($) {
      loop$drawings = drawings;
      loop$base = base;
      loop$candidate = (base + " ") + $int.to_string(n);
      loop$n = n + 1;
    } else {
      return candidate;
    }
  }
}

function unique_name(drawings, base) {
  return unique_name_from(drawings, base, base, 2);
}

function clean_name(raw) {
  let _pipe = raw;
  let _pipe$1 = $string.replace(_pipe, "\n", " ");
  let _pipe$2 = $string.replace(_pipe$1, "\r", " ");
  return $string.trim(_pipe$2);
}

function parse_rate(raw) {
  let $ = $float.parse(raw);
  if ($ instanceof Ok) {
    return $;
  } else {
    let $1 = $int.parse(raw);
    if ($1 instanceof Ok) {
      let n = $1[0];
      return new Ok($int.to_float(n));
    } else {
      return $1;
    }
  }
}

function replace_source(drawings, open, source) {
  return $list.map(
    drawings,
    (drawing) => {
      let $ = drawing.name === open;
      if ($) {
        return new $data.Drawing(drawing.name, source);
      } else {
        return drawing;
      }
    },
  );
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let model$1 = new Model(
      replace_source(model.drawings, model.open, text),
      model.open,
      text,
      model.code_open,
      model.error,
      model.shape_slider,
      model.speed,
      model.paused,
    );
    let $ = run_source(model$1.shape_slider, text);
    if ($ instanceof Ok) {
      let paths = $[0];
      let model$2 = new Model(
        model$1.drawings,
        model$1.open,
        model$1.source,
        model$1.code_open,
        "",
        model$1.shape_slider,
        model$1.speed,
        model$1.paused,
      );
      return [
        model$2,
        $effect.batch(
          listPrepend(
            show_drawing(paths, playback_rate(model$2), true),
            listPrepend(persist(model$2), $List$Empty$const),
          ),
        ),
      ];
    } else {
      let message = $[0];
      let model$2 = new Model(
        model$1.drawings,
        model$1.open,
        model$1.source,
        model$1.code_open,
        message,
        model$1.shape_slider,
        model$1.speed,
        model$1.paused,
      );
      return [model$2, persist(model$2)];
    }
  } else if (msg instanceof ToggleCode) {
    return [
      new Model(
        model.drawings,
        model.open,
        model.source,
        !model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
        model.paused,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SetShape) {
    let raw = msg[0];
    let $ = $int.parse(raw);
    if ($ instanceof Ok) {
      let n = $[0];
      let n$1 = $int.clamp(n, shape_min, shape_max);
      let model$1 = new Model(
        model.drawings,
        model.open,
        model.source,
        model.code_open,
        model.error,
        n$1,
        model.speed,
        model.paused,
      );
      let $1 = run_source(n$1, model$1.source);
      if ($1 instanceof Ok) {
        let paths = $1[0];
        return [
          new Model(
            model$1.drawings,
            model$1.open,
            model$1.source,
            model$1.code_open,
            "",
            model$1.shape_slider,
            model$1.speed,
            model$1.paused,
          ),
          show_drawing(paths, playback_rate(model$1), false),
        ];
      } else {
        let message = $1[0];
        return [
          new Model(
            model$1.drawings,
            model$1.open,
            model$1.source,
            model$1.code_open,
            message,
            model$1.shape_slider,
            model$1.speed,
            model$1.paused,
          ),
          $effect.none(),
        ];
      }
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let raw = msg[0];
    let $ = parse_rate(raw);
    if ($ instanceof Ok) {
      let rate = $[0];
      return [
        new Model(
          model.drawings,
          model.open,
          model.source,
          model.code_open,
          model.error,
          model.shape_slider,
          rate,
          false,
        ),
        $effect.from((_) => { return $render.set_speed(rate); }),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SelectDrawing) {
    let name = msg[0];
    let $ = name === new_drawing;
    if ($) {
      return [
        model,
        $effect.from(
          (dispatch) => {
            return dispatch(new CreateDrawing($data.prompt_drawing_name()));
          },
        ),
      ];
    } else {
      return open_drawing(model, name);
    }
  } else if (msg instanceof CreateDrawing) {
    let raw = msg[0];
    let $ = clean_name(raw);
    if ($ === "") {
      return [model, $effect.none()];
    } else {
      let base = $;
      let _block;
      let $1 = base === new_drawing;
      if ($1) {
        _block = unique_name(model.drawings, "drawing");
      } else {
        _block = unique_name(model.drawings, base);
      }
      let name = _block;
      let drawings = $list.append(
        model.drawings,
        listPrepend(new $data.Drawing(name, default_code), $List$Empty$const),
      );
      let model$1 = new Model(
        drawings,
        name,
        model.source,
        model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
        model.paused,
      );
      return open_drawing(model$1, name);
    }
  } else if (msg instanceof Play) {
    let _block;
    let $ = model.speed;
    if ($ === 0.0) {
      _block = 1.0;
    } else {
      _block = model.speed;
    }
    let speed = _block;
    return [
      new Model(
        model.drawings,
        model.open,
        model.source,
        model.code_open,
        model.error,
        model.shape_slider,
        speed,
        false,
      ),
      $effect.from((_) => { return $render.set_speed(speed); }),
    ];
  } else if (msg instanceof Pause) {
    return [
      new Model(
        model.drawings,
        model.open,
        model.source,
        model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
        true,
      ),
      $effect.from((_) => { return $render.set_speed(0.0); }),
    ];
  } else {
    return [model, $effect.from((_) => { return $render.reset_clock(); })];
  }
}

function view_error(message) {
  if (message === "") {
    return $element.none();
  } else {
    return $html.div(
      listPrepend(
        $attr.class$("draw-error"),
        listPrepend($attr.attribute("role", "alert"), $List$Empty$const),
      ),
      listPrepend($html.text(message), $List$Empty$const),
    );
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        $html.canvas(
          listPrepend(
            $attr.id("animation-canvas"),
            listPrepend($attr.class$("canvas"), $List$Empty$const),
          ),
        ),
        listPrepend(view_error(model.error), $List$Empty$const),
      ),
    ),
  );
}

function icon_button(label, title, msg) {
  return $html.button(
    listPrepend(
      $attr.class$("icon-btn"),
      listPrepend(
        $attr.attribute("title", title),
        listPrepend(
          $attr.attribute("aria-label", title),
          listPrepend($event.on_click(msg), $List$Empty$const),
        ),
      ),
    ),
    listPrepend($html.text(label), $List$Empty$const),
  );
}

function slider(label, title, test_id, min, max, step, value, readout, on_input) {
  return $html.label(
    listPrepend(
      $attr.class$("control"),
      listPrepend($attr.attribute("title", title), $List$Empty$const),
    ),
    listPrepend(
      $html.span(
        $List$Empty$const,
        listPrepend($html.text(label), $List$Empty$const),
      ),
      listPrepend(
        $html.input(
          listPrepend(
            $attr.type_("range"),
            listPrepend(
              $attr.min(min),
              listPrepend(
                $attr.max(max),
                listPrepend(
                  $attr.step(step),
                  listPrepend(
                    $attr.value(value),
                    listPrepend(
                      $attr.attribute("data-test-id", test_id),
                      listPrepend($event.on_input(on_input), $List$Empty$const),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        listPrepend(
          $html.span(
            listPrepend($attr.class$("control-value"), $List$Empty$const),
            listPrepend($html.text(readout), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
      ),
    ),
  );
}

function view_controls(model) {
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      $html.select(
        listPrepend(
          $attr.class$("drawing-select"),
          listPrepend(
            $attr.attribute("data-test-id", "drawing-select"),
            listPrepend(
              $attr.attribute("aria-label", "Drawing"),
              listPrepend(
                $attr.value(model.open),
                listPrepend(
                  $event.on_change(
                    (var0) => { return new SelectDrawing(var0); },
                  ),
                  $List$Empty$const,
                ),
              ),
            ),
          ),
        ),
        $list.append(
          $list.map(
            model.drawings,
            (drawing) => {
              return $html.option(
                listPrepend(
                  $attr.value(drawing.name),
                  listPrepend(
                    $attr.selected(drawing.name === model.open),
                    $List$Empty$const,
                  ),
                ),
                drawing.name,
              );
            },
          ),
          listPrepend(
            $html.option(
              listPrepend($attr.value(new_drawing), $List$Empty$const),
              "New drawing…",
            ),
            $List$Empty$const,
          ),
        ),
      ),
      listPrepend(
        slider(
          "shape",
          "Value passed to draw as shape_slider",
          "shape-slider",
          $int.to_string(shape_min),
          $int.to_string(shape_max),
          "1",
          $int.to_string(model.shape_slider),
          $int.to_string(model.shape_slider),
          (var0) => { return new SetShape(var0); },
        ),
        listPrepend(
          slider(
            "speed",
            "Animation speed. Negative plays backward.",
            "speed-slider",
            $float.to_string(speed_min),
            $float.to_string(speed_max),
            "0.1",
            $float.to_string(model.speed),
            $float.to_string(model.speed),
            (var0) => { return new SetSpeed(var0); },
          ),
          listPrepend(
            $html.div(
              listPrepend($attr.class$("playback"), $List$Empty$const),
              listPrepend(
                icon_button("▶", "Play", Msg$Play$const),
                listPrepend(
                  icon_button("⏸", "Pause", Msg$Pause$const),
                  listPrepend(
                    icon_button("↺", "Restart", Msg$ResetClock$const),
                    $List$Empty$const,
                  ),
                ),
              ),
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("anim-col"), $List$Empty$const),
          listPrepend(
            view_controls(model),
            listPrepend(view_anim(model), $List$Empty$const),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      539,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 15692,
        end: 15741,
        pattern_start: 15703,
        pattern_end: 15708
      }
    )
  }
  return undefined;
}
