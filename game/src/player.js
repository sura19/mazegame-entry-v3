// player.js — the coral marble: rolling around a track, crossing gaps inward/outward,
// bumping hedges and thorns, collecting stars, and remembering where it has explored.
import { gapAt, spokeBetween, norm } from './rings.js';

export const ROLL_SPEED = 150; // degrees per second around a ring
export const BINS = 24;        // exploration bins per track for the chart

export function newPlayer() {
  return {
    track: 0, angle: 270,          // start at the top of the outermost ring
    visualTrack: 0,                // eased radius while crossing a gap
    steps: 0, sector: Math.floor(270 / 15), thornCooldown: 0,
    explored: new Set(), trail: [],
  };
}

export function markExplored(player) {
  const bin = Math.floor(norm(player.angle) / (360 / BINS));
  player.explored.add(player.track * BINS + bin);
}
export function exploredPct(player, tracks) {
  return Math.round((player.explored.size / (tracks * BINS)) * 100);
}

// Roll for dt seconds in direction dir (-1 anticlockwise, +1 clockwise).
// Returns 'thorn' | 'hedge' | 'star' | null for sound/message feedback.
export function roll(player, maze, dir, dt) {
  const from = player.angle;
  const to = norm(from + dir * ROLL_SPEED * dt);
  const spoke = spokeBetween(maze, player.track, from, to);
  if (spoke) {
    player.angle = norm(spoke.angle - dir * 6); // stop just short of the hedge
    if (spoke.thorn && player.thornCooldown <= 0) {
      player.thornCooldown = 2;
      return 'thorn';
    }
    return 'hedge';
  }
  player.angle = to;
  const sector = Math.floor(norm(to) / 15);
  if (sector !== player.sector) { player.steps++; player.sector = sector; }
  markExplored(player);
  player.trail.push({ track: player.track, angle: player.angle });
  if (player.trail.length > 90) player.trail.shift();
  for (const star of maze.stars) {
    if (!star.taken && star.track === player.track
        && Math.abs(((star.angle - to + 540) % 360) - 180) < 10) {
      star.taken = true;
      return 'star';
    }
  }
  return null;
}

// Try to cross a wall: dir +1 inward (toward EXIT), -1 outward.
// Returns 'win' | 'cross' | 'blocked'.
export function cross(player, maze, dir) {
  if (dir > 0) {
    if (!gapAt(maze, player.track, player.angle)) return 'blocked';
    player.steps++;
    if (player.track === maze.tracks - 1) return 'win';
    player.track++;
  } else {
    if (player.track === 0) return 'blocked';
    if (!gapAt(maze, player.track - 1, player.angle)) return 'blocked';
    player.steps++;
    player.track--;
  }
  markExplored(player);
  return 'cross';
}
