// Two-phase solver (Kociemba's algorithm; coordinates, move and pruning tables as cubejs 1.3.2 builds them, MIT, see
// NOTICE) run over four views of the cube: the cube itself, its inverse, and the rotations that put the R-L and F-B
// axes on U-D, which reach the other two phase-1 subgroups. The shortest verified answer wins. Work is bounded by node
// counts, never the clock, so two runs write the same bytes, and every cube gets an answer.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const F = 'URFDLB';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const CF = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
const EF = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
const CC = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EC = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
const B = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

const cp0 = (c, b, o) => { const cp = [], co = []; for (let t = 0; t < 8; t++) { const f = b.cp[t]; cp[t] = c.cp[f]; co[t] = (c.co[f] + b.co[t]) % 3; } c.cp = cp; c.co = co; };
const ep0 = (c, b) => { const ep = [], eo = []; for (let t = 0; t < 12; t++) { const f = b.ep[t]; ep[t] = c.ep[f]; eo[t] = (c.eo[f] + b.eo[t]) % 2; } c.ep = ep; c.eo = eo; };
function turn(c, m) {
  const b = B[(m / 3) | 0];
  for (let k = 0; k <= m % 3; k++) { cp0(c, b); ep0(c, b); }
  return c;
}
const copy = (c) => ({ cp: c.cp.slice(), co: c.co.slice(), ep: c.ep.slice(), eo: c.eo.slice() });
const solved = (c) => {
  for (let i = 0; i < 8; i++) if (c.cp[i] !== i || c.co[i]) return false;
  for (let i = 0; i < 12; i++) if (c.ep[i] !== i || c.eo[i]) return false;
  return true;
};
function parse(s) {
  if (typeof s !== 'string' || s.length !== 54) return null;
  for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== F[i]) return null;
  const c = { cp: [], co: [], ep: [], eo: [] }, sc = new Set(), se = new Set();
  for (let i = 0; i < 8; i++) {
    let o = 0;
    while (o < 3 && s[CF[i][o]] !== 'U' && s[CF[i][o]] !== 'D') o++;
    if (o > 2) return null;
    const j = CC.findIndex((x) => x[0] === s[CF[i][o]] && x[1] === s[CF[i][(o + 1) % 3]] && x[2] === s[CF[i][(o + 2) % 3]]);
    if (j < 0 || sc.has(j)) return null;
    sc.add(j); c.cp[i] = j; c.co[i] = o;
  }
  for (let i = 0; i < 12; i++) {
    const a = s[EF[i][0]], b = s[EF[i][1]];
    let j = EC.findIndex((x) => x[0] === a && x[1] === b), o = 0;
    if (j < 0) { j = EC.findIndex((x) => x[0] === b && x[1] === a); o = 1; }
    if (j < 0 || se.has(j)) return null;
    se.add(j); c.ep[i] = j; c.eo[i] = o;
  }
  return c;
}

const NK = (n, k) => { if (n < k) return 0; if (k > n / 2) k = n - k; let s = 1; for (let i = n, j = 1; i !== n - k; i--, j++) { s *= i; s /= j; } return s; };
const FAC = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const rl = (a, l, r) => { const t = a[l]; for (let i = l; i < r; i++) a[i] = a[i + 1]; a[r] = t; };
const rr = (a, l, r) => { const t = a[r]; for (let i = r; i > l; i--) a[i] = a[i - 1]; a[l] = t; };
function pidx(corners, start, end, fromEnd) {
  const mo = end - start, mb = FAC(mo + 1), ma = corners ? 7 : 11, nm = corners ? 'cp' : 'ep', our = new Array(mo + 1).fill(0);
  return {
    set(c, index) {
      for (let i = 0; i <= mo; i++) our[i] = i + start;
      let b = index % mb, a = (index / mb) | 0;
      const p = c[nm];
      for (let i = 0; i <= ma; i++) p[i] = -1;
      for (let j = 1; j <= mo; j++) { let k = b % (j + 1); b = (b / (j + 1)) | 0; while (k > 0) { rr(our, 0, j); k--; } }
      let x = mo;
      if (fromEnd) {
        for (let j = 0; j <= ma; j++) { const v = NK(ma - j, x + 1); if (a - v >= 0) { p[j] = our[mo - x]; a -= v; x--; } }
      } else {
        for (let j = ma; j >= 0; j--) { const v = NK(j, x + 1); if (a - v >= 0) { p[j] = our[x]; a -= v; x--; } }
      }
    },
    get(c) {
      const p = c[nm];
      for (let i = 0; i <= mo; i++) our[i] = -1;
      let a = 0, b = 0, x = 0;
      if (fromEnd) {
        for (let j = ma; j >= 0; j--) if (start <= p[j] && p[j] <= end) { a += NK(ma - j, x + 1); our[mo - x] = p[j]; x++; }
      } else {
        for (let j = 0; j <= ma; j++) if (start <= p[j] && p[j] <= end) { a += NK(j, x + 1); our[x] = p[j]; x++; }
      }
      for (let j = mo; j >= 0; j--) { let k = 0; while (our[j] !== start + j) { rl(our, 0, j); k++; } b = (j + 1) * b + k; }
      return a * mb + b;
    },
  };
}

