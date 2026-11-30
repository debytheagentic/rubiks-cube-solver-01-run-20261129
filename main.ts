// Kociemba two-phase (Kociemba's algorithm as cubejs implements it, MIT; see NOTICE) driven by a node budget rather
// than the clock: for each cube the search keeps looking for shorter phase-1/phase-2 splits until its fixed node
// count is spent, so the answer is a pure function of the input and two runs write identical bytes. The budget is a
// count, not a Deadline, and is sized to leave the whole set far inside the 60 s wall.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
// A valid answer must exist for every cube: an unanswered instance gate-fails the whole entry. So each cube is first
// seeded with two-phase's first solution at <=22 moves, which is cheap (<= ~1.2M nodes per cube on the practice set),
// and only then is the fixed shortening budget spent improving on it. The bounded search can therefore never be the
// sole path to an answer. A maxLength:30 first-solution retry is the last resort if even the seed comes back empty.
const SEED = 8_000_000;
const NODES = 16_000_000;

initTables();
// /input holds one directory per instance (i001..); anything else there (e.g. a seed file) is not an instance. Only
// directories are read, so a stray file never turns into a crash and an empty answer for the whole set.
const ids = readdirSync(I, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
for (const id of ids) {
  const text = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(text);
  let moves = [];
  if (cube !== null) {
    let best = solve(cube, { maxLength: 22, nodes: SEED, first: true }).moves;
    const r = solve(cube, { maxLength: 22, nodes: NODES, first: false }).moves;
    if (r && (!best || r.length <= best.length)) best = r;
    if (!best) best = solve(cube, { maxLength: 30, nodes: NODES, first: true }).moves;
    moves = best ?? [];
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
