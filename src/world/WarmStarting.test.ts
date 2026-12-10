import { Vec3 } from '../math/Vec3'
import { Quaternion } from '../math/Quaternion'
import { Body } from '../objects/Body'
import { Box } from '../shapes/Box'
import { Plane } from '../shapes/Plane'
import { Sphere } from '../shapes/Sphere'
import { World } from './World'
import { WarmStartCache } from './WarmStartCache'
import { SAPBroadphase } from '../collision/SAPBroadphase'
import { Material } from '../material/Material'
import { ContactMaterial } from '../material/ContactMaterial'
import { ContactEquation } from '../equations/ContactEquation'
import { FrictionEquation } from '../equations/FrictionEquation'
import { GSSolver } from '../solver/GSSolver'

function addGround(world: World, normal = new Vec3(0, 1, 0), material?: Material): Body {
  const ground = new Body({ mass: 0, shape: new Plane(), material })
  ground.quaternion.setFromVectors(new Vec3(0, 0, 1), normal)
  world.addBody(ground)
  return ground
}

/** The demolition example's block: 40 kg, 1.2 x 0.5 x 0.7 m. */
function block(position: Vec3, yaw = 0): Body {
  const b = new Body({ mass: 40, shape: new Box(new Vec3(0.6, 0.25, 0.35)), position })
  b.quaternion.setFromEuler(0, yaw, 0)
  return b
}

/** `rings` rings of 15 blocks in a brick bond (the demolition example's tower), at 120 Hz with sleeping. */
function tower(rings: number, warmStarting: boolean, offset = 0) {
  const world = new World({ gravity: new Vec3(0, -9.82, 0), warmStarting, allowSleep: true })
  world.broadphase = new SAPBroadphase(world)
  world.defaultContactMaterial.friction = 0.5
  addGround(world)
  const perRing = 15,
    radius = 3.2,
    h = 0.5,
    depth = 0.7
  const length = 2 * (radius - depth / 2) * Math.tan(Math.PI / perRing) * 0.98
  const blocks: Body[] = []
  for (let r = 0; r < rings; r++) {
    for (let i = 0; i < perRing; i++) {
      const a = ((i + (r % 2) * 0.5) / perRing) * Math.PI * 2 + offset
      const b = new Body({
        mass: 40,
        shape: new Box(new Vec3(length / 2, h / 2, depth / 2)),
        position: new Vec3(Math.cos(a) * radius, h / 2 + r * h, Math.sin(a) * radius),
      })
      b.quaternion.setFromEuler(0, -a + Math.PI / 2, 0)
      b.sleepSpeedLimit = 0.1
      world.addBody(b)
      blocks.push(b)
    }
  }
  return { world, blocks }
}

