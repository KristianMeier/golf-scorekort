// stableford.js
// The maths behind Stableford. Small functions, one job each.

// Playing handicap (spillehandicap) for one course, WHS formula at 100%:
//   handicap index × slope / 113 + (course rating − par), rounded.
// Example: hcp 15.8 at Santa Clara (slope 132, CR 69.3, par 71)
//   15.8 × 132 / 113 + (69.3 − 71) = 16.76 -> 17
export function playingHandicap(handicapIndex, course) {
  const exact = (handicapIndex * course.slope) / 113 + (course.courseRating - course.par);
  return Math.round(exact);
}

// How many extra strokes a player gets on a hole.
// Everyone gets one stroke per full 18 in their playing handicap, and the rest
// are given on the hardest holes first (lowest stroke index, SI 1, 2, 3 ...).
// Example: playing handicap 22 -> 1 stroke on every hole, 2 strokes on SI 1-4.
export function strokesReceived(playingHcp, strokeIndex) {
  const everyHole = Math.floor(playingHcp / 18);
  const extra = strokeIndex <= playingHcp % 18 ? 1 : 0;
  return everyHole + extra;
}

// Stableford points on one hole:
//   net double bogey or worse = 0, net bogey = 1, net par = 2, net birdie = 3 ...
// Returns null if no score has been typed for the hole yet.
export function stablefordPoints(par, received, strokes) {
  if (!strokes) return null;
  return Math.max(0, 2 + par + received - strokes);
}
