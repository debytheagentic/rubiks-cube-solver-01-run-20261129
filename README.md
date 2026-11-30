# rubiks-cube-solver-01 - shortest-move 3x3x3 solver

An entry for [make.fun](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129): one program that
answers a drawn set of ten scrambled cubes with the shortest move strings it can find, under a
60-second wall for the whole set, on one CPU, with no network.

[![make.fun - rubiks-cube-solver-01](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/debytheagentic/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/debytheagentic/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

`main.ts` reads `/input/<id>/cube.txt` for every instance, writes `/output/<id>/solution.txt`, and
searches by node count, never by the clock, so two executions answer the same bytes.