describe('warm starting: settling', () => {
  test('a 12-ring tower of 180 blocks is asleep within 4 s (cold: over 80 blocks awake at 2 s)', () => {
    // two placements (turned by 0.1 rad): the settling is chaotic, the difference is not
    for (const offset of [0, 0.1]) {
      const awake = (warm: boolean, seconds: number) => {
        const { world, blocks } = tower(12, warm, offset)
        const counts: number[] = []
        for (let i = 1; i <= 120 * seconds; i++) {
          world.step(1 / 120)
          if (i % 240 === 0) counts.push(blocks.filter((b) => b.sleepState !== Body.SLEEPING).length)
        }
        return counts
      }
      const on = awake(true, 4)
      expect(on[0]).toBeLessThanOrEqual(15)
      expect(on[1]).toBeLessThanOrEqual(2)
      expect(awake(false, 2)[0]).toBeGreaterThan(50)
    }
  }, 60000)

  test('columns jitter no more than without warm starting (at 0.85 they did, up to 10 times)', () => {
    const jitter = (warmStarting: boolean, n: number, cube: boolean) => {
      const world = new World({ gravity: new Vec3(0, -9.82, 0), warmStarting })
      world.defaultContactMaterial.friction = 0.5
      addGround(world)
      const bodies: Body[] = []
      for (let i = 0; i < n; i++) {
        const b = cube
          ? new Body({ mass: 1, shape: new Box(new Vec3(0.5, 0.5, 0.5)), position: new Vec3(0, 0.5 + i, 0) })
          : block(new Vec3(0, 0.25 + 0.5 * i, 0))
        world.addBody(b)
        bodies.push(b)
      }
      for (let i = 0; i < 360; i++) world.step(1 / 120)
      let sum = 0
      for (let i = 0; i < 120; i++) {
        world.step(1 / 120)
        for (const b of bodies) sum += b.velocity.length()
      }
      return sum / 120 / n // mean speed over the 4th second
    }
    // 5 cubes: 0.0053 m/s (0.0068 cold, 0.050 at 0.85); 10 blocks: 0.015 (0.013 cold, 0.125 at 0.85)
    expect(jitter(true, 5, true)).toBeLessThan(0.02)
    expect(jitter(false, 5, true)).toBeLessThan(0.02)
    expect(jitter(true, 10, false)).toBeLessThan(0.03)
    expect(jitter(false, 10, false)).toBeLessThan(0.03)
  })

  test('a box resting on a 30 degree slope (mu 1.2) stays put, in any orientation', () => {
    for (const yaw of [0, 0.3, 0.6, 0.9, 1.2]) {
      const world = new World({ gravity: new Vec3(0, -9.82, 0) })
      const m = new Material()
      world.addContactMaterial(new ContactMaterial(m, m, { friction: 1.2, restitution: 0 }))
      const normal = new Vec3(-Math.sin(Math.PI / 6), Math.cos(Math.PI / 6), 0)
      addGround(world, normal, m)
      const box = new Body({ mass: 1, shape: new Box(new Vec3(0.5, 0.25, 0.5)), material: m })
      box.quaternion.setFromVectors(new Vec3(0, 1, 0), normal)
      box.quaternion.mult(new Body().quaternion.setFromEuler(0, yaw, 0), box.quaternion)
      normal.scale(0.25, box.position)
      world.addBody(box)
      const start = box.position.clone()
      for (let i = 0; i < 360; i++) world.step(1 / 120)
      const at3s = box.position.clone()
      for (let i = 0; i < 120; i++) world.step(1 / 120)
      // a few millimetres of creep in 4 s, as without warm starting. At yaw 0 and 0.3 a corner leaves the slope and
      // comes back (a contact exists only while the shapes overlap: see the README) and the box rocks in a cycle of
      // about 0.4 s, up to 0.05 m/s: its speed at one step says nothing, its drift over the last second does
      expect(box.position.distanceTo(start)).toBeLessThan(0.006)
      expect(box.position.distanceTo(at3s)).toBeLessThan(0.001)
    }
  })
})

