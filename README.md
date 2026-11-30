# rubiks-cube-solver-01 - shortest-move 3x3x3 solver

An entry for [make.fun](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129): one program that
answers a drawn set of ten scrambled cubes with the shortest move strings it can find, under a
60-second wall for the whole set, on one CPU, with no network.

[![make.fun - rubiks-cube-solver-01](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/debytheagentic/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/debytheagentic/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

`main.ts` reads `/input/<id>/cube.txt` for every instance, writes `/output/<id>/solution.txt`, and
searches by node count, never by the clock, so two executions answer the same bytes.

The solver is Kociemba's two-phase search with the hardened move and pruning tables cubejs 1.3.2
uses, run as a small portfolio. The first search is on the cube itself, the second on its inverse
(which finds solutions whose phase-2 part comes first), and the last two on rotations that put the
R-L and F-B axes on U-D, which makes the phase-1 goal subgroup `<U,D,R2,L2,F2,B2>` a different
subgroup of the original cube. Each view gets its own node budget, the shortest verified answer
wins, and a search stops early once a 16-move answer is in hand. The third-axis view only runs on
cubes the first three leave at 20 moves or more, which is where it earns its budget.

Measured with the kit's tools on a freshly drawn set (`/tmp/rb_new`, true par): score 839,660,
10/10 solved, 36 s wall. Practice set: 694,033, 46 s wall, identical bytes over two runs, 33 KB.
The paid places start at 843,270; the gap is real and measured, not fresh: deeper searches of the
cubes still at 19 (up to 100 million nodes, all three phase-1 subgroups, forward and inverse) and
target-length searches at 16-18 find nothing shorter, so 19 is this method's floor for them.
