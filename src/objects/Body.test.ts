import { Body } from './Body'
import { Box } from '../shapes/Box'
import { Sphere } from '../shapes/Sphere'
import { Plane } from '../shapes/Plane'
import { Cylinder } from '../shapes/Cylinder'
import { Trimesh } from '../shapes/Trimesh'
import { Vec3 } from '../math/Vec3'
import { Quaternion } from '../math/Quaternion'
import { Mat3 } from '../math/Mat3'
import { World } from '../world/World'

/** The world inertia tensor R diag(I) R^T from the body's principal moments and axes, row major. */
function worldTensor(body: Body): number[] {
  const r = new Mat3().setRotationFromQuaternion(body.quaternion.mult(body.inertiaRotation)).elements
  const d = [body.inertia.x, body.inertia.y, body.inertia.z]
  const t: number[] = []
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      t.push(r[i * 3] * d[0] * r[j * 3] + r[i * 3 + 1] * d[1] * r[j * 3 + 1] + r[i * 3 + 2] * d[2] * r[j * 3 + 2])
  return t
}

function expectClose(a: number[], b: number[], digits = 6) {
  expect(a.length).toBe(b.length)
  a.forEach((v, i) => expect(v).toBeCloseTo(b[i], digits))
}

describe('Body mass properties', () => {
  test('a box at the origin: the box inertia, also when the body is turned', () => {
    const body = new Body({ mass: 3, shape: new Box(new Vec3(2, 1, 0.5)) })
    const expected = new Vec3()
    body.shapes[0].calculateLocalInertia(3, expected)
    expectClose([body.inertia.x, body.inertia.y, body.inertia.z], [expected.x, expected.y, expected.z])
    expectClose(body.inertiaRotation.toArray(), [0, 0, 0, 1])
    // the old world bounding box approximation grew when the body was turned
    body.quaternion.setFromAxisAngle(new Vec3(0, 0, 1), Math.PI / 4)
    body.updateMassProperties()
    expectClose([body.inertia.x, body.inertia.y, body.inertia.z], [expected.x, expected.y, expected.z])
  })

  test('two spheres apart: the parallel axis theorem', () => {
    const body = new Body({ mass: 2 })
    body.addShape(new Sphere(0.5), new Vec3(-1, 0, 0))
    body.addShape(new Sphere(0.5), new Vec3(1, 0, 0))
    // each sphere 1 kg: 2/5 m r^2 = 0.1, plus m d^2 = 1 about y and z
    expectClose(worldTensor(body), [0.2, 0, 0, 0, 2.2, 0, 0, 0, 2.2])
    expectClose(body.centerOfMass.toArray(), [0, 0, 0])
  })

  test('the mass is shared by volume and the centre of mass found', () => {
    const body = new Body({ mass: 9 })
    body.addShape(new Box(new Vec3(1, 1, 1)), new Vec3(0, 0, 0)) // volume 8
    body.addShape(new Box(new Vec3(0.5, 0.5, 0.5)), new Vec3(3, 0, 0)) // volume 1
    expectClose(body.centerOfMass.toArray(), [3 / 9, 0, 0])
    // the small box gets 1 kg: about y its own 1/12 (1 + 1) plus 1 * 3^2, the big one 8/12 (4 + 4)
    expect(worldTensor(body)[4]).toBeCloseTo((8 / 12) * 8 + (1 / 12) * 2 + 9, 6)
  })

  test('a turned shape: principal axes, the tensor kept', () => {
    const body = new Body({ mass: 1 })
    const q = new Quaternion().setFromAxisAngle(new Vec3(0, 0, 1), Math.PI / 6)
    body.addShape(new Box(new Vec3(2, 0.5, 0.5)), new Vec3(), q)
    const local = new Vec3()
    body.shapes[0].calculateLocalInertia(1, local)
    // R diag(local) R^T of the shape's turn
    const r = new Mat3().setRotationFromQuaternion(q).elements
    const d = [local.x, local.y, local.z]
    const expected: number[] = []
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        expected.push(
          r[i * 3] * d[0] * r[j * 3] + r[i * 3 + 1] * d[1] * r[j * 3 + 1] + r[i * 3 + 2] * d[2] * r[j * 3 + 2]
        )
    expectClose(worldTensor(body), expected)
    expectClose([body.inertia.x, body.inertia.y, body.inertia.z].sort(), [local.x, local.y, local.z].sort())
    // and the solver's world inverse matches the inverse of that tensor (the diagonal of the y-z block)
    const inv = body.invInertiaWorld.elements
    expect(inv[8]).toBeCloseTo(1 / local.z, 6)
  })

  test('a plane: the old approximation, no principal axes', () => {
    const body = new Body({ mass: 1, shape: new Plane() })
    expectClose(body.inertiaRotation.toArray(), [0, 0, 0, 1])
    expect(Number.isFinite(body.inertia.x) || body.inertia.x === Infinity).toBe(true)
  })

  test('convex and trimesh volumes', () => {
    expect(new Box(new Vec3(1, 2, 3)).convexPolyhedronRepresentation.volume()).toBeCloseTo(48, 6)
    // a 32 sided cylinder: its polygon area times its height
    const n = 32
    const cylinder = new Cylinder(1, 1, 2, n)
    expect(cylinder.volume()).toBeCloseTo((n / 2) * Math.sin((2 * Math.PI) / n) * 2, 6)
    const torus = Trimesh.createTorus(1, 0.5)
    const e = torus.aabb.upperBound.vsub(torus.aabb.lowerBound)
    expect(torus.volume()).toBeCloseTo(e.x * e.y * e.z, 6)
  })
})