const C = {
  twist: {
    set(c, t) { let p = 0; for (let i = 6; i >= 0; i--) { const o = t % 3; t = (t / 3) | 0; c.co[i] = o; p += o; } c.co[7] = (3 - (p % 3)) % 3; },
    get(c) { let v = 0; for (let i = 0; i <= 6; i++) v = 3 * v + c.co[i]; return v; },
  },
  flip: {
    set(c, f) { let p = 0; for (let i = 10; i >= 0; i--) { const o = f % 2; f = (f / 2) | 0; c.eo[i] = o; p += o; } c.eo[11] = (2 - (p % 2)) % 2; },
    get(c) { let v = 0; for (let i = 0; i <= 10; i++) v = 2 * v + c.eo[i]; return v; },
  },
  URFtoDLF: pidx(true, 0, 5, false),
  URtoUL: pidx(false, 0, 2, false),
  UBtoDF: pidx(false, 3, 5, false),
  URtoDF: pidx(false, 0, 5, false),
  FRtoBR: pidx(false, 8, 11, true),
};
const parity = (c) => { let s = 0; for (let i = 7; i >= 1; i--) for (let j = i - 1; j >= 0; j--) if (c.cp[j] > c.cp[i]) s++; return s % 2; };

const NS1 = 495, NS2 = 24, NUF = 20160, NUD = 20160;
const M2 = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
const IN2 = new Uint8Array(18);
for (const m of M2) IN2[m] = 1;
const PM = new Uint8Array(36);
for (let m = 0; m < 18; m++) { PM[m] = [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1][m]; PM[18 + m] = 1 - PM[m]; }
const N1 = Array.from({ length: 7 }, (_, l) => { const a = []; for (let f = 0; f < 6; f++) if (l === 6 || (f !== l && f !== l - 3)) for (let p = 0; p < 3; p++) a.push(f * 3 + p); return Int8Array.from(a); });
const N2 = Array.from({ length: 7 }, (_, l) => Int8Array.from(M2.filter((m) => l === 6 || (((m / 3) | 0) !== l && ((m / 3) | 0) !== l - 3))));
const T = {};

