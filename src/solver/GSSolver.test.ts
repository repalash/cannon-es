import { Vec3 } from '../math/Vec3'
import { Body } from '../objects/Body'
import { Sphere } from '../shapes/Sphere'
import { Plane } from '../shapes/Plane'
import { World } from '../world/World'
import { PointToPointConstraint } from '../constraints/PointToPointConstraint'
import { Material } from '../material/Material'
import { ContactMaterial } from '../material/ContactMaterial'

/** A body hanging from a static one by a point constraint whose maxForce is `maxForce` N. Returns how far it fell. */
function hang(maxForce: number, mass: number, hz: number): number {
  const world = new World({ gravity: new Vec3(0, -10, 0) })
  const anchor = new Body({ mass: 0 })
  const body = new Body({ mass, shape: new Sphere(0.1), position: new Vec3(0, -1, 0) })
  world.addBody(anchor)
  world.addBody(body)
  world.addConstraint(new PointToPointConstraint(anchor, new Vec3(0, -1, 0), body, new Vec3(0, 0, 0), maxForce))
  for (let i = 0; i < hz; i++) world.step(1 / hz) // 1 s
  return -1 - body.position.y
}

describe('GSSolver: equation bounds are forces (N), not impulses per step', () => {
  test('a joint holds a weight below its maxForce', () => {
    expect(hang(150, 10, 60)).toBeLessThan(0.01)
    expect(hang(150, 10, 240)).toBeLessThan(0.01)
  })

  test('a joint does not hold a weight above its maxForce, at any step rate', () => {
    // 100 N of weight on a 50 N joint: the body falls with (100 - 50) / 10 = 5 m/s^2, 2.5 m in 1 s
    for (const hz of [60, 120, 240]) {
      const fell = hang(50, 10, hz)
      expect(fell).toBeGreaterThan(2.2)
      expect(fell).toBeLessThan(2.8)
    }
  })

  test('the reported multiplier is the force', () => {
    const world = new World({ gravity: new Vec3(0, -10, 0) })
    const anchor = new Body({ mass: 0 })
    const body = new Body({ mass: 10, shape: new Sphere(0.1), position: new Vec3(0, -1, 0) })
    world.addBody(anchor)
    world.addBody(body)
    const c = new PointToPointConstraint(anchor, new Vec3(0, -1, 0), body, new Vec3(0, 0, 0))
    world.addConstraint(c)
    for (let i = 0; i < 120; i++) world.step(1 / 120)
    const fy = c.equations.reduce((s, e) => s + Math.abs(e.multiplier), 0)
    expect(fy).toBeGreaterThan(95)
    expect(fy).toBeLessThan(105)
  })

  test('contacts are unbounded by default: a very heavy body rests on the ground', () => {
    const world = new World({ gravity: new Vec3(0, -10, 0) })
    // contacts are springs (SPOOK) of this stiffness, in N/m: stiff enough to sink 1e-5 m under this weight
    world.defaultContactMaterial.contactEquationStiffness = 1e12
    const ground = new Body({ mass: 0, shape: new Plane() })
    ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
    // 1e7 N of weight, ten times the old 1e6 default cap
    const body = new Body({ mass: 1e6, shape: new Sphere(0.5), position: new Vec3(0, 0.5, 0) })
    world.addBody(ground)
    world.addBody(body)
    for (let i = 0; i < 120; i++) world.step(1 / 120)
    expect(body.position.y).toBeGreaterThan(0.45)
  })
})

/** A sphere (one contact point) sliding at 4 m/s on the ground with friction `mu`; returns its speed after 0.25 s. */
function slide(mu: number, hz: number): number {
  const world = new World({ gravity: new Vec3(0, -10, 0) })
  const m = new Material()
  world.addContactMaterial(new ContactMaterial(m, m, { friction: mu, restitution: 0 }))
  const ground = new Body({ mass: 0, shape: new Plane(), material: m })
  ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
  const ball = new Body({
    mass: 1,
    shape: new Sphere(0.5),
    position: new Vec3(0, 0.5, 0),
    material: m,
    fixedRotation: true,
  })
  world.addBody(ground)
  world.addBody(ball)
  for (let i = 0; i < hz / 4; i++) world.step(1 / hz) // settle
  ball.velocity.set(4, 0, 0)
  for (let i = 0; i < hz / 4; i++) world.step(1 / hz)
  return ball.velocity.x
}

describe('GSSolver: friction is a force', () => {
  test('a sphere decelerates with mu g, at any step rate', () => {
    for (const hz of [60, 120, 240]) {
      // mu 0.2: 2 m/s^2, 0.5 m/s lost in 0.25 s
      expect(slide(0.2, hz)).toBeCloseTo(3.5, 1)
      // mu 0.01: 0.025 m/s lost (it was mu x the step rate: stopped at 120 Hz)
      expect(slide(0.01, hz)).toBeGreaterThan(3.95)
    }
  })
})
