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
uses, run as a small portfolio. The first search is on the cube itself. The other two rotate the
cube so that its R-L and F-B axes lie on U-D, which makes the phase-1 goal subgroup
`<U,D,R2,L2,F2,B2>` a different subgroup of the original cube; each rotation gets its own node
budget and the shortest verified answer wins. This matters because a cube's shortest solution may
pass through one phase-1 subgroup without passing through the others: on a fresh ten-cube set the
default axis alone answers 19-20 moves, while the rotations find 15, 16 and 18 for cubes the default
misses. Searches are cut off once a 16-move answer is in hand.

Measured with the kit's tools on a freshly drawn set (`/tmp/rb_new`, true par): score 812,156,
10/10 solved, about 47 s wall. Practice set: 689,073, identical bytes over two runs.
