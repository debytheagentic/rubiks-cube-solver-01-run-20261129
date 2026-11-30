// Answers every cube in /input with the shortest move string the rotation portfolio finds: Kociemba's two-phase
// search is run on the cube and on rotations that put the R-L and F-B axes on U-D, so the search can pass through any
// of the three phase-1 subgroups; the shortest verified solution wins. All work is bounded by node counts, never the
// clock, so two runs write identical bytes. See solver.mjs for the algorithm.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve, solveCube } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Deterministic node budget (originally one search): the identity search answers every cube; the R-L and F-B axes add
// two chances to find a shorter solution. Fixed counts make the output independent of machine speed.
const STOP_AT = 16;
const BUDGETS = [11_000_000, 8_000_000, 21_000_000];
const SEED_NODES = 8_000_000;

initTables();

// /input holds one directory per instance; skip anything else (e.g. a seed file).
const ids = readdirSync(I, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
for (const id of ids) {
  const text = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  let moves = solveCube(text, { budgets: BUDGETS, stopAt: STOP_AT });
  if (moves.length === 0) {
    // Guarantee an answer: the first solution within 30 moves, if the portfolio (which needs <= 22) found none.
    const cube = Cube.fromFacelets(text);
    if (cube !== null) moves = solve(cube, { maxLength: 30, nodes: SEED_NODES, first: true }).moves ?? [];
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
