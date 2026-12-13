// rings.js — the turning maze itself: concentric tracks, rotating gap-walls,
// hedge/thorn spokes that split each track into segments, and stars in far segments.
// Angles are degrees, 0 = east, increasing clockwise (canvas convention).
import { makeRng, shuffle } from './rng.js';

export const STEP = 15;              // one ring turn shifts every gap by 15 degrees
export const GAP_HALF = 17;          // a gap spans 34 degrees: generous to cross, easy to see
export const norm = (deg) => ((deg % 360) + 360) % 360;
export function angleGap(a, b) {     // smallest distance between two headings, 0..180
  const d = Math.abs(norm(a) - norm(b));
  return d > 180 ? 360 - d : d;
}

export function buildMaze(level, seed) {
  const rng = makeRng(seed);
  const tracks = level.tracks;
  // walls[i] sits between track i (outer) and track i+1 (inner); the last wall guards the centre.
  const walls = [];
  for (let i = 0; i < tracks; i++) {
    const slots = shuffle(rng, Array.from({ length: 12 }, (_, k) => k * 30));
    const gaps = [];
    for (const slot of slots) {
      if (gaps.length >= level.gaps) break;
      if (gaps.every((g) => angleGap(g, slot) >= 90)) gaps.push(slot);
    }
    walls.push({ gaps, offset: 0, dir: i % 2 === 0 ? 1 : -1 });
  }
  // Spokes: hedges (block) and thorns (block + time penalty) fixed to each track.
  const spokes = [];
  for (let t = 0; t < tracks; t++) {
    const slots = shuffle(rng, Array.from({ length: 12 }, (_, k) => k * 30 + 15));
    const placed = [];
    const want = level.hedges + level.thorns;
    for (const slot of slots) {
      if (placed.length >= want) break;
      if (t === 0 && angleGap(slot, 270) < 45) continue; // keep the start segment open
      if (placed.every((p) => angleGap(p.angle, slot) >= 60)) {
        placed.push({ angle: slot, thorn: placed.length >= level.hedges });
      }
    }
    spokes.push(placed);
  }
  // Three stars on inner tracks, away from the start heading.
  const stars = [];
  const starTracks = shuffle(rng, Array.from({ length: tracks - 1 }, (_, k) => k + 1));
  for (const t of starTracks.slice(0, 3)) {
    stars.push({ track: t, angle: Math.floor(rng() * 12) * 30 + 15, taken: false });
  }
  return { tracks, walls, spokes, stars, seed };
}

// Is there a gap in wall `i` at heading `angle` right now?
export function gapAt(maze, i, angle) {
  const wall = maze.walls[i];
  return wall.gaps.some((g) => angleGap(g + wall.offset, angle) <= GAP_HALF);
}
// Nearest gap heading in wall i, for hints and the nudge tool.
export function nearestGap(maze, i, angle) {
  const wall = maze.walls[i];
  let best = null;
  for (const g of wall.gaps) {
    const at = norm(g + wall.offset);
    if (!best || angleGap(at, angle) < angleGap(best, angle)) best = at;
  }
  return best;
}
// One turn of the clockwork: every wall steps, alternating directions.
export function turnRings(maze) {
  for (const wall of maze.walls) wall.offset = norm(wall.offset + wall.dir * STEP);
}
// Nudge: rotate one wall a single step toward the player's heading.
export function nudgeWall(maze, i, angle) {
  const wall = maze.walls[i];
  const gap = nearestGap(maze, i, angle);
  const signed = ((gap - angle + 540) % 360) - 180;
  wall.offset = norm(wall.offset + (signed > 0 ? -STEP : STEP));
  return gapAt(maze, i, angle);
}
// Would rolling from `from` to `to` (degrees) on `track` hit a spoke? Returns it or null.
export function spokeBetween(maze, track, from, to) {
  for (const spoke of maze.spokes[track]) {
    const crossed = ((spoke.angle - from + 540) % 360) - 180;
    const travelled = ((to - from + 540) % 360) - 180;
    if (travelled !== 0 && Math.sign(crossed) === Math.sign(travelled)
        && Math.abs(crossed) <= Math.abs(travelled)) return spoke;
  }
  return null;
}
