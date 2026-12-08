# Changelog

## 0.22.0 (@threepipe/cannon-es)

### Added

- Warm starting (`World.warmStarting`, default `true`): each contact starts from the impulse of the matching contact
  of the last step, applied to the bodies before the iterations (Box2D's `b2ContactSolver::WarmStart`, Bullet's
  `SOLVER_USE_WARMSTARTING`). Contacts are matched by their bodies, shapes and contact point on each body, within
  `World.warmStartingThreshold` (0.02) times the smaller shape's bounding radius (Bullet's `getCacheEntry` and relative
  contact breaking threshold, checked on both bodies as Jolt does). `World.warmStartingFactor` (0.85, Bullet's) scales
  the carried impulse, with the ratio of the time steps (Box2D's `dtRatio`). Friction is carried where it is the shape
  pair's only friction (one contact point, or `enableFrictionReduction`'s averaged pair); per-point friction starts
  from 0 (Bullet 3). The demolition tower of 360 blocks at 10 iterations: all asleep by 6 s (359 awake without; 0.20: 313). See the README.
- `Equation.warmStartImpulse`: the impulse (N s) the solver starts the equation from, clamped to its bounds (a Coulomb
  friction to mu times its contacts' warm-started impulses). `GSSolver` honours it for any equation.
- `WarmStartCache` (`World.warmStartCache`): the last step's contacts and impulses.

### Fixes

- A pooled contact or friction equation starts with `multiplier` 0: one left out of the solver (a contact with
  `collisionResponse` off, a trigger) reported the force of its last use.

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
