//# sourceMappingURL=render.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
  sin,
  cos,
} from "./canvas.mjs";
import {
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import * as $shape from "./shape.mjs";
import { Arc, Circle, Curve, Ink, Line, Point, Polygon } from "./shape.mjs";

export { reset_clock, set_drawing, set_speed };

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end) =>
  new RenderPath(points, thickness, color, start, end);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;

function curve_from(
  loop$start,
  loop$control,
  loop$end,
  loop$steps,
  loop$i,
  loop$acc
) {
  while (true) {
    let start = loop$start;
    let control = loop$control;
    let end = loop$end;
    let steps = loop$steps;
    let i = loop$i;
    let acc = loop$acc;
    let $ = i > steps;
    if ($) {
      return $list.reverse(acc);
    } else {
      let t = divideFloat($int.to_float(i), $int.to_float(steps));
      let u = 1.0 - t;
      let point = new Point(
        (((u * u) * start.x) + (((2.0 * u) * t) * control.x)) + ((t * t) * end.x),
        (((u * u) * start.y) + (((2.0 * u) * t) * control.y)) + ((t * t) * end.y),
      );
      loop$start = start;
      loop$control = control;
      loop$end = end;
      loop$steps = steps;
      loop$i = i + 1;
      loop$acc = listPrepend(point, acc);
    }
  }
}

function curve_points(start, control, end) {
  return curve_from(start, control, end, 24, 0, $List$Empty$const);
}

function close(points) {
  if (points instanceof $Empty) {
    return points;
  } else if (points.tail instanceof $Empty) {
    return points;
  } else {
    let first = points.head;
    return $list.append(points, listPrepend(first, $List$Empty$const));
  }
}

function arc_from(
  loop$center,
  loop$radius,
  loop$start,
  loop$sweep,
  loop$steps,
  loop$i,
  loop$acc
) {
  while (true) {
    let center = loop$center;
    let radius = loop$radius;
    let start = loop$start;
    let sweep = loop$sweep;
    let steps = loop$steps;
    let i = loop$i;
    let acc = loop$acc;
    let $ = i > steps;
    if ($) {
      return $list.reverse(acc);
    } else {
      let t = divideFloat($int.to_float(i), $int.to_float(steps));
      let degrees = start + (sweep * t);
      let radians = ((degrees * 3.141592653589793)) / 180.0;
      let point = new Point(
        center.x + (radius * cos(radians)),
        center.y + (radius * sin(radians)),
      );
      loop$center = center;
      loop$radius = radius;
      loop$start = start;
      loop$sweep = sweep;
      loop$steps = steps;
      loop$i = i + 1;
      loop$acc = listPrepend(point, acc);
    }
  }
}

function arc_points(center, radius, start, sweep) {
  let radius$1 = $float.absolute_value(radius);
  let span = $float.absolute_value(sweep);
  let $ = (radius$1 <= 0.5) || (span <= 0.5);
  if ($) {
    return $List$Empty$const;
  } else {
    let steps = $int.clamp($float.round(span / 6.0), 2, 120);
    return arc_from(center, radius$1, start, sweep, steps, 0, $List$Empty$const);
  }
}

function stroke(loop$shape, loop$color) {
  while (true) {
    let shape = loop$shape;
    let color = loop$color;
    if (shape instanceof Line) {
      let a = shape.start;
      let b = shape.end;
      return [listPrepend(a, listPrepend(b, $List$Empty$const)), color];
    } else if (shape instanceof Circle) {
      let center = shape.center;
      let radius = shape.radius;
      return [arc_points(center, radius, 0.0, 360.0), color];
    } else if (shape instanceof Arc) {
      let center = shape.center;
      let radius = shape.radius;
      let start_angle = shape.start_angle;
      let sweep = shape.sweep;
      return [arc_points(center, radius, start_angle, sweep), color];
    } else if (shape instanceof Polygon) {
      let points = shape.points;
      return [close(points), color];
    } else if (shape instanceof Curve) {
      let start = shape.start;
      let control = shape.control;
      let end = shape.end;
      return [curve_points(start, control, end), color];
    } else {
      let inner = shape.shape;
      let ink = shape.color;
      loop$shape = inner;
      loop$color = ink;
    }
  }
}

export function render_path(path, color) {
  let $ = stroke(path.shape, color);
  let points = $[0];
  let color$1 = $[1];
  return new RenderPath(points, path.thickness, color$1, path.start, path.end);
}