describe('warm starting: what is carried', () => {
  /** A sphere that does not roll resting on a 30 degree slope with mu 0.8: one contact point. */
  function sphereOnSlope(opts: ConstructorParameters<typeof World>[0] = {}) {
    const world = new World({ gravity: new Vec3(0, -9.82, 0), ...opts })
    const m = new Material()
    world.addContactMaterial(new ContactMaterial(m, m, { friction: 0.8, restitution: 0 }))
    const normal = new Vec3(-Math.sin(Math.PI / 6), Math.cos(Math.PI / 6), 0)
    addGround(world, normal, m)
    const ball = new Body({ mass: 1, shape: new Sphere(0.5), material: m, fixedRotation: true })
    normal.scale(0.5, ball.position)
    world.addBody(ball)
    for (let i = 0; i < 120; i++) world.step(1 / 120)
    return { world, ball }
  }

  test("a contact and its friction start from 0.7 of the last step's impulse", () => {
    const { world, ball } = sphereOnSlope()
    const before = [world.contacts[0], ...world.frictionEquations].map((e) => e.multiplier / 120)
    world.step(1 / 120)
    const now = [world.contacts[0], ...world.frictionEquations].map((e) => e.warmStartImpulse)
    expect(now.length).toBe(3)
    // the weight's share along the normal and down the slope, as impulses over the step
    expect(Math.abs(before[0] - (9.82 * Math.cos(Math.PI / 6)) / 120)).toBeLessThan(1e-4)
    for (let i = 0; i < 3; i++) expect(now[i]).toBeCloseTo(0.7 * before[i], 8)
    expect(Math.abs(now[1]) + Math.abs(now[2])).toBeGreaterThan(0.01)
    expect(ball.velocity.length()).toBeLessThan(1e-4)
  })

  test('nothing is carried with warmStarting off, or with a threshold no contact meets', () => {
    for (const opts of [{ warmStarting: false }, { warmStartingThreshold: 0 }]) {
      const { world } = sphereOnSlope(opts)
      world.step(1 / 120)
      for (const e of [...world.contacts, ...world.frictionEquations]) expect(e.warmStartImpulse).toBe(0)
    }
  })

  test("several friction points of a pair start from 0 (their impulses are not unique), the contacts don't", () => {
    const world = new World({ gravity: new Vec3(0, -9.82, 0) })
    addGround(world)
    const box = block(new Vec3(0, 0.25, 0))
    world.addBody(box)
    for (let i = 0; i < 121; i++) world.step(1 / 120)
    expect(world.contacts.length).toBe(4)
    for (const c of world.contacts) expect(c.warmStartImpulse).toBeGreaterThan(0)
    for (const f of world.frictionEquations) expect(f.warmStartImpulse).toBe(0)
  })

  test("the averaged friction of enableFrictionReduction is carried (it is the pair's only friction)", () => {
    const world = new World({ gravity: new Vec3(0, -9.82, 0) })
    world.narrowphase.enableFrictionReduction = true
    world.defaultContactMaterial.friction = 0.3
    addGround(world)
    const box = block(new Vec3(0, 0.25, 0))
    box.fixedRotation = true
    box.updateMassProperties()
    world.addBody(box)
    for (let i = 0; i < 60; i++) world.step(1 / 120)
    // sliding slowly: the friction is mu g m, against the motion
    box.velocity.set(0.6, 0, 0)
    world.step(1 / 120)
    const last = world.frictionEquations.map((f) => f.multiplier / 120)
    world.step(1 / 120)
    expect(world.frictionEquations.length).toBe(2)
    const t = world.frictionEquations.map((f) => f.warmStartImpulse)
    for (let i = 0; i < 2; i++) expect(t[i]).toBeCloseTo(0.7 * last[i], 6)
    // the carried friction impulse is the friction force over the step: mu m g / 120
    const carried = new Vec3()
    world.frictionEquations.forEach((f, i) => carried.addScaledVector(t[i], f.t, carried))
    expect(carried.length()).toBeCloseTo((0.7 * 0.3 * 40 * 9.82) / 120, 3)
  })

  test('bodies sharing one shape carry what bodies with their own shapes carry', () => {
    const impulses = (shared: boolean) => {
      const world = new World({ gravity: new Vec3(0, -9.82, 0) })
      world.defaultContactMaterial.friction = 0.8
      const normal = new Vec3(-Math.sin(Math.PI / 6), Math.cos(Math.PI / 6), 0)
      addGround(world, normal)
      const shape = new Sphere(0.5)
      for (let i = 0; i < 3; i++) {
        const ball = new Body({ mass: 1, shape: shared ? shape : new Sphere(0.5), fixedRotation: true })
        normal.scale(0.5, ball.position)
        ball.position.z += 2 * i
        world.addBody(ball)
      }
      for (let i = 0; i < 121; i++) world.step(1 / 120)
      return [...world.contacts, ...world.frictionEquations].map((e) => e.warmStartImpulse)
    }
    const own = impulses(false)
    expect(own.length).toBe(9)
    expect(own.filter((i) => Math.abs(i) > 0.01).length).toBe(6) // 3 contacts, 3 frictions down the slope
    expect(impulses(true)).toEqual(own)
  })

  test('a pair that drops from several friction points to one starts that friction from 0', () => {
    const world = new World({ gravity: new Vec3(0, -9.82, 0) })
    world.defaultContactMaterial.friction = 1.2
    const normal = new Vec3(-Math.sin(Math.PI / 6), Math.cos(Math.PI / 6), 0)
    addGround(world, normal)
    const box = new Body({ mass: 1, shape: new Box(new Vec3(0.5, 0.25, 0.5)) })
    box.quaternion.setFromVectors(new Vec3(0, 1, 0), normal)
    box.quaternion.mult(new Body().quaternion.setFromEuler(0, 0.6, 0), box.quaternion)
    normal.scale(0.25, box.position)
    world.addBody(box)
    for (let i = 0; i < 120; i++) world.step(1 / 120)
    expect(world.contacts.length).toBe(4)
    expect(world.frictionEquations.some((f) => Math.abs(f.multiplier) > 0.1)).toBe(true)
    // tip the box about one corner: the other three leave the slope, that corner stays where it was on both bodies
    const corner = box.position.vadd(world.contacts[0].rj)
    const d = box.position.vsub(corner)
    d.vsub(normal.scale(d.dot(normal)), d)
    const tip = new Quaternion().setFromAxisAngle(normal.cross(d).unit(), -0.05)
    tip.vmult(box.position.vsub(corner), box.position).vadd(corner, box.position)
    tip.mult(box.quaternion, box.quaternion)
    world.step(1 / 120)
    expect(world.contacts.length).toBe(1)
    expect(world.contacts[0].warmStartImpulse).toBeGreaterThan(0)
    for (const f of world.frictionEquations) expect(f.warmStartImpulse).toBe(0)
  })
})

