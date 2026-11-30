// Rubik's cube solver for rubiks-cube-solver-01: Kociemba's two-phase search (coordinates, move and pruning tables as
// cubejs 1.3.2 builds them; MIT, see NOTICE) plus a portfolio over the three axis subgroups. The three phase-1 goal
// subgroups (<U,D,R2,L2,F2,B2>, <U2,D2,R,L,F2,B2>, <U2,D2,R2,L2,F,B>) are reached by rotating the cube, so a cube
// whose optimal solution passes through a different axis than the default gets a chance to be solved short. Every
// search is bounded by node counts, never the clock, so a run is a pure function of its input.
//
//   initTables()                                   builds the tables once (~3 s)
//   solve(cube, {maxLength, nodes, first})         two-phase search, shortest found within maxLength and nodes
//   solveCube(facelets, budgets)                   portfolio over rotations, shortest verified solution

import { BASIC, Cube } from './cube.mjs';

// ---------------------------------------------------------------- coordinates (cubejs's Include)

const Cnk = (n, k) => {
  if (n < k) return 0;
  if (k > n / 2) k = n - k;
  let s = 1;
  for (let i = n, j = 1; i !== n - k; i--, j++) { s *= i; s /= j; }
  return s;
};
const factorial = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const rotateLeft = (a, l, r) => { const t = a[l]; for (let i = l; i < r; i++) a[i] = a[i + 1]; a[r] = t; };
const rotateRight = (a, l, r) => { const t = a[r]; for (let i = r; i > l; i--) a[i] = a[i - 1]; a[l] = t; };

function permutationIndex(corners, start, end, fromEnd = false) {
  const maxOur = end - start;
  const maxB = factorial(maxOur + 1);
  const maxAll = corners ? 7 : 11;
  const name = corners ? 'cp' : 'ep';
  const our = new Array(maxOur + 1).fill(0);
  return {
    set(cube, index) {
      for (let i = 0; i <= maxOur; i++) our[i] = i + start;
      let b = index % maxB;
      let a = (index / maxB) | 0;
      const perm = cube[name];
      for (let i = 0; i <= maxAll; i++) perm[i] = -1;
      for (let j = 1; j <= maxOur; j++) {
        let k = b % (j + 1);
        b = (b / (j + 1)) | 0;
        while (k > 0) { rotateRight(our, 0, j); k--; }
      }
      let x = maxOur;
      if (fromEnd) {
        for (let j = 0; j <= maxAll; j++) {
          const c = Cnk(maxAll - j, x + 1);
          if (a - c >= 0) { perm[j] = our[maxOur - x]; a -= c; x--; }
        }
      } else {
        for (let j = maxAll; j >= 0; j--) {
          const c = Cnk(j, x + 1);
          if (a - c >= 0) { perm[j] = our[x]; a -= c; x--; }
        }
      }
      return cube;
    },
    get(cube) {
      const perm = cube[name];
      for (let i = 0; i <= maxOur; i++) our[i] = -1;
      let a = 0, b = 0, x = 0;
      if (fromEnd) {
        for (let j = maxAll; j >= 0; j--) {
          if (start <= perm[j] && perm[j] <= end) { a += Cnk(maxAll - j, x + 1); our[maxOur - x] = perm[j]; x++; }
        }
      } else {
        for (let j = 0; j <= maxAll; j++) {
          if (start <= perm[j] && perm[j] <= end) { a += Cnk(j, x + 1); our[x] = perm[j]; x++; }
        }
      }
      for (let j = maxOur; j >= 0; j--) {
        let k = 0;
        while (our[j] !== start + j) { rotateLeft(our, 0, j); k++; }
        b = (j + 1) * b + k;
      }
      return a * maxB + b;
    },
  };
}

const COORD = {
  twist: {
    set(cube, twist) {
      let parity = 0;
      for (let i = 6; i >= 0; i--) { const ori = twist % 3; twist = (twist / 3) | 0; cube.co[i] = ori; parity += ori; }
      cube.co[7] = (3 - (parity % 3)) % 3;
      return cube;
    },
    get(cube) { let v = 0; for (let i = 0; i <= 6; i++) v = 3 * v + cube.co[i]; return v; },
  },
  flip: {
    set(cube, flip) {
      let parity = 0;
      for (let i = 10; i >= 0; i--) { const ori = flip % 2; flip = (flip / 2) | 0; cube.eo[i] = ori; parity += ori; }
      cube.eo[11] = (2 - (parity % 2)) % 2;
      return cube;
    },
    get(cube) { let v = 0; for (let i = 0; i <= 10; i++) v = 2 * v + cube.eo[i]; return v; },
  },
  URFtoDLF: permutationIndex(true, 0, 5),
  URtoUL: permutationIndex(false, 0, 2),
  UBtoDF: permutationIndex(false, 3, 5),
  URtoDF: permutationIndex(false, 0, 5),
  FRtoBR: permutationIndex(false, 8, 11, true),
};

