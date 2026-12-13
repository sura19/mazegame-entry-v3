// hud.js — side panel: turn countdown, level note, timed/counted run stats, messages.
import { exploredPct } from './player.js';

export const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
const $ = (id) => document.getElementById(id);

export function updateHud(state) {
  const { level, maze, player } = state;
  const frozen = state.frozenFor > 0;
  $('turn-box').classList.toggle('frozen', frozen);
  $('turn-label').textContent = frozen
    ? `⏸ RINGS FROZEN — ${Math.ceil(state.frozenFor)}s`
    : `↻ RINGS TURN IN ${Math.ceil(state.turnIn)}s`;
  $('turn-note').textContent = frozen
    ? 'brake holding: cross now, gaps cannot move'
    : 'every gap shifts one step — plan your crossing';
  $('turn-fill').style.width = `${frozen
    ? (state.frozenFor / 5) * 100
    : (state.turnIn / level.turnEvery) * 100}%`;
  $('level-name').textContent = `Level ${state.levelIndex + 1} · ${level.name}`;
  $('level-note').textContent = level.note;
  const stars = maze.stars.filter((s) => s.taken).length;
  $('stats').innerHTML = [
    ['TIME', fmtTime(state.elapsed)], ['STEPS', player.steps],
    ['EXPLORED', `${exploredPct(player, maze.tracks)}%`],
    ['STARS', `${stars}/3`], ['PAR', fmtTime(level.par)],
  ].map(([k, v]) => `<div class="stat"><span>${k}</span><b>${v}</b></div>`).join('');
  $('brake-n').textContent = `×${state.brakes}`;
  $('nudge-n').textContent = `×${state.nudges}`;
  $('brake').disabled = state.brakes <= 0 || frozen;
  $('nudge').disabled = state.nudges <= 0;
}

export function showMessage(text) { $('message').textContent = text; }
export function showBanner(text, ms = 1100) {
  const b = $('banner');
  b.textContent = text; b.hidden = false;
  clearTimeout(showBanner.timer);
  showBanner.timer = setTimeout(() => { b.hidden = true; }, ms);
}