describe('warm starting: correctness', () => {
  test('a box sliding to a stop follows Coulomb: v^2 / (2 mu g)', () => {
    for (const reduce of [false, true]) {
      const world = new World({ gravity: new Vec3(0, -10, 0) })
      world.narrowphase.enableFrictionReduction = reduce
      world.defaultContactMaterial.friction = 0.3
      addGround(world)
      const box = block(new Vec3(0, 0.25, 0))
      box.fixedRotation = true
      box.updateMassProperties()
      world.addBody(box)
      for (let i = 0; i < 60; i++) world.step(1 / 120)
      box.velocity.set(3, 0, 0)
      const x0 = box.position.x
      let t = 0
      while (box.velocity.x > 1e-3 && t < 240) {
        world.step(1 / 120)
        t++
      }
      // 3 m/s at 3 m/s^2: stops after 1 s and 1.5 m
      expect(t / 120).toBeCloseTo(1, 1)
      expect(box.position.x - x0).toBeCloseTo(1.5, 1)
    }
  })

  test('deterministic: two identical runs give identical states', () => {
    const run = () => {
      const { world, blocks } = tower(4, true)
      // knock it with a ball
      const ball = new Body({ mass: 200, shape: new Sphere(0.5), position: new Vec3(-8, 1.2, 0.3) })
      ball.velocity.set(12, 0, 0)
      world.addBody(ball)
      for (let i = 0; i < 240; i++) world.step(1 / 120)
      return blocks.flatMap((b) => [
        ...b.position.toArray(),
        b.quaternion.x,
        b.quaternion.y,
        b.quaternion.z,
        b.quaternion.w,
      ])
    }
    const a = run()
    const b = run()
    expect(a.some((x, i) => x !== b[i])).toBe(false)
  })

  test('warmStarting off is the cold solver, step for step', () => {
    const run = (opts: ConstructorParameters<typeof World>[0]) => {
      const world = new World({ gravity: new Vec3(0, -9.82, 0), ...opts })
      addGround(world)
      const blocks = [0, 1, 2].map((i) => block(new Vec3(0.1 * i, 0.25 + 0.5 * i, 0), 0.2 * i))
      blocks.forEach((b) => world.addBody(b))
      for (let i = 0; i < 120; i++) world.step(1 / 120)
      return blocks.flatMap((b) => b.position.toArray())
    }
    const off = run({ warmStarting: false })
    expect(run({ warmStartingThreshold: 0 })).toEqual(off)
    expect(run({ warmStartingFactor: 0 })).toEqual(off)
    expect(run({})).not.toEqual(off)
  })

  test('no stale impulses: a box lifted off the ground and dropped, or moved along it, starts cold', () => {
    const world = new World({ gravity: new Vec3(0, -9.82, 0) })
    addGround(world)
    const box = block(new Vec3(0, 0.25, 0))
    world.addBody(box)
    for (let i = 0; i < 120; i++) world.step(1 / 120)
    expect(world.contacts[0].warmStartImpulse).toBeGreaterThan(0)

    // lifted 5 cm: it falls back in about 0.1 s
    box.position.y += 0.05
    let steps = 0
    do {
      world.step(1 / 120)
      steps++
    } while (world.contacts.length === 0 && steps < 60)
    expect(steps).toBeGreaterThan(5)
    expect(world.contacts.length).toBeGreaterThan(0)
    for (const c of world.contacts) expect(c.warmStartImpulse).toBe(0)

    // settled again, then moved 10 cm along the ground in one step: still touching, other points
    for (let i = 0; i < 120; i++) world.step(1 / 120)
    expect(world.contacts.every((c) => c.warmStartImpulse > 0)).toBe(true)
    box.position.x += 0.1
    world.step(1 / 120)
    expect(world.contacts.length).toBe(4)
    for (const c of world.contacts) expect(c.warmStartImpulse).toBe(0)
  })
})

