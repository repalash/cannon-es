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
import { PointToPointConstraint } from '../constraints/PointToPointConstraint'
import { ConvexPolyhedron } from '../shapes/ConvexPolyhedron'
// exported types (the bundled .d.ts has only what the sources export)
import type { SplitSolverNode, HeightfieldPillar } from '../cannon-es'
type _Exported = [SplitSolverNode, HeightfieldPillar]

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

  test('the world inverse inertia: shapes turned about two axes, on a turned body', () => {
    const body = new Body({ mass: 2 })
    const qs = new Quaternion().setFromEuler(0.3, 0.7, 0.2)
    body.addShape(new Box(new Vec3(2, 0.5, 0.3)), new Vec3(0.4, -0.2, 0.1), qs)
    body.addShape(new Sphere(0.4), new Vec3(-1, 0.5, 0))
    body.quaternion.setFromEuler(0.1, -0.5, 0.9)
    body.updateInertiaWorld(true)
    // the tensor about the origin from the shapes directly (not from inertia / inertiaRotation), then in the world
    const box = new Vec3()
    const sphere = new Vec3()
    const vBox = 8 * 2 * 0.5 * 0.3
    const vSphere = (4 / 3) * Math.PI * 0.4 ** 3
    const mBox = (2 * vBox) / (vBox + vSphere)
    body.shapes[0].calculateLocalInertia(mBox, box)
    body.shapes[1].calculateLocalInertia(2 - mBox, sphere)
    const rs = new Mat3().setRotationFromQuaternion(qs)
    const local = rs.mmult(new Mat3([box.x, 0, 0, 0, box.y, 0, 0, 0, box.z])).mmult(rs.transpose())
    const add = (m: number, o: Vec3) => {
      const a = [o.x, o.y, o.z]
      const o2 = o.lengthSquared()
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) local.elements[r * 3 + c] += m * ((r === c ? o2 : 0) - a[r] * a[c])
    }
    add(mBox, body.shapeOffsets[0])
    add(2 - mBox, body.shapeOffsets[1])
    for (let k = 0; k < 3; k++) local.elements[k * 4] += [sphere.x, sphere.y, sphere.z][k]
    const rb = new Mat3().setRotationFromQuaternion(body.quaternion)
    const world = rb.mmult(local).mmult(rb.transpose())
    // to the Jacobi's convergence (Bullet's threshold, 1e-5 of the trace, then one more sweep): about 1e-8
    expectClose(body.invInertiaWorld.mmult(world).elements, [1, 0, 0, 0, 1, 0, 0, 0, 1], 6)
  })

  test('a plane: the old approximation, no principal axes', () => {
    const body = new Body({ mass: 1, shape: new Plane() })
    expectClose(body.inertiaRotation.toArray(), [0, 0, 0, 1])
    expect(Number.isNaN(body.inertia.x)).toBe(false)
  })

  test('the bounds follow updateMassProperties, as before', () => {
    const body = new Body({ mass: 0, shape: new Box(new Vec3(1, 1, 1)) })
    body.updateAABB()
    body.position.set(10, 0, 0)
    body.updateMassProperties()
    expect(body.aabb.lowerBound.x).toBeCloseTo(9, 9)
    expect(body.aabbNeedsUpdate).toBe(false)
  })

  test('a convex volume with a face wound the wrong way', () => {
    const cube = new Box(new Vec3(1, 2, 3)).convexPolyhedronRepresentation
    const faces = cube.faces.map((f, i) => (i === 2 ? f.slice().reverse() : f.slice()))
    const shape = new ConvexPolyhedron({ vertices: cube.vertices.map((v) => v.clone()), faces })
    expect(shape.volume()).toBeCloseTo(48, 6)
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

  test('a second call moves nothing, exactly (no rounding left over)', () => {
    let seed = 1
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let t = 0; t < 50; t++) {
      const body = new Body({ mass: 1 })
      for (let i = 0; i < 3; i++)
        body.addShape(
          new Box(new Vec3(rand() + 0.1, rand() + 0.1, rand() + 0.1)),
          new Vec3(rand() * 3, rand() * 3, rand() * 3)
        )
      body.alignCenterOfMass()
      const offset = body.centerOfMassOffset.clone()
      const again = body.alignCenterOfMass()
      expect([again.x, again.y, again.z]).toEqual([0, 0, 0])
      expect(body.centerOfMassOffset.toArray()).toEqual(offset.toArray())
    }
  })

  test('the torque so far is about the new origin', () => {
    const body = new Body({ mass: 1 })
    body.addShape(new Sphere(0.5), new Vec3(1, 0, 0))
    // a force at the old origin: no torque about it, -d x F about the centre of mass
    body.applyForce(new Vec3(0, 0, 10), new Vec3(0, 0, 0))
    expectClose(body.torque.toArray(), [0, 0, 0])
    body.alignCenterOfMass()
    expectClose(body.torque.toArray(), new Vec3(-1, 0, 0).cross(new Vec3(0, 0, 10)).toArray())
  })

  test("the world's constraints keep their pivots where they were", () => {
    const world = new World()
    const a = new Body({ mass: 1 })
    a.addShape(new Sphere(0.25), new Vec3(1, 0, 0))
    a.position.set(0, 2, 0)
    const b = new Body({ mass: 1, shape: new Sphere(0.25), position: new Vec3(0, 4, 0) })
    world.addBody(a)
    world.addBody(b)
    const p2p = new PointToPointConstraint(a, new Vec3(0, 1, 0), b, new Vec3(0, -1, 0))
    world.addConstraint(p2p)
    const before = a.pointToWorldFrame(p2p.pivotA)
    a.alignCenterOfMass()
    expectClose(a.pointToWorldFrame(p2p.pivotA).toArray(), before.toArray())
    expectClose(p2p.pivotA.toArray(), [-1, 1, 0])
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
