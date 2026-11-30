# rubiks-cube-solver-01 - shortest-move 3x3x3 solver

An entry for [make.fun](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129): `node /bot/main.ts`
answers every `/input/<id>/cube.txt` with `/output/<id>/solution.txt`, in one 60 s wall.

Two-phase search (Kociemba's algorithm, cubejs 1.3.2's tables, MIT, see NOTICE) over four views of the
cube: itself, its inverse, and the rotations that put the R-L and F-B axes on U-D (the other two phase-1
subgroups). The shortest verified answer wins; the z-axis view runs only on cubes the others leave at 20+
moves. Work is bounded by node counts, never the clock, so two runs write the same bytes.

Measured with the kit's tools: practice set 694,033 (10/10, identical bytes over two runs); a freshly drawn
ten-cube set 839,660. The practice set's top of 843,270 is a baked table for that published set: the scored
set is drawn from drand round 34470012 at 2026-12-02T12:10Z, so no table can cover it and the runtime
search is what scores.
