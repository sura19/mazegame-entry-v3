// render.js — draws the turning ring maze: cream tracks, thick ink walls with green
// gap chevrons, rotation arrows, hedges/thorns, stars, the coral marble and the
// golden EXIT sun at the centre. Everything reads at thumbnail size.
import { GAP_HALF, norm } from './rings.js';
import { BINS } from './player.js';

export const CX = 380, CY = 320, OUTER = 302, CENTRE = 54;
const BANDS = ['#fff3d6', '#ffe3c2', '#e7f4df', '#fde8e0', '#e3f0fb', '#f3e8fd', '#fff3d6'];
const INK = '#14213d', CORAL = '#e63946', TEAL = '#2a9d8f', GOLD = '#ffb703';
const rad = (deg) => (deg * Math.PI) / 180;
export const trackWidth = (tracks) => (OUTER - CENTRE) / tracks;
export const trackRadius = (t, tracks) => OUTER - trackWidth(tracks) * (t + 0.5);
export const wallRadius = (i, tracks) => OUTER - trackWidth(tracks) * (i + 1);
const polar = (r, deg) => [CX + r * Math.cos(rad(deg)), CY + r * Math.sin(rad(deg))];

function arc(ctx, r, fromDeg, toDeg, width, colour) {
  ctx.beginPath();
  ctx.arc(CX, CY, r, rad(fromDeg), rad(toDeg));
  ctx.lineWidth = width; ctx.strokeStyle = colour; ctx.stroke();
}
function star(ctx, x, y, r, colour) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = rad(-90 + k * 36), rr = k % 2 ? r * 0.45 : r;
    const px = x + rr * Math.cos(a), py = y + rr * Math.sin(a);
    k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
}

export function drawBoard(ctx, state) {
  const { maze, player, wallVisual } = state;
  const tracks = maze.tracks, tw = trackWidth(tracks);
  ctx.clearRect(0, 0, 760, 640);
  // Track bands, outermost first.
  for (let t = tracks - 1; t >= 0; t--) {
    arc(ctx, trackRadius(t, tracks), 0, 360, tw, BANDS[t % BANDS.length]);
  }
  // Explored arcs: the chart filling in, right on the board.
  for (const key of player.explored) {
    const t = Math.floor(key / BINS), bin = key % BINS;
    arc(ctx, trackRadius(t, tracks), bin * 15 + 1, bin * 15 + 14, tw * 0.52, 'rgba(42,157,143,.38)');
  }
  // Rolling trail behind the marble.
  player.trail.forEach((p, i) => {
    const [x, y] = polar(trackRadius(p.track, tracks), p.angle);
    ctx.beginPath(); ctx.arc(x, y, 3 + (i / player.trail.length) * 5, 0, 7);
    ctx.fillStyle = `rgba(230,57,70,${0.08 + (i / player.trail.length) * 0.3})`; ctx.fill();
  });
  // Outer rim + START flag at the top.
  arc(ctx, OUTER + 4, 0, 360, 9, INK);
  const [sx, sy] = polar(OUTER - tw / 2, 270);
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(sx, sy - 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx, sy - 26); ctx.lineTo(sx + 30, sy - 17); ctx.lineTo(sx, sy - 8);
  ctx.closePath(); ctx.fillStyle = TEAL; ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '900 15px Trebuchet MS, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('START', sx + 36, sy + 34);

  // Walls: thick ink arcs broken by gaps, green chevrons marking each gap,
  // and a curved arrow on every wall showing which way it will turn.
  maze.walls.forEach((wall, i) => {
    const r = wallRadius(i, tracks);
    const gaps = wall.gaps.map((g) => norm(g + wallVisual[i])).sort((a, b) => a - b);
    gaps.forEach((g, k) => {
      const next = gaps[(k + 1) % gaps.length] + (k === gaps.length - 1 ? 360 : 0);
      arc(ctx, r, g + GAP_HALF, next - GAP_HALF, 13, INK);
    });
    for (const g of gaps) {
      const [gx, gy] = polar(r, g);
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(rad(g + 90));
      ctx.beginPath(); ctx.moveTo(-13, 8); ctx.lineTo(0, -9); ctx.lineTo(13, 8);
      ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = TEAL; ctx.stroke();
      ctx.restore();
    }
    const arrowAt = norm(gaps[0] + 70);
    const [ax, ay] = polar(r, arrowAt);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(rad(arrowAt + (wall.dir > 0 ? 90 : -90)));
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(9, 7); ctx.lineTo(-9, 7); ctx.closePath();
    ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  });

  // Spokes: hedges block, thorns block and cost time.
  maze.spokes.forEach((list, t) => {
    for (const spoke of list) {
      const r1 = OUTER - tw * t - 3, r2 = OUTER - tw * (t + 1) + 3;
      const [x1, y1] = polar(r1, spoke.angle), [x2, y2] = polar(r2, spoke.angle);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.strokeStyle = spoke.thorn ? CORAL : '#40916c'; ctx.stroke();
      const [mx, my] = polar((r1 + r2) / 2, spoke.angle);
      ctx.beginPath(); ctx.arc(mx, my, 6, 0, 7);
      ctx.fillStyle = spoke.thorn ? '#ffd166' : '#95d5b2'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    }
  });

  // Stars waiting in far segments.
  for (const s of maze.stars) {
    if (s.taken) continue;
    const [x, y] = polar(trackRadius(s.track, tracks), s.angle);
    star(ctx, x, y, 15, GOLD);
  }

  // The golden EXIT sun at the centre, pulsing so it is findable at any size.
  const pulse = 1 + Math.sin(state.now / 280) * 0.06;
  ctx.beginPath(); ctx.arc(CX, CY, CENTRE * pulse, 0, 7);
  ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  for (let k = 0; k < 12; k++) {
    const [x1, y1] = polar(CENTRE * pulse + 3, k * 30);
    const [x2, y2] = polar(CENTRE * pulse + 15, k * 30);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.strokeStyle = '#f4a261'; ctx.stroke();
  }
  ctx.fillStyle = INK; ctx.font = '900 25px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('EXIT', CX, CY + 9);

  // The coral marble, eased between tracks while crossing.
  const pr = OUTER - tw * (player.visualTrack + 0.5);
  const [px, py] = polar(pr, player.angle);
  ctx.beginPath(); ctx.arc(px, py + 4, 19, 0, 7); ctx.fillStyle = 'rgba(20,33,61,.25)'; ctx.fill();
  ctx.beginPath(); ctx.arc(px, py, 19, 0, 7);
  ctx.fillStyle = CORAL; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(px - 6, py - 7, 6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(px - 6, py + 2, 4.6, 0, 7); ctx.arc(px + 7, py + 2, 4.6, 0, 7); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(px - 6, py + 3, 2.3, 0, 7); ctx.arc(px + 7, py + 3, 2.3, 0, 7); ctx.fill();
}
