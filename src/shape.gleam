//// The drawing Path types produced by the evaluator and rendered by the
//// animator.
////
//// The canvas maps a 1000-wide box centred on the origin onto its full size, and
//// x, y, and thickness are all in those units.

/// A point in world coordinates.
pub type Point {
  Point(x: Float, y: Float)
}

pub type Shape {
  Line(start: Point, end: Point)
  // A full circle. radius is a distance in world units.
  Circle(center: Point, radius: Float)
  // Part of a circle. Angles are degrees: 0 points right, and a positive sweep
  // travels clockwise, matching this canvas where y grows downward.
  Arc(center: Point, radius: Float, start_angle: Float, sweep: Float)
  // An outline through the points in order. The renderer closes it.
  Polygon(points: List(Point))
  // A quadratic curve that leaves start, bends toward control, and arrives at end.
  Curve(start: Point, control: Point, end: Point)
  // The inner shape, stroked in color ("#rrggbb") instead of the default ink.
  // An outer Ink replaces an inner one.
  Ink(shape: Shape, color: String)
}

pub type Path {
  // start and end are the times (in tenths of a second) between which the path is
  // drawn: the reveal runs linearly from nothing at start to the complete shape at
  // end. A path with end <= start appears complete the moment it starts.
  Path(shape: Shape, start: Float, end: Float, thickness: Float)
}