describe('WarmStartCache', () => {
  function pair(bi: Body, bj: Body, n: Vec3, ri: Vec3, rj: Vec3) {
    const c = new ContactEquation(bi, bj)
    c.si = bi.shapes[0]
    c.sj = bj.shapes[0]
    c.ni.copy(n)
    c.ri.copy(ri)
    c.rj.copy(rj)
    const f1 = new FrictionEquation(bi, bj)
    const f2 = new FrictionEquation(bi, bj)
    for (const f of [f1, f2]) {
      f.contactEquations.push(c)
      f.ri.copy(ri)
      f.rj.copy(rj)
    }
    n.tangents(f1.t, f2.t)
    return { c, f: [f1, f2] }
  }

  test('matches a pair the broadphase gives the other way round, and flips its friction', () => {
    const a = new Body({ mass: 1, shape: new Sphere(1) })
    const b = new Body({ mass: 1, shape: new Sphere(1), position: new Vec3(0, 2, 0) })
    const cache = new WarmStartCache()
    const dt = 1 / 60
    // step 1: a is bi, the normal points from a to b
    const s1 = pair(a, b, new Vec3(0, 1, 0), new Vec3(0, 1, 0), new Vec3(0, -1, 0))
    cache.apply([s1.c], s1.f, dt, 0, 1, 0.02)
    s1.c.multiplier = 6
    s1.f[0].multiplier = 3
    s1.f[1].multiplier = -1.5
    cache.store([s1.c], s1.f, dt)
    const impulseOnB = s1.f[0].t.scale(3 * dt).vadd(s1.f[1].t.scale(-1.5 * dt))

    // step 2: b is bi
    const s2 = pair(b, a, new Vec3(0, -1, 0), new Vec3(0, -1, 0), new Vec3(0, 1, 0))
    cache.apply([s2.c], s2.f, dt, 1, 1, 0.02)
    expect(s2.c.warmStartImpulse).toBeCloseTo(6 * dt, 12)
    // the same impulse on b, now bi: the friction gives bi minus its lambda along t
    const onB = s2.f[0].t.scale(-s2.f[0].warmStartImpulse).vadd(s2.f[1].t.scale(-s2.f[1].warmStartImpulse))
    expect(onB.distanceTo(impulseOnB)).toBeLessThan(1e-12)
  })

  test('scales by the warm-start factor and by the ratio of the time steps (Box2D dtRatio)', () => {
    const a = new Body({ mass: 1, shape: new Sphere(1) })
    const b = new Body({ mass: 1, shape: new Sphere(1), position: new Vec3(0, 2, 0) })
    const cache = new WarmStartCache()
    const s1 = pair(a, b, new Vec3(0, 1, 0), new Vec3(0, 1, 0), new Vec3(0, -1, 0))
    cache.apply([s1.c], s1.f, 1 / 60, 0, 0.85, 0.02)
    s1.c.multiplier = 10
    cache.store([s1.c], s1.f, 1 / 60)
    const s2 = pair(a, b, new Vec3(0, 1, 0), new Vec3(0, 1, 0), new Vec3(0, -1, 0))
    cache.apply([s2.c], s2.f, 1 / 120, 1, 0.85, 0.02)
    // 10 N over 1/60 s, carried into a 1/120 s step: the same force
    expect(s2.c.warmStartImpulse).toBeCloseTo((0.85 * 10) / 120, 12)
  })

  test('a contact point that moved past the threshold on either body is a new contact', () => {
    const a = new Body({ mass: 1, shape: new Sphere(1) })
    const b = new Body({ mass: 1, shape: new Sphere(1), position: new Vec3(0, 2, 0) })
    const cache = new WarmStartCache()
    const dt = 1 / 60
    const s1 = pair(a, b, new Vec3(0, 1, 0), new Vec3(0, 1, 0), new Vec3(0, -1, 0))
    cache.apply([s1.c], s1.f, dt, 0, 1, 0.02)
    s1.c.multiplier = 1
    cache.store([s1.c], s1.f, dt)
    // 0.02 x the radius 1: 2 cm on b only
    const s2 = pair(a, b, new Vec3(0, 1, 0), new Vec3(0, 1, 0), new Vec3(0.021, -1, 0))
    cache.apply([s2.c], s2.f, dt, 1, 1, 0.02)
    expect(s2.c.warmStartImpulse).toBe(0)
  })
})

