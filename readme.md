# @threepipe/cannon-es

The [threepipe](https://threepipe.org) fork of [cannon-es](https://github.com/pmndrs/cannon-es) (0.20.0, the last
release, August 2022). The same API, with these fixes (see [CHANGELOG.md](CHANGELOG.md)):

- **Forces are in newtons.** The solver clamped each step's impulse with `minForce` / `maxForce`, so every cap acted
  `1 / dt` times stronger than its value (120x at 120 Hz): a constraint's `maxForce`, the hinge motor's, friction.
  Contacts are now unbounded by default (`ContactEquation` `maxForce` `Infinity`).
- **Coulomb friction.** Friction is at most `mu` times each contact's normal force, solved together (as Box2D and
  Bullet), not `mu * gravity * mass` per contact point: a box on four points no longer grips four times as hard, and
  friction follows the load (slopes, stacks, a body pressed down, no gravity). `World.frictionGravity` is deprecated
  and ignored. Its two directions are unit vectors (0.22): on a tilted contact friction was up to 56% weak.
- **Contact events that do not stop.** Pair keys no longer overflow once a body or shape id passes 32,767, and shape
  contact events no longer leave spurious body events for the next step.
- **Warm starting** (0.22). The solver starts each contact from the impulse it had in the last step, so its iterations
  add up over the steps: towers and piles carry their load down to the ground and settle sooner. See below.

```
npm install @threepipe/cannon-es
```

```js
import * as CANNON from '@threepipe/cannon-es'
```

Each fix has its own commit and tests, so it can go upstream on its own.

### Warm starting

cannon-es solved every step from zero: with the default 10 iterations a tall structure never carried its whole load
down to the bottom contacts, and Coulomb friction, bounded by those contact impulses, let the blocks creep. Now the
`GSSolver` starts each contact from the impulse of the same contact in the last step and applies it to the bodies
before the iterations (Box2D's `b2ContactSolver::WarmStart`, Bullet's `SOLVER_USE_WARMSTARTING`), clamped to the
equation's bounds (a friction to `mu` times its warm-started contacts).

```js
const world = new CANNON.World({
  warmStarting: true, // default
  warmStartingFactor: 0.7, // default: the share of the last impulse a contact starts from
  warmStartingThreshold: 0.02, // default: how far a contact point may move, x the smaller shape's bounding radius
})
```

- **Matching.** cannon-es makes its contacts again every step, without feature ids. A new contact is the old one of
  the same bodies and shapes whose contact point is within `warmStartingThreshold` times the smaller shape's bounding
  sphere radius on both bodies, in each body's frame, the nearest such (Bullet's `btPersistentManifold::getCacheEntry`
  with its relative contact breaking threshold, 0.02; checked on both bodies as Jolt's `ContactConstraintManager`
  does). Each old contact starts one new contact at most; a contact with no match starts from 0. A pair the broadphase
  gives the other way round (sweep and prune does) still matches. Deterministic: lookups by key, no iteration over a
  `Map`.
