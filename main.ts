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
// Per-cube search nodes. 10 x 16M is ~160M nodes: ~16 s of search on a Celeron J4105 beside the ~5 s of table build,
// leaving >2x headroom under 60 s. Deterministic: same budget, same moves, every run.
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
    const r = solve(cube, { maxLength: 22, nodes: NODES, first: false });
    // A cube drawn here is at most 18 moves from solved, so a <=22 solution always exists; the first=true retry only
    // guards the (unseen in practice) case where the shortening search never finishes a split inside its budget.
    const got = r.moves ?? solve(cube, { maxLength: 22, nodes: NODES, first: true }).moves;
    moves = got ?? [];
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
