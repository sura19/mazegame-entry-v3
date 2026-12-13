// minimap.js — the exploration chart: rings fill teal where the marble has rolled,
// gaps show as green ticks, the marble is a coral dot, EXIT gold at the centre.
import { norm } from './rings.js';
import { BINS } from './player.js';

export function drawMinimap(ctx, state) {
  const { maze, player } = state;
  const cx = 220, cy = 56, outer = 50, centre = 9;
  const tw = (outer - centre) / maze.tracks;
  const rad = (d) => (d * Math.PI) / 180;
  ctx.clearRect(0, 0, 440, 112);
  for (let t = 0; t < maze.tracks; t++) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer - tw * (t + 0.5), 0, 7);
    ctx.lineWidth = tw - 2; ctx.strokeStyle = '#f1e2bd'; ctx.stroke();
  }
  for (const key of player.explored) {
    const t = Math.floor(key / BINS), bin = key % BINS;
    ctx.beginPath();
    ctx.arc(cx, cy, outer - tw * (t + 0.5), rad(bin * 15), rad(bin * 15 + 15));
    ctx.lineWidth = tw - 2; ctx.strokeStyle = '#2a9d8f'; ctx.stroke();
  }
  maze.walls.forEach((wall, i) => {
    const r = outer - tw * (i + 1);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#14213d'; ctx.stroke();
    for (const g of wall.gaps) {
      const a = rad(norm(g + wall.offset));
      ctx.beginPath();
      ctx.moveTo(cx + (r - 5) * Math.cos(a), cy + (r - 5) * Math.sin(a));
      ctx.lineTo(cx + (r + 5) * Math.cos(a), cy + (r + 5) * Math.sin(a));
      ctx.lineWidth = 4; ctx.strokeStyle = '#2a9d8f'; ctx.stroke();
    }
  });
  ctx.beginPath(); ctx.arc(cx, cy, centre, 0, 7);
  ctx.fillStyle = '#ffb703'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#14213d'; ctx.stroke();
  const pr = outer - tw * (player.track + 0.5), pa = rad(player.angle);
  ctx.beginPath();
  ctx.arc(cx + pr * Math.cos(pa), cy + pr * Math.sin(pa), 6, 0, 7);
  ctx.fillStyle = '#e63946'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#14213d'; ctx.stroke();
}