- **Factor.** `warmStartingFactor`, 0.7. Box2D and Jolt carry the whole impulse and Bullet 0.85
  (`m_warmstartingFactor`), but they keep the position correction out of it (a position solver) and their contact
  points persist. cannon-es's SPOOK impulses carry the correction, and its contact points come and go with the
  smallest tilt: at 1 all 360 blocks of the demolition tower below are still awake after 14 s, and at 0.85 columns of
  boxes jitter up to 10 times more than without warm starting. At 0.7 no scene below did worse than without. The
  impulse is also scaled by the ratio of the time steps (Box2D's `dtRatio`): it is a force times the step.
- **Friction** is carried where it is the only friction of the shape pair: one contact point, or the averaged pair of
  `narrowphase.enableFrictionReduction` (Jolt warm-starts one friction per manifold). A friction pair at each of
  several points (a box on its face: eight equations for three tangential degrees of freedom) has no unique impulses,
  and carried over it winds up to the Coulomb bounds (a column of 5 cubes jitters at 0.046 m/s carried, 0.005 not);
  it starts from 0, as Bullet 3 does with all friction.
- **Off.** `warmStarting: false` (or `warmStartingFactor: 0`) is the cold solver, step for step.

What it does, at 10 iterations. The demolition example's tower, 360 blocks of 40 kg on 24 rings, through
`@threepipe/cannon` (120 Hz, sleeping on), in Node, one run each (the settling is chaotic):

|                            | after 2 s: mean / max speed, awake | after 6 s         | after 14 s                |
| -------------------------- | ---------------------------------- | ----------------- | ------------------------- |
| `warmStarting: false`      | 0.117 / 0.34 m/s, 360 awake        | 0.161 / 0.44, 360 | 0.069 / 0.35, 343; 9 fell |
| **0.7** (default)          | 0.032 / 0.18 m/s, 329              | 0.120 / 0.44, 359 | 0.119 / 0.53, 358         |
| `warmStartingFactor: 0.85` | 0.091 / 0.25 m/s, 347              | 0.003 / 0.04, 132 | 0.045 / 0.13, 358         |
| `warmStartingFactor: 1`    | 0.087 / 0.26 m/s, 360              | 0.147 / 0.82, 360 | 0.106 / 0.26, 360         |

No factor puts it to sleep. Before 0.21.1 it slept by 6 s at 0.85: the blocks' inertia was a box of their world
bounding box (up to 1.8 times the true one), which steadied them; in a plain cannon-es run of the same tower the old
inertia has 6 blocks awake at 6 s, the true one 305.

Stacks in plain cannon-es (friction 0.5, no sleeping; the 12-ring tower with `SAPBroadphase` and sleeping): mean
speed over the 4th second, m/s.

|                   | 5 cubes | 10 cubes | 5 blocks | 10 blocks | pyramid of 8 | brick wall 8 x 6 | 12-ring tower (sleeping on): awake at 2 / 4 s |
| ----------------- | ------- | -------- | -------- | --------- | ------------ | ---------------- | --------------------------------------------- |
| without           | 0.0068  | 0.17     | 0.0040   | 0.013     | 0.026        | 0.061            | 88 / 147                                      |
| **0.7** (default) | 0.0053  | 0.13     | 0.0035   | 0.015     | 0.023        | 0.021            | 1 / 0                                         |
| 0.85              | 0.050   | 0.12     | 0.0019   | 0.125     | 0.015        | 0.036            | 6 / 0                                         |

It does little for a single column of boxes or a box on a box: their contact points appear and vanish every step
(a contact exists only while the shapes overlap), so there is little to carry. A box resting on a slope with its edges
along the slope rocks the same way: a corner leaves and comes back, and it creeps about 0.5 mm/s (no warm starting:
the same). For those, more `solver.iterations` still help (20 steadies the box).

---

## cannon-es

This is a maintained fork of [cannon.js](https://github.com/schteppe/cannon.js), originally created by Stefan Hedman [@schteppe](https://github.com/schteppe).

It's a type-safe flatbundle (esm and cjs) which allows for **tree shaking** and usage in modern environments.

These minor changes and improvements were also made:

- These PRs from the original repo were merged: [schteppe/cannon.js#433](https://github.com/schteppe/cannon.js/pull/433), [schteppe/cannon.js#430](https://github.com/schteppe/cannon.js/pull/430), [schteppe/cannon.js#418](https://github.com/schteppe/cannon.js/pull/418), [schteppe/cannon.js#360](https://github.com/schteppe/cannon.js/pull/360), [schteppe/cannon.js#265](https://github.com/schteppe/cannon.js/pull/265), [schteppe/cannon.js#392](https://github.com/schteppe/cannon.js/pull/392), [schteppe/cannon.js#424](https://github.com/schteppe/cannon.js/pull/424)
- The `ConvexPolyhedron` constructor now accepts an object instead of a list of arguments. [#6](https://github.com/pmndrs/cannon-es/pull/6)
- The `Cylinder` is now oriented on the Y axis. [#30](https://github.com/pmndrs/cannon-es/pull/30)
- The `type` property of the `Cylinder` is now equal to `Shape.types.CYLINDER`. [#59](https://github.com/pmndrs/cannon-es/pull/59)
- `Body.applyImpulse()` and `Body.applyForce()` are now relative to the center of the body instead of the center of the world [86b0444](https://github.com/schteppe/cannon.js/commit/86b0444c93356aeaa25dd1af795fa162574c6f4b)
- Sleeping bodies now wake up if a force or an impulse is applied to them [#61](https://github.com/pmndrs/cannon-es/pull/61)
- Added a property `World.hasActiveBodies: boolean` which will be false when all physics bodies are sleeping. This allows for invalidating frames when physics aren't active for increased performance.
- Add support for [Trigger bodies](https://pmndrs.github.io/cannon-es/examples/trigger). [#83](https://github.com/pmndrs/cannon-es/pull/83)
- Deprecated properties and methods have been removed.
- The [original cannon.js debugger](https://github.com/schteppe/cannon.js/blob/master/tools/threejs/CannonDebugRenderer.js), which shows the wireframes of each body, has been moved to its own repo [cannon-es-debugger](https://github.com/pmndrs/cannon-es-debugger).
- Added optional property `World.frictionGravity: Vec3` which can be set to customize the force used when computing the friction between two colliding bodies. If `undefined`, `World.gravity` will be used. This property is useful to enable friction in zero gravity. This addresses issue [#224](https://github.com/schteppe/cannon.js/issues/224) and follows the [pattern established for p2.js](https://github.com/schteppe/p2.js/blob/master/src/world/World.js#L88-L92).

If instead you're using three.js in a **React** environment with [react-three-fiber](https://github.com/pmndrs/react-three-fiber), check out [use-cannon](https://github.com/pmndrs/use-cannon)! It's a wrapper around cannon-es.

## Installation

```
yarn add cannon-es
```

## Usage

```js
import { World } from 'cannon-es'

// ...
```

or, if you're using webpack, you can import it like this while still taking advantage of tree shaking:

```js
import * as CANNON from 'cannon-es'

// ...
```

## [Documentation](https://pmndrs.github.io/cannon-es/docs/)

[![](screenshots/docs.png)](https://pmndrs.github.io/cannon-es/docs/)

## [Examples](https://pmndrs.github.io/cannon-es/)

[![](screenshots/examples.png)](https://pmndrs.github.io/cannon-es/)

#### TO DO:

- Fix Octree `as any` assertions, and remove `as any` type assertions wherever possible
- Remove use of defined assertion (!) where possible (profile performance to ensure no degradation)
- Convert to abstract classes where possible (Equation, Solver, etc.?)
- V-HACD support (https://github.com/pmndrs/use-cannon/issues/35#issuecomment-600188994)
- Explore performance enhancements:
  - https://github.com/RandyGaul/qu3e
  - https://github.com/RandyGaul/cute_headers
  - https://github.com/TheRohans/dapao/issues?q=is%3Aissue
  - https://github.com/swift502/Sketchbook/commits/master/src/lib/cannon/cannon.js
  - https://github.com/schteppe/cannon.js/pulls
