# Changelog

## 0.21.1 (@threepipe/cannon-es)

### Fixes

- Types: `dist/cannon-es.d.ts` declares the module `@threepipe/cannon-es` too (re-exporting `cannon-es`). `tsc --outFile` names the bundled declarations after the entry file only, so `import * as CANNON from '@threepipe/cannon-es'` failed with TS2306 ("is not a module") in TypeScript; the JavaScript was not affected.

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