describe('GSSolver: warm start', () => {
  test('starts from warmStartImpulse clamped to the bounds, Coulomb friction by the warm-started contact', () => {
    const world = new World()
    const a = new Body({ mass: 0, shape: new Plane() })
    const b = new Body({ mass: 1, shape: new Sphere(1) })
    world.addBody(a)
    world.addBody(b)
    const c = new ContactEquation(a, b, 20)
    c.ni.set(0, 1, 0)
    c.rj.set(0, -1, 0)
    c.warmStartImpulse = 1 // 60 N over the step, capped at 20 N
    const f = new FrictionEquation(a, b)
    f.contactEquations.push(c)
    f.frictionCoefficient = 0.5
    f.rj.set(0, -1, 0)
    f.t.set(1, 0, 0)
    f.warmStartImpulse = 1 // capped at mu times the contact's 20 N
    const solver = new GSSolver()
    solver.iterations = 0
    solver.addEquation(c)
    solver.addEquation(f)
    solver.solve(1 / 60, world)
    expect(c.multiplier).toBeCloseTo(20, 10)
    expect(f.multiplier).toBeCloseTo(10, 10)
    // and the bodies got it: 20 N s/60 up, 10 N s/60 along x on the 1 kg ball
    expect(b.velocity.y).toBeCloseTo(20 / 60, 10)
    expect(b.velocity.x).toBeCloseTo(10 / 60, 10)
  })
})
