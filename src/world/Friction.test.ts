import { World } from './World'
import { Body } from '../objects/Body'
import { Box } from '../shapes/Box'
import { Sphere } from '../shapes/Sphere'
import { Plane } from '../shapes/Plane'
import { Vec3 } from '../math/Vec3'
import { Quaternion } from '../math/Quaternion'
import { Material } from '../material/Material'
import { ContactMaterial } from '../material/ContactMaterial'

describe('Vec3.tangents', () => {
  test('unit length and orthogonal, for any normal', () => {
    const normals = [
      new Vec3(0, 1, 0),
      new Vec3(1, 0, 0),
      new Vec3(0.3, 0.2, -0.9),
      new Vec3(-Math.sin(0.5), Math.cos(0.5), 0),
      new Vec3(5, 5, 0.1),
    ]
    for (const n of normals) {
      const t1 = new Vec3()
      const t2 = new Vec3()
      n.tangents(t1, t2)
      expect(t1.length()).toBeCloseTo(1, 12)
      expect(t2.length()).toBeCloseTo(1, 12)
      expect(t1.dot(t2)).toBeCloseTo(0, 12)
      expect(t1.dot(n)).toBeCloseTo(0, 12)
      expect(t2.dot(n)).toBeCloseTo(0, 12)
    }
  })

  test('Quaternion.setFromVectors of opposite vectors is a unit half turn', () => {
    const q = new Quaternion().setFromVectors(new Vec3(0.3, 0.2, -0.9).unit(), new Vec3(-0.3, -0.2, 0.9).unit())
    expect(Math.hypot(q.x, q.y, q.z, q.w)).toBeCloseTo(1, 12)
    const v = q.vmult(new Vec3(0.3, 0.2, -0.9).unit())
    expect(v.vsub(new Vec3(-0.3, -0.2, 0.9).unit()).length()).toBeLessThan(1e-9)
  })
})

describe('Coulomb friction on a slope', () => {
  /** A box sliding down a 30 degree slope (mu 0.4, below tan 30): its acceleration along the slope after 1 s. */
  function slide(yaw: number, shape: 'box' | 'sphere') {
    const world = new World({ gravity: new Vec3(0, -9.82, 0) })
    const m = new Material()
    world.addContactMaterial(new ContactMaterial(m, m, { friction: 0.4, restitution: 0 }))
    const slope = Math.PI / 6
    const normal = new Vec3(-Math.sin(slope), Math.cos(slope), 0)
    const ground = new Body({ mass: 0, shape: new Plane(), material: m })
    ground.quaternion.setFromVectors(new Vec3(0, 0, 1), normal)
    world.addBody(ground)
    const body =
      shape === 'box'
        ? new Body({ mass: 1, shape: new Box(new Vec3(0.5, 0.25, 0.5)), material: m })
        : new Body({ mass: 1, shape: new Sphere(0.25), material: m, fixedRotation: true })
    body.quaternion.setFromVectors(new Vec3(0, 1, 0), normal)
    body.quaternion.mult(new Quaternion().setFromEuler(0, yaw, 0), body.quaternion)
    normal.scale(0.25, body.position)
    world.addBody(body)
    for (let i = 0; i < 60; i++) world.step(1 / 120)
    const down = new Vec3(-Math.cos(slope), -Math.sin(slope), 0)
    const v0 = body.velocity.dot(down)
    for (let i = 0; i < 120; i++) world.step(1 / 120)
    return body.velocity.dot(down) - v0 // over 1 s
  }

  test('slides at g (sin - mu cos), in any direction of its tangents', () => {
    const expected = 9.82 * (Math.sin(Math.PI / 6) - 0.4 * Math.cos(Math.PI / 6))
    for (const shape of ['sphere', 'box'] as const) {
      for (const yaw of [0, 0.4, 0.8, 1.2]) expect(Math.abs(slide(yaw, shape) - expected)).toBeLessThan(0.05 * expected)
    }
  })
})
