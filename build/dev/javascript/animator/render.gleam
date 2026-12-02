//// Convert each shape into a list of points called a RenderPath.

import gleam/float
import gleam/int
import gleam/list
import shape.{
  type Path, type Point, type Shape, Arc, Circle, Curve, Ink, Line, Point,
  Polygon,
}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, stroke colour/width, and the start and end times (in tenths of a second)
/// between which the reveal runs — so the renderer's clock needs no shape
/// knowledge.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
  )
}

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

/// Replace the drawing being animated in the page's
/// `<canvas id="animation-canvas">` element. If that element doesn't appear within
/// about 10 seconds, this logs an error to the browser console. This keeps the
/// current time, so a drawing that replaces a finished one appears complete. To
/// animate it from the start, also call reset_clock.
@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

/// Set the animation's speed, as a multiple of its normal speed: 1.0 is normal and
/// is where it starts, 0.0 pauses, and a negative rate plays it backward.
/// Time stops at the start of the drawing and when its last path finishes, so
/// playing a finished drawing again takes a call to reset_clock.
@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

/// Jump the animation back to its start, where the canvas is empty.
@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

pub fn render_path(path: Path, color: String) -> RenderPath {
  let #(points, color) = stroke(path.shape, color)
  RenderPath(points, path.thickness, color, path.start, path.end)
}

// The default color is replaced by the outermost Ink wrapper.
fn stroke(shape: Shape, color: String) -> #(List(Point), String) {
  case shape {
    Line(a, b) -> #([a, b], color)
    Circle(center, radius) -> #(arc_points(center, radius, 0.0, 360.0), color)
    Arc(center, radius, start_angle, sweep) -> #(
      arc_points(center, radius, start_angle, sweep),
      color,
    )
    Polygon(points) -> #(close(points), color)
    Curve(start, control, end) -> #(curve_points(start, control, end), color)
    Ink(inner, ink) -> stroke(inner, ink)
  }
}

fn close(points: List(Point)) -> List(Point) {
  case points {
    [first, _, ..] -> list.append(points, [first])
    _ -> points
  }
}

// One sample about every 6 degrees, so a full circle is 60 segments and still
// closes: the last sample is the start angle plus the whole sweep.
fn arc_points(
  center: Point,
  radius: Float,
  start: Float,
  sweep: Float,
) -> List(Point) {
  let radius = float.absolute_value(radius)
  let span = float.absolute_value(sweep)
  case radius <=. 0.5 || span <=. 0.5 {
    True -> []
    False -> {
      let steps = int.clamp(float.round(span /. 6.0), 2, 120)
      arc_from(center, radius, start, sweep, steps, 0, [])
    }
  }
}

fn arc_from(
  center: Point,
  radius: Float,
  start: Float,
  sweep: Float,
  steps: Int,
  i: Int,
  acc: List(Point),
) -> List(Point) {
  case i > steps {
    True -> list.reverse(acc)
    False -> {
      let t = int.to_float(i) /. int.to_float(steps)
      let degrees = start +. sweep *. t
      let radians = degrees *. 3.141592653589793 /. 180.0
      let point =
        Point(
          center.x +. radius *. cos(radians),
          center.y +. radius *. sin(radians),
        )
      arc_from(center, radius, start, sweep, steps, i + 1, [point, ..acc])
    }
  }
}

fn curve_points(start: Point, control: Point, end: Point) -> List(Point) {
  curve_from(start, control, end, 24, 0, [])
}

fn curve_from(
  start: Point,
  control: Point,
  end: Point,
  steps: Int,
  i: Int,
  acc: List(Point),
) -> List(Point) {
  case i > steps {
    True -> list.reverse(acc)
    False -> {
      let t = int.to_float(i) /. int.to_float(steps)
      let u = 1.0 -. t
      let point =
        Point(
          u *. u *. start.x +. 2.0 *. u *. t *. control.x +. t *. t *. end.x,
          u *. u *. start.y +. 2.0 *. u *. t *. control.y +. t *. t *. end.y,
        )
      curve_from(start, control, end, steps, i + 1, [point, ..acc])
    }
  }
}

@external(javascript, "./canvas.mjs", "sin")
fn sin(x: Float) -> Float

@external(javascript, "./canvas.mjs", "cos")
fn cos(x: Float) -> Float
