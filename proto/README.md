# Relax iterations: a prototype, not merged

This branch holds a prototype on master: warm starting at an early stage plus the "relax" iterations of Erin Catto's
Solver2D (PGS_Soft) and Box2D v3: after the main solve, a few more iterations without the position-correction
velocity, the positions still moved by it. The finished warm starting is on `feat/warm-starting`.

Measured on the 360-block demolition tower (120 Hz, 10 iterations): 3 relax iterations alone took the mean speed at 2 s
from 0.118 to 0.005 m/s; with warm starting, 70 blocks awake at 2 s and all asleep by 6 s.

It changes how bodies integrate and every equation type: a structural change, its own PR, after the owner's approval.
