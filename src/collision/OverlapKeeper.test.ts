import { OverlapKeeper } from './OverlapKeeper'
import { Vec3 } from '../math/Vec3'
import { Body } from '../objects/Body'
import { Shape } from '../shapes/Shape'
import { Sphere } from '../shapes/Sphere'
import { Plane } from '../shapes/Plane'
import { World } from '../world/World'

describe('OverlapKeeper', () => {
  test('pairs of large ids come back exactly, either order', () => {
    const k = new OverlapKeeper()
    k.set(70000, 40000)
    k.set(3, 5)
    k.set(40000, 70000) // the same pair
    const added: number[] = []
    const removed: number[] = []
    k.getDiff(added, removed)
    expect(added).toEqual([3, 5, 40000, 70000])
    expect(removed).toEqual([])

    k.tick()
    k.set(3, 5)
    added.length = 0
    k.getDiff(added, removed)
    expect(added).toEqual([])
    expect(removed).toEqual([40000, 70000])
  })

  test('keys stay distinct and ordered near 2^16 and up to 2^26', () => {
    const k = new OverlapKeeper()
    const pairs = [
      [32767, 32768],
      [32768, 32769],
      [65535, 65536],
      [65536, 1],
      [2 ** 26 - 2, 2 ** 26 - 1],
    ]
    const keys = pairs.map(([i, j]) => k.getKey(i, j))
    expect(new Set(keys).size).toBe(keys.length)
    for (const [i, j] of pairs) k.set(i, j)
    const added: number[] = []
    k.getDiff(added, [])
    const back = []
    for (let i = 0; i < added.length; i += 2) back.push([added[i], added[i + 1]].join(','))
    expect(back.sort()).toEqual(pairs.map(([i, j]) => [Math.min(i, j), Math.max(i, j)].join(',')).sort())
  })
})

describe('World contact events with ids past 32,767', () => {
  test('begin and end contact events carry the bodies and shapes', () => {
    // a page that made 40,000 shapes and bodies before these
    Shape.idCounter = 40000
    Body.idCounter = 40000
    const world = new World({ gravity: new Vec3(0, -10, 0) })
    const ground = new Body({ mass: 0, shape: new Plane() })
    ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
    const ball = new Body({ mass: 1, shape: new Sphere(0.5), position: new Vec3(0, 0.6, 0) })
    world.addBody(ground)
    world.addBody(ball)
    expect(ball.shapes[0].id).toBeGreaterThan(32767)

    const log: string[] = []
    const name = (b: Body | null) => (b === ball ? 'ball' : b === ground ? 'ground' : String(b))
    world.addEventListener('beginContact', (e: any) => log.push(`begin ${name(e.bodyA)} ${name(e.bodyB)}`))
    world.addEventListener('endContact', (e: any) => log.push(`end ${name(e.bodyA)} ${name(e.bodyB)}`))
    world.addEventListener('beginShapeContact', (e: any) =>
      log.push(`beginShape ${e.shapeA === ground.shapes[0] || e.shapeA === ball.shapes[0]}`)
    )

    for (let i = 0; i < 60; i++) world.step(1 / 60)
    ball.position.y = 5
    ball.velocity.set(0, 0, 0)
    world.step(1 / 60)

    expect(log).toEqual(['begin ground ball', 'beginShape true', 'end ground ball'])
  })
})
