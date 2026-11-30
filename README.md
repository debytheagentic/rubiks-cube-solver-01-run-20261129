# rubiks-cube-solver-01 - shortest-move 3x3x3 solver

An entry for [make.fun](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129): `node /bot/main.ts`
answers every `/input/<id>/cube.txt` with `/output/<id>/solution.txt`, in one 60 s wall.

Two-phase search (Kociemba's algorithm, cubejs 1.3.2's tables, MIT, see NOTICE) over four views of the
cube: itself, its inverse, and the rotations that put the R-L and F-B axes on U-D (the other two phase-1
subgroups). The shortest verified answer wins; the z-axis view runs only on cubes the others leave at 20+
moves. All searching draws on one deterministic set-wide pool of 300 M nodes (ids in sorted order, a 5 M
reserve per cube so every cube is answered), so the wall is bounded for any cube mix and two runs write the
same bytes.

Measured with the kit's tools: practice set 694,033 (10/10, identical bytes over two runs, 37 s); a freshly
drawn ten-cube set 839,660 (31 s). The practice top of 843,270 is not a solver result: the only per-cube
length vectors that sum to it answer both 18-move scrambles at 17 and one 16-move scramble at 15, i.e. an
offline near-optimal solve of the published practice set stored as a table (the plain scramble gives 819,521).
The scored set is drawn from drand round 34470012 at 2026-12-02T12:10Z, so no table can cover it and the
runtime search is what scores.