const cornerParity = (cube) => {
  let s = 0;
  for (let i = 7; i >= 1; i--) for (let j = i - 1; j >= 0; j--) if (cube.cp[j] > cube.cp[i]) s++;
  return s % 2;
};

// ---------------------------------------------------------------- tables

const N_TWIST = 2187, N_FLIP = 2048, N_FRtoBR = 11880, N_SLICE1 = 495, N_SLICE2 = 24;
const N_URFtoDLF = 20160, N_URtoDF = 20160, N_URtoUL = 1320, N_UBtoDF = 1320, N_PARITY = 2;

// Phase 2's moves: U, U2, U', R2, F2, D, D2, D', L2, B2.
const MOVES2 = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
const IN_MOVES2 = new Uint8Array(18);
for (const m of MOVES2) IN_MOVES2[m] = 1;
const PARITY_MOVE = new Uint8Array(36);
{
  const p = [
    [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1],
    [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
  ];
  for (let s = 0; s < 2; s++) for (let m = 0; m < 18; m++) PARITY_MOVE[s * 18 + m] = p[s][m];
}
// Moves allowed after a move of face f (no face twice running, opposite faces only in the order U D, R L, F B).
const NEXT1 = Array.from({ length: 7 }, (_, last) => {
  const out = [];
  for (let face = 0; face < 6; face++) if (last === 6 || (face !== last && face !== last - 3)) for (let p = 0; p < 3; p++) out.push(face * 3 + p);
  return Int8Array.from(out);
});
const NEXT2 = Array.from({ length: 7 }, (_, last) =>
  Int8Array.from(MOVES2.filter((m) => last === 6 || (((m / 3) | 0) !== last && ((m / 3) | 0) !== last - 3))));

const T = {};

function moveTable(corners, coord, size) {
  const table = new Int32Array(size * 18);
  const cube = new Cube();
  const apply = corners ? 'cornerMultiply' : 'edgeMultiply';
  for (let i = 0; i < size; i++) {
    COORD[coord].set(cube, i);
    for (let j = 0; j < 6; j++) {
      for (let k = 0; k < 3; k++) { cube[apply](BASIC[j]); table[i * 18 + j * 3 + k] = COORD[coord].get(cube); }
      cube[apply](BASIC[j]);
    }
  }
  return table;
}

function pruningTable(size, moves, next) {
  const table = new Uint8Array(size).fill(255);
  table[0] = 0;
  let done = 1;
  for (let depth = 0; done < size; depth++) {
    for (let i = 0; i < size; i++) {
      if (table[i] !== depth) continue;
      for (let k = 0; k < moves.length; k++) {
        const j = next(i, moves[k]);
        if (table[j] === 255) { table[j] = depth + 1; done++; }
      }
    }
  }
  return table;
}

export function initTables() {
  if (T.ready) return;
  T.twist = moveTable(true, 'twist', N_TWIST);
  T.flip = moveTable(false, 'flip', N_FLIP);
  T.FRtoBR = moveTable(false, 'FRtoBR', N_FRtoBR);
  T.URFtoDLF = moveTable(true, 'URFtoDLF', N_URFtoDLF);
  T.URtoDF = moveTable(false, 'URtoDF', N_URtoDF);
  T.URtoUL = moveTable(false, 'URtoUL', N_URtoUL);
  T.UBtoDF = moveTable(false, 'UBtoDF', N_UBtoDF);
  T.merge = new Int32Array(336 * 336);
  const a = new Cube();
  const b = new Cube();
  for (let x = 0; x < 336; x++) {
    for (let y = 0; y < 336; y++) {
      COORD.URtoUL.set(a, x);
      COORD.UBtoDF.set(b, y);
      let v = 0;
      for (let i = 0; i < 8; i++) {
        if (a.ep[i] !== -1) {
          if (b.ep[i] !== -1) { v = -1; break; }
          b.ep[i] = a.ep[i];
        }
      }
      T.merge[x * 336 + y] = v === -1 ? -1 : COORD.URtoDF.get(b);
    }
  }
  const all = Array.from({ length: 18 }, (_, m) => m);
  T.sliceTwist = pruningTable(N_SLICE1 * N_TWIST, all, (i, m) => {
    const slice = i % N_SLICE1;
    const twist = (i / N_SLICE1) | 0;
    return T.twist[twist * 18 + m] * N_SLICE1 + ((T.FRtoBR[slice * 24 * 18 + m] / 24) | 0);
  });
  T.sliceFlip = pruningTable(N_SLICE1 * N_FLIP, all, (i, m) => {
    const slice = i % N_SLICE1;
    const flip = (i / N_SLICE1) | 0;
    return T.flip[flip * 18 + m] * N_SLICE1 + ((T.FRtoBR[slice * 24 * 18 + m] / 24) | 0);
  });
  T.slice = new Int16Array(N_SLICE1 * 18);
  for (let s = 0; s < N_SLICE1; s++) for (let m = 0; m < 18; m++) T.slice[s * 18 + m] = (T.FRtoBR[s * 24 * 18 + m] / 24) | 0;
  T.sliceURFtoDLFParity = pruningTable(N_SLICE2 * N_URFtoDLF * N_PARITY, MOVES2, (i, m) => {
    const parity = i % 2;
    const slice = ((i / 2) | 0) % N_SLICE2;
    const c = ((i / 2 / N_SLICE2) | 0);
    return (T.URFtoDLF[c * 18 + m] * N_SLICE2 + T.FRtoBR[slice * 18 + m]) * 2 + PARITY_MOVE[parity * 18 + m];
  });
  T.sliceURtoDFParity = pruningTable(N_SLICE2 * N_URtoDF * N_PARITY, MOVES2, (i, m) => {
    const parity = i % 2;
    const slice = ((i / 2) | 0) % N_SLICE2;
    const c = ((i / 2 / N_SLICE2) | 0);
    return (T.URtoDF[c * 18 + m] * N_SLICE2 + T.FRtoBR[slice * 18 + m]) * 2 + PARITY_MOVE[parity * 18 + m];
  });
  T.ready = true;
}

// ---------------------------------------------------------------- search

/**
 * Shortest two-phase solution `cube` has within `maxLength` moves and `nodes` search nodes: phase 1 by iterative
 * deepening on its length to the subgroup <U, D, R2, F2, L2, B2>, then phase 2 inside the moves left. Best-so-far
 * pruning (`depth + h >= bestLen`) is admissible, so this finds at least what an unpruned search would. With
 * `stopAt`, the search stops as soon as a solution of that length or shorter is found.
 */
export function solve(cube, { maxLength = 22, nodes = Infinity, first = false, stopAt = 0 } = {}) {
  const flip0 = COORD.flip.get(cube);
  const twist0 = COORD.twist.get(cube);
  const frtobr0 = COORD.FRtoBR.get(cube);
  const slice0 = (frtobr0 / 24) | 0;
  const parity0 = cornerParity(cube);
  const urftodlf0 = COORD.URFtoDLF.get(cube);
  const urtoul0 = COORD.URtoUL.get(cube);
  const ubtodf0 = COORD.UBtoDF.get(cube);

  const path = new Int8Array(64);
  let best = null;
  let bestLen = maxLength + 1;
  let spent = 0;
  let stop = false;

  const sliceFlip = T.sliceFlip, sliceTwist = T.sliceTwist;
  const Tflip = T.flip, Ttwist = T.twist, TFR = T.FRtoBR, TSLICE = T.slice;
  const TURF = T.URFtoDLF, TURDF = T.URtoDF, TURUL = T.URtoUL, TUBDF = T.UBtoDF;
  const sURF = T.sliceURFtoDLFParity, sURDF = T.sliceURtoDFParity;
  const PM = PARITY_MOVE;

  const dist1 = (flip, twist, slice) => {
    const a = sliceFlip[N_SLICE1 * flip + slice];
    const b = sliceTwist[N_SLICE1 * twist + slice];
    return a > b ? a : b;
  };
  const dist2 = (urtodf, urftodlf, frtobr, parity) => {
    const a = sURDF[(N_SLICE2 * urtodf + frtobr) * 2 + parity];
    const b = sURF[(N_SLICE2 * urftodlf + frtobr) * 2 + parity];
    return a > b ? a : b;
  };

  function phase2(depth, togo, urtodf, urftodlf, frtobr, parity, last) {
    if (++spent > nodes) { stop = true; return false; }
    const dd = dist2(urtodf, urftodlf, frtobr, parity);
    if (togo === 0) return dd === 0;
    if (dd > togo) return false;
    if (depth + dd >= bestLen) return false;
    const next = NEXT2[last];
    for (let k = 0; k < next.length; k++) {
      const m = next[k];
      path[depth] = m;
      if (phase2(depth + 1, togo - 1, TURDF[urtodf * 18 + m], TURF[urftodlf * 18 + m], TFR[frtobr * 18 + m], PM[parity * 18 + m], (m / 3) | 0)) return true;
      if (stop) return false;
    }
    return false;
  }

  function startPhase2(d1) {
    let urftodlf = urftodlf0, frtobr = frtobr0, parity = parity0, urtoul = urtoul0, ubtodf = ubtodf0;
    for (let i = 0; i < d1; i++) {
      const m = path[i];
      urftodlf = TURF[urftodlf * 18 + m];
      frtobr = TFR[frtobr * 18 + m];
      parity = PM[parity * 18 + m];
      urtoul = TURUL[urtoul * 18 + m];
      ubtodf = TUBDF[ubtodf * 18 + m];
    }
    const urtodf = T.merge[urtoul * 336 + ubtodf];
    const last = d1 === 0 ? 6 : (path[d1 - 1] / 3) | 0;
    const d2min = dist2(urtodf, urftodlf, frtobr, parity);
    for (let d2 = d2min; d1 + d2 < bestLen; d2++) {
      if (phase2(d1, d2, urtodf, urftodlf, frtobr, parity, last)) {
        best = Array.from(path.subarray(0, d1 + d2));
        bestLen = d1 + d2;
        if (first || bestLen <= stopAt) stop = true;
        return;
      }
      if (stop) return;
    }
  }

  function phase1(depth, togo, flip, twist, slice, last) {
    if (++spent > nodes) { stop = true; return; }
    const d1v = dist1(flip, twist, slice);
    if (togo === 0) {
      if (d1v === 0 && (depth === 0 || !IN_MOVES2[path[depth - 1]])) startPhase2(depth);
      return;
    }
    if (d1v > togo) return;
    if (depth + d1v >= bestLen) return;
    const next = NEXT1[last];
    for (let k = 0; k < next.length; k++) {
      const m = next[k];
      path[depth] = m;
      phase1(depth + 1, togo - 1, Tflip[flip * 18 + m], Ttwist[twist * 18 + m], TSLICE[slice * 18 + m], (m / 3) | 0);
      if (stop) return;
    }
  }

  for (let d1 = 0; d1 < bestLen && !stop; d1++) phase1(0, d1, flip0, twist0, slice0, 6);
  return { moves: best, nodes: Math.min(spent, nodes) };
}

// ---------------------------------------------------------------- rotations
// A cube rotation is applied to the facelet string (stickers move, then colours are relabelled so centres read
// URFDLB again). The solver then searches the rotated cube; its moves are mapped back to the original faces.

const FacePos = (() => {
  const pos = new Array(54);
  const norm = new Array(54);
  const N = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
  const set = (face, n, x, y, z) => { pos[9 * face + n - 1] = [x, y, z]; norm[9 * face + n - 1] = N[face]; };
  for (let n = 1; n <= 9; n++) { const r = ((n - 1) / 3) | 0, c = (n - 1) % 3; set(0, n, c - 1, 1, r - 1); }
  for (let n = 1; n <= 9; n++) { const r = ((n - 1) / 3) | 0, c = (n - 1) % 3; set(1, n, 1, 1 - r, 1 - c); }
  for (let n = 1; n <= 9; n++) { const r = ((n - 1) / 3) | 0, c = (n - 1) % 3; set(2, n, c - 1, 1 - r, 1); }
  for (let n = 1; n <= 9; n++) { const r = ((n - 1) / 3) | 0, c = (n - 1) % 3; set(3, n, c - 1, -1, 1 - r); }
  for (let n = 1; n <= 9; n++) { const r = ((n - 1) / 3) | 0, c = (n - 1) % 3; set(4, n, -1, 1 - r, c - 1); }
  for (let n = 1; n <= 9; n++) { const r = ((n - 1) / 3) | 0, c = (n - 1) % 3; set(5, n, 1 - c, 1 - r, -1); }
  return { pos, norm };
})();
const FACES = 'URFDLB';
const normals = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
const faceletIndex = new Map();
for (let i = 0; i < 54; i++) faceletIndex.set(FacePos.pos[i].join(',') + '/' + FacePos.norm[i].join(','), i);

const applyM = (M, p) => [
  M[0][0] * p[0] + M[0][1] * p[1] + M[0][2] * p[2],
  M[1][0] * p[0] + M[1][1] * p[1] + M[1][2] * p[2],
  M[2][0] * p[0] + M[2][1] * p[1] + M[2][2] * p[2],
];
function rotationFromMatrix(M) {
  const perm = new Array(54);
  for (let i = 0; i < 54; i++) perm[i] = faceletIndex.get(applyM(M, FacePos.pos[i]).join(',') + '/' + applyM(M, FacePos.norm[i]).join(','));
  // faceMap[newFace] = oldFace; a turn of new face g is a turn of original face faceMap[g].
  const faceMap = new Array(6);
  for (let g = 0; g < 6; g++) {
    const e = normals[g];
    const old = [M[0][0] * e[0] + M[1][0] * e[1] + M[2][0] * e[2], M[0][1] * e[0] + M[1][1] * e[1] + M[2][1] * e[2], M[0][2] * e[0] + M[1][2] * e[1] + M[2][2] * e[2]];
    faceMap[g] = normals.findIndex((v) => v[0] === old[0] && v[1] === old[1] && v[2] === old[2]);
  }
  const relabel = new Array(6);
  for (let g = 0; g < 6; g++) relabel[faceMap[g]] = g;
  return { perm, faceMap, relabel };
}

// id and two rotations that put the R-L and F-B axes on U-D: the three distinct phase-1 subgroups.
const ROTATIONS = [
  { name: 'id', M: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  { name: 'x', M: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] },
  { name: 'z', M: [[0, -1, 0], [1, 0, 0], [0, 0, 1]] },
].map((r) => ({ name: r.name, ...rotationFromMatrix(r.M) }));

function rotateFacelets(s, rot) {
  const o = new Array(54);
  for (let i = 0; i < 54; i++) o[rot.perm[i]] = FACES[rot.relabel[FACES.indexOf(s[i])]];
  return o.join('');
}

// The inverse cube: a solution of it, reversed and inverted, solves the original. Its phase-1 subgroup is a different
// coset, so it finds short solutions the forward views miss.
function invertCube(c) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) { cp[c.cp[i]] = i; co[c.cp[i]] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { ep[c.ep[i]] = i; eo[c.ep[i]] = c.eo[i]; }
  return new Cube({ cp, co, ep, eo });
}

