# Changelog

## 0.22.0 (@threepipe/cannon-es)

### Added

- Warm starting (`World.warmStarting`, default `true`): each contact starts from the impulse of the matching contact
  of the last step, applied to the bodies before the iterations (Box2D's `b2ContactSolver::WarmStart`, Bullet's
  `SOLVER_USE_WARMSTARTING`). Contacts are matched by their bodies, shapes and contact point on each body, within
  `World.warmStartingThreshold` (0.02) times the smaller shape's bounding radius (Bullet's `getCacheEntry` and relative
  contact breaking threshold, checked on both bodies as Jolt does). `World.warmStartingFactor` (0.7; Bullet's 0.85 made columns of boxes jitter) scales
  the carried impulse, with the ratio of the time steps (Box2D's `dtRatio`). Friction is carried where it is the shape
  pair's only friction (one contact point, or `enableFrictionReduction`'s averaged pair); per-point friction starts
  from 0 (Bullet 3). A 12-ring tower of 180 blocks at 10 iterations: asleep within 4 s (86 to 88 blocks awake at 2 s without); the 360-block demolition tower: 132 awake at 6 s, mean speed 0.003 m/s (360 awake, 0.16 m/s without). See the README.
- `Equation.warmStartImpulse`: the impulse (N s) the solver starts the equation from, clamped to its bounds (a Coulomb
  friction to mu times its contacts' warm-started impulses). `GSSolver` honours it for any equation.
- `WarmStartCache` (`World.warmStartCache`): the last step's contacts and impulses.

### Fixes

- `Vec3.tangents` gives unit vectors. The first tangent, `n x (1,0,0)` (or `(0,1,0)`), was not normalized, and the
  second took its length. A contact's friction reached that share of `mu` times its normal force: `sqrt(1 - n.x^2)`,
  full on a level Y-up floor, 87% on a 30 degree slope tilted about Z, down to 44%. `ConeTwistConstraint`'s twist
  limit was off by the same, and `Quaternion.setFromVectors` of opposite vectors was not a unit quaternion.
- A pooled contact or friction equation starts with `multiplier` 0: one left out of the solver (a contact with
  `collisionResponse` off, a trigger) reported the force of its last use.

## 0.21.1 (@threepipe/cannon-es)

### Breaking (behaviour)

- `Body.updateMassProperties` takes the inertia from the shapes: the mass shared by their volumes (equally when none
  has one), each shape's inertia turned by its orientation and moved to the body's origin (parallel axis theorem),
  the sum diagonalized (a port of Bullet's `btMatrix3x3::diagonalize`). It was a box of the body's world bounding box,
  which ignored where the shapes were, changed with the body's rotation and missed the off-diagonal terms. Bodies with
  a plane or a heightfield keep the old approximation. It still updates the bounds (`aabb`).
- `ConvexPolyhedron.volume()` (and `Cylinder`) is the true volume, whatever the faces' winding; it was the bounding
  sphere's radius times 4π/3.
  `Trimesh.volume()` is the box of its bounding box, as its inertia.

### Added

- `Body.inertiaRotation`: the principal axes of `inertia` in the body frame; `updateInertiaWorld` uses them.
- `Body.centerOfMass`: the centre of mass in the body frame, from the shapes. `Body.shapeMassProperties()` computes
  it with the principal moments and axes.
- `Body.alignCenterOfMass()`: opt-in, moves the body's origin to its centre of mass (the body turns about its origin)
  without moving anything in the world: the shape offsets, the positions, the velocity, the torque so far and the
  pivots of the world's constraints on the body follow (a `Spring`'s anchors and a `RaycastVehicle`'s connection
  points are the caller's); `Body.centerOfMassOffset` adds up the moves. A second call moves nothing (exactly zero).

### Fixes

- `new Shape({collisionResponse: false})` keeps false (it was read as unset: the shape responded). The built-in
  shapes take no such option; set `shape.collisionResponse` on them.
- The `.d.ts` is one module (bundled by rollup-plugin-dts, with doc comments). `tsc --outFile` made ambient
  `declare module "cannon-es"` blocks, so `import ... from '@threepipe/cannon-es'` failed to type ("not a module").
  `SplitSolverNode` and `HeightfieldPillar` are exported from their modules, as the ambient blocks had them.

## 0.21.0 (@threepipe/cannon-es)

Forked from cannon-es 0.20.0.

### Breaking (behaviour)

- Equation bounds are forces: `GSSolver` clamps each step's impulse with `minForce * dt` / `maxForce * dt` (it used
  `minForce` / `maxForce`, 1/dt times too strong). A constraint's `maxForce`, `HingeConstraint`'s motor max force and
  `FrictionEquation`'s `slipForce` are in N. `ContactEquation`'s default `maxForce` is `Infinity` (was 1e6).
- Coulomb friction: a `FrictionEquation` has a `frictionCoefficient` and its `contactEquations`, and the solver bounds
  it by mu times their normal impulse each iteration (Box2D, Bullet). Narrowphase friction equations no longer take
  `mu * |gravity| * reducedMass` as their bound; `minForce` / `maxForce` default to unbounded. The World adds friction
  equations after the contacts.
- `World.frictionGravity` is deprecated and ignored (warns once when set).

### Fixes

- `OverlapKeeper` pair keys are `i * 2^26 + j`: the 16-bit packing overflowed past id 32,767 and the contact events
  stopped.
- `World.emitContactEvents` clears the shape pairs after the shape events: they reached the next step's body events
  as body ids (a `beginContact` / `endContact` with wrong or null bodies).

### Added

- `Equation.solverIndex`: the equation's index in the running solver.