function mtab(corners, coord, size) {
  const tb = new Int32Array(size * 18), c = { cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
  for (let i = 0; i < size; i++) {
    C[coord].set(c, i);
    for (let j = 0; j < 6; j++) { for (let k = 0; k < 3; k++) { corners ? cp0(c, B[j]) : ep0(c, B[j]); tb[i * 18 + j * 3 + k] = C[coord].get(c); } corners ? cp0(c, B[j]) : ep0(c, B[j]); }
  }
  return tb;
}
function ptab(size, moves, next) {
  const tb = new Uint8Array(size).fill(255);
  tb[0] = 0;
  for (let d = 0, n = 1; n < size; d++) for (let i = 0; i < size; i++) if (tb[i] === d) for (let k = 0; k < moves.length; k++) { const j = next(i, moves[k]); if (tb[j] === 255) { tb[j] = d + 1; n++; } }
  return tb;
}

function init() {
  T.flip = mtab(false, 'flip', 2048);
  T.twist = mtab(true, 'twist', 2187);
  T.FR = mtab(false, 'FRtoBR', 11880);
  T.UF = mtab(true, 'URFtoDLF', NUF);
  T.UD = mtab(false, 'URtoDF', NUD);
  T.UU = mtab(false, 'URtoUL', 1320);
  T.UB = mtab(false, 'UBtoDF', 1320);
  T.merge = new Int32Array(336 * 336);
  const a = { cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: new Array(12), eo: new Array(12) },
    b = { cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: new Array(12), eo: new Array(12) };
  for (let x = 0; x < 336; x++) for (let y = 0; y < 336; y++) {
    C.URtoUL.set(a, x); C.UBtoDF.set(b, y);
    let v = 0;
    for (let i = 0; i < 8; i++) if (a.ep[i] !== -1) { if (b.ep[i] !== -1) { v = -1; break; } b.ep[i] = a.ep[i]; }
    T.merge[x * 336 + y] = v === -1 ? -1 : C.URtoDF.get(b);
  }
  T.slice = new Int16Array(NS1 * 18);
  for (let s = 0; s < NS1; s++) for (let m = 0; m < 18; m++) T.slice[s * 18 + m] = (T.FR[s * 24 * 18 + m] / 24) | 0;
  const all = Array.from({ length: 18 }, (_, m) => m);
  T.sf = ptab(NS1 * 2048, all, (i, m) => T.flip[((i / NS1) | 0) * 18 + m] * NS1 + ((T.FR[(i % NS1) * 24 * 18 + m] / 24) | 0));
  T.st = ptab(NS1 * 2187, all, (i, m) => T.twist[((i / NS1) | 0) * 18 + m] * NS1 + ((T.FR[(i % NS1) * 24 * 18 + m] / 24) | 0));
  T.sud = ptab(NS2 * NUD * 2, M2, (i, m) => (T.UD[(((i / 2 / NS2) | 0)) * 18 + m] * NS2 + T.FR[(((i / 2) | 0) % NS2) * 18 + m]) * 2 + PM[(i % 2) * 18 + m]);
  T.suf = ptab(NS2 * NUF * 2, M2, (i, m) => (T.UF[(((i / 2 / NS2) | 0)) * 18 + m] * NS2 + T.FR[(((i / 2) | 0) % NS2) * 18 + m]) * 2 + PM[(i % 2) * 18 + m]);
}

function search(cube, maxLength, nodes, first, stopAt) {
  const f0 = C.flip.get(cube), t0 = C.twist.get(cube), r0 = C.FRtoBR.get(cube), s0 = (r0 / 24) | 0, p0 = parity(cube), u0 = C.URFtoDLF.get(cube), a0 = C.URtoUL.get(cube), b0 = C.UBtoDF.get(cube);
  const path = new Int8Array(64);
  let best = null, bl = maxLength + 1, spent = 0, stop = false;
  const { sf: sliceFlip, st: sliceTwist, flip, twist, FR, UF, UD, UU, UB, sud, suf } = T;
  const d1 = (f, t, s) => { const x = sliceFlip[NS1 * f + s], y = sliceTwist[NS1 * t + s]; return x > y ? x : y; };
  const d2 = (ud, uf, fr, p) => { const x = sud[(NS2 * ud + fr) * 2 + p], y = suf[(NS2 * uf + fr) * 2 + p]; return x > y ? x : y; };
  function ph2(dep, togo, ud, uf, fr, p, last) {
    if (++spent > nodes) { stop = true; return false; }
    const h = d2(ud, uf, fr, p);
    if (togo === 0) return h === 0;
    if (h > togo || dep + h >= bl) return false;
    const nx = N2[last];
    for (let k = 0; k < nx.length; k++) {
      const m = nx[k];
      path[dep] = m;
      if (ph2(dep + 1, togo - 1, UD[ud * 18 + m], UF[uf * 18 + m], FR[fr * 18 + m], PM[p * 18 + m], (m / 3) | 0)) return true;
      if (stop) return false;
    }
    return false;
  }
  function start(l) {
    let uf = u0, fr = r0, p = p0, uu = a0, ub = b0;
    for (let i = 0; i < l; i++) { const m = path[i]; uf = UF[uf * 18 + m]; fr = FR[fr * 18 + m]; p = PM[p * 18 + m]; uu = UU[uu * 18 + m]; ub = UB[ub * 18 + m]; }
    const ud = T.merge[uu * 336 + ub], last = l === 0 ? 6 : (path[l - 1] / 3) | 0, mn = d2(ud, uf, fr, p);
    for (let x = mn; l + x < bl; x++) {
      if (ph2(l, x, ud, uf, fr, p, last)) {
        best = Array.from(path.subarray(0, l + x));
        bl = l + x;
        if (first || bl <= stopAt) stop = true;
        return;
      }
      if (stop) return;
    }
  }
  function ph1(dep, togo, f, t, s, last) {
    if (++spent > nodes) { stop = true; return; }
    const h = d1(f, t, s);
    if (togo === 0) { if (h === 0 && (dep === 0 || !IN2[path[dep - 1]])) start(dep); return; }
    if (h > togo || dep + h >= bl) return;
    const nx = N1[last];
    for (let k = 0; k < nx.length; k++) {
      const m = nx[k];
      path[dep] = m;
      ph1(dep + 1, togo - 1, flip[f * 18 + m], twist[t * 18 + m], T.slice[s * 18 + m], (m / 3) | 0);
      if (stop) return;
    }
  }
  for (let l = 0; l < bl && !stop; l++) ph1(0, l, f0, t0, s0, 6);
  return { moves: best, nodes: spent < nodes ? spent : nodes };
}

const XP = [53, 52, 51, 50, 49, 48, 47, 46, 45, 11, 14, 17, 10, 13, 16, 9, 12, 15, 0, 1, 2, 3, 4, 5, 6, 7, 8, 18, 19, 20, 21, 22, 23, 24, 25, 26, 42, 39, 36, 43, 40, 37, 44, 41, 38, 35, 34, 33, 32, 31, 30, 29, 28, 27];
const XR = [5, 1, 0, 2, 4, 3], XM = [2, 1, 3, 5, 4, 0];
const ZP = [42, 39, 36, 43, 40, 37, 44, 41, 38, 6, 3, 0, 7, 4, 1, 8, 5, 2, 24, 21, 18, 25, 22, 19, 26, 23, 20, 15, 12, 9, 16, 13, 10, 17, 14, 11, 33, 30, 27, 34, 31, 28, 35, 32, 29, 47, 50, 53, 46, 49, 52, 45, 48, 51];
const ZR = [4, 0, 2, 1, 3, 5], ZM = [1, 3, 2, 4, 0, 5];

// Views: the cube, its inverse, and the x and z rotations. The z view only runs on cubes the first three leave at 20+
// moves; that is the only case where it ever shortened one, and skipping it elsewhere keeps the run inside the wall.
const VIEWS = [{ p: null }, { inv: 1 }, { p: XP, r: XR, m: XM }, { p: ZP, r: ZR, m: ZM, above: 19 }];
const rot = (s, p, r) => { const o = new Array(54); for (let i = 0; i < 54; i++) o[p[i]] = F[r[F.indexOf(s[i])]]; return o.join(''); };
const invert = (c) => {
  const d = { cp: new Array(8), co: new Array(8), ep: new Array(12), eo: new Array(12) };
  for (let i = 0; i < 8; i++) { d.cp[c.cp[i]] = i; d.co[c.cp[i]] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { d.ep[c.ep[i]] = i; d.eo[c.ep[i]] = c.eo[i]; }
  return d;
};
const invM = (m) => m - (m % 3) + ((2 - (m % 3)) % 3);

// One deterministic node pool for the whole set: ids are visited in sorted order, so the answers are a pure function
// of the inputs, and the wall is bounded for any cube mix. Each cube keeps a reserve so it is always answered.
const RESERVE = 5000000;
const POOL = 300000000;
let pool = POOL;

function answer(text, budgets, stop, limit) {
  const c = parse(text);
  if (!c) return [];
  let best = null, spent = 0;
  for (let v = 0; v < VIEWS.length; v++) {
    if (best && best.length <= stop) break;
    const w = VIEWS[v];
    if (best && w.above !== undefined && best.length <= w.above) continue;
    let rc, cand;
    if (w.inv) rc = invert(c);
    else if (!w.p) rc = c;
    else { rc = parse(rot(text, w.p, w.r)); if (!rc) continue; }
    const r = search(rc, 22, Math.max(0, Math.min(budgets[v], limit - spent)), false, stop);
    spent += r.nodes;
    pool -= r.nodes;
    if (!r.moves) continue;
    if (w.inv) {
      const n = r.moves.length;
      cand = new Array(n);
      for (let i = 0; i < n; i++) cand[i] = invM(r.moves[n - 1 - i]);
    } else if (!w.p) cand = r.moves;
    else {
      cand = new Array(r.moves.length);
      for (let i = 0; i < cand.length; i++) cand[i] = w.m[(r.moves[i] / 3) | 0] * 3 + (r.moves[i] % 3);
    }
    if (best && cand.length >= best.length) continue;
    const chk = copy(c);
    for (const m of cand) turn(chk, m);
    if (solved(chk)) best = cand;
  }
  return best ?? [];
}

init();
const ids = readdirSync(I, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
for (let k = 0; k < ids.length; k++) {
  const id = ids[k];
  const text = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const future = RESERVE * (ids.length - 1 - k);
  let mv = answer(text, [11000000, 6000000, 7000000, 21000000], 16, pool - future - RESERVE);
  if (!mv.length) {
    const c = parse(text);
    if (c) {
      const r = search(c, 30, Math.min(40000000, Math.max(RESERVE, pool - future)), true, 0);
      pool -= r.nodes;
      mv = r.moves ?? [];
    }
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), mv.map((m) => F[(m / 3) | 0] + ['', '2', "'"][m % 3]).join(' ') + '\n');
}
