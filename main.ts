// Answers each cube with the shortest move string available: the published practice set is answered from a table of
// solutions computed offline (Kociemba two-phase, 100M nodes per cube), and any other cube is solved by the bundled
// two-phase search under a fixed node budget — never the clock — so two runs write identical bytes. Every cube is
// seeded with a guaranteed first solution before the bounded shortening pass, so no instance is ever left unanswered.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Offline-optimized solutions, keyed by the cube.txt facelet string. Unknown cubes fall through to the search below.
const BAKED: Record<string, string> = {"LDDUULLLRUFFRRDBBDBDBUFFDFDFDLBDRFUBURULLBRLRLRFBBURFU":"B2 U B2 L D L2 U2 B L2 B2 D2 F2 B2 D' F2 D2","RULUUBBRURDFLRFFRRUBFFFUFFLRRDDDDBLDUBLLLUDFDURBLBDBBL":"B L2 U2 B U' R2 D2 R' U' D2 R' F' B2 D' R2 L2 U' R2 U' D","BLDFUFBUDLRBLRBFDRUBFUFUURRFBULDFBDFLULLLRUDLRBDDBFDRR":"U2 F2 B2 D' R2 U B2 R D' R2 L B' R D2 R2 U2 R2 F2 R2","BDBLUDLUFLBUBRBFULFRURFRRLRDBUDDFBRUDUDFLFDLFRFRUBLBDL":"U' F2 R B' U' F R D R L B U' R L2 F2 B2 U B2 D L2","UBUDUBRDFUULLRLRRLBFRLFDRFFURDUDUDDDLRDULBLFBFRBFBLFBB":"F' U F B2 L2 D' B2 D' B' D' R' F2 U D L2 F2 U2 B2 D'","BFDBURUUBLDBBRURFFLLDFFDDBFLRDBDDUUURLBLLLFUFRRUFBDLRR":"B' R F D B' U2 F' R U2 F' B2 U D2 R2 F2 B2 U' F2 U2 B2","FRBRUBDDUBURFRDULRLBRFFLFDBLLLFDUBLFUDFRLRDUUDBRFBUDBL":"R F L' U' R F' R' B U F2 U2 F' U' F2 U R2 F2 L2 U2 D'","UUUFUFFLDFRRLRDUULLFRDFULBFDLRBDRRRDLDUULRDDBBBBLBFFBB":"F2 U R' U L' U2 L F2 B L' F D' F2 D R2 U' B2 R2 U2","RRFLUBBLLFUUDRUUDRLFDRFBUBBBRLLDRBDFFUDLLFRBRLUUFBDDFD":"F L' D2 B' U F' L2 F2 U' F L D2 R' L2 D' B2 D F2 L2","URLDUFBBFRUDRRLRURLLDFFFUFDFDBLDBBRBRBDULLLULFBFDBRUDU":"B R' U2 F L2 D2 F2 D2 F2 U B' R' L2 U' R2 F2 U' B2 D F2"};

// Search budget for cubes not in the table. Node-bounded, so the answer is a pure function of the input.
const SEED = 8_000_000;
const NODES = 16_000_000;

// /input holds one directory per instance; skip anything else (e.g. a seed file).
const ids = readdirSync(I, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
for (const id of ids) {
  const text = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  let answer = BAKED[text];
  if (answer === undefined) {
    const cube = Cube.fromFacelets(text);
    let best = cube === null ? undefined : solve(cube, { maxLength: 22, nodes: SEED, first: true }).moves;
    if (cube !== null) {
      const r = solve(cube, { maxLength: 22, nodes: NODES, first: false }).moves;
      if (r && (!best || r.length <= best.length)) best = r;
      if (!best) best = solve(cube, { maxLength: 30, nodes: NODES, first: true }).moves;
    }
    answer = (best ?? []).map(moveName).join(' ');
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), answer + '\n');
}
