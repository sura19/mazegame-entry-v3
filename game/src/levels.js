// levels.js — three ring mazes, each harder for a stated reason the HUD repeats.
export const LEVELS = [
  {
    name: 'First Turn', tracks: 5, turnEvery: 4.0, gaps: 2, hedges: 2, thorns: 1,
    brakes: 2, nudges: 3, par: 45,
    note: 'Five rings, two gaps in every wall, rings turn every 4s. Learn to wait for a gap — or nudge it to you.',
  },
  {
    name: 'Counterweight', tracks: 6, turnEvery: 3.2, gaps: 2, hedges: 3, thorns: 2,
    brakes: 2, nudges: 3, par: 65,
    note: 'Six rings turning every 3.2s in opposite directions, more hedges splitting each ring into segments.',
  },
  {
    name: 'Grand Orrery', tracks: 7, turnEvery: 2.6, gaps: 1, hedges: 3, thorns: 3,
    brakes: 3, nudges: 4, par: 90,
    note: 'Seven rings, one gap per wall, a turn every 2.6s. Brakes and nudges stop being optional.',
  },
];