const mapMovesBack = (moves, faceMap, out) => {
  for (let i = 0; i < moves.length; i++) out[i] = faceMap[(moves[i] / 3) | 0] * 3 + (moves[i] % 3);
  return out;
};
const invertMove = (m) => m - (m % 3) + ((2 - (m % 3)) % 3);

const isSolvedBy = (cube, moves) => {
  const c = new Cube(cube);
  c.apply(moves);
  return c.isSolved();
};

// Views tried in order; budgets[i] bounds view i. A view is skipped once `stopAt` moves or fewer are in hand, and a
// view with `onlyAbove` is skipped unless the best so far is longer than that: the third axis only ever shortened
// cubes the first three views left at 20 or more, and skipping it elsewhere keeps the run inside the wall.
const VIEWS = [{ kind: 'id' }, { kind: 'inv' }, { kind: 'rot', r: 1 }, { kind: 'rot', r: 2, onlyAbove: 19 }];

/** The shortest verified solution found across the view portfolio within the node budgets. */
export function solveCube(facelets, { budgets, stopAt = 16 } = {}) {
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) return [];
  let best = null;
  const mapped = new Int8Array(64);
  for (let i = 0; i < VIEWS.length && i < budgets.length; i++) {
    if (best && best.length <= stopAt) break;
    if (best && VIEWS[i].onlyAbove !== undefined && best.length <= VIEWS[i].onlyAbove) continue;
    const view = VIEWS[i];
    let rc;
    if (view.kind === 'id') rc = cube;
    else if (view.kind === 'inv') rc = invertCube(cube);
    else {
      rc = Cube.fromFacelets(rotateFacelets(facelets, ROTATIONS[view.r]));
      if (rc === null) continue;
    }
    const r = solve(rc, { maxLength: 22, nodes: budgets[i], first: false, stopAt });
    if (!r.moves) continue;
    let cand;
    if (view.kind === 'id') cand = r.moves;
    else if (view.kind === 'inv') {
      const n = r.moves.length;
      cand = new Array(n);
      for (let j = 0; j < n; j++) cand[j] = invertMove(r.moves[n - 1 - j]);
    } else {
      mapMovesBack(r.moves, ROTATIONS[view.r].faceMap, mapped);
      cand = Array.from(mapped.subarray(0, r.moves.length));
    }
    if ((!best || cand.length < best.length) && isSolvedBy(cube, cand)) best = cand;
  }
  return best || [];
}