describe('Body.alignCenterOfMass', () => {
  test('moves the origin to the centre of mass, nothing moves in the world', () => {
    const body = new Body({ mass: 1 })
    body.addShape(new Box(new Vec3(0.5, 0.5, 0.5)), new Vec3(1, 0, 0))
    body.position.set(0, 2, 0)
    body.quaternion.setFromAxisAngle(new Vec3(0, 1, 0), Math.PI / 2)
    body.previousPosition.copy(body.position)
    body.previousQuaternion.copy(body.quaternion)
    body.interpolatedPosition.copy(body.position)
    body.interpolatedQuaternion.copy(body.quaternion)
    body.angularVelocity.set(0, 1, 0)
    const shapeWorld = body.pointToWorldFrame(body.shapeOffsets[0])
    const pointVelocity = body.getVelocityAtWorldPoint(shapeWorld, new Vec3())

    const moved = body.alignCenterOfMass()

    expectClose(moved.toArray(), [1, 0, 0])
    expectClose(body.centerOfMassOffset.toArray(), [1, 0, 0])
    expectClose(body.shapeOffsets[0].toArray(), [0, 0, 0])
    expectClose(body.centerOfMass.toArray(), [0, 0, 0])
    expectClose(body.position.toArray(), shapeWorld.toArray())
    expectClose(body.previousPosition.toArray(), shapeWorld.toArray())
    expectClose(body.interpolatedPosition.toArray(), shapeWorld.toArray())
    // the new origin moves as that point did
    expectClose(body.velocity.toArray(), pointVelocity.toArray())
    // the box's own inertia now, no offset
    const local = new Vec3()
    body.shapes[0].calculateLocalInertia(1, local)
    expectClose([body.inertia.x, body.inertia.y, body.inertia.z], [local.x, local.y, local.z])
    // twice is a no-op
    expectClose(body.alignCenterOfMass().toArray(), [0, 0, 0])
    expectClose(body.centerOfMassOffset.toArray(), [1, 0, 0])
  })

  test('a spinning body with an offset shape stays put once aligned', () => {
    const run = (align: boolean) => {
      const world = new World({ gravity: new Vec3(0, 0, 0) })
      const body = new Body({ mass: 1, angularDamping: 0, linearDamping: 0 })
      body.addShape(new Sphere(0.25), new Vec3(1, 0, 0))
      if (align) body.alignCenterOfMass()
      body.angularVelocity.set(0, 2, 0)
      world.addBody(body)
      const start = body.pointToWorldFrame(body.shapeOffsets[0])
      for (let i = 0; i < 60; i++) world.step(1 / 60)
      return body.pointToWorldFrame(body.shapeOffsets[0]).vsub(start).length()
    }
    // turning about the origin carries the sphere around a circle, about its centre of mass it stays
    expect(run(false)).toBeGreaterThan(0.5)
    expect(run(true)).toBeLessThan(1e-9)
  })
})
