import { Vec3 } from '../math/Vec3'
import { Quaternion } from '../math/Quaternion'
import type { ContactEquation } from '../equations/ContactEquation'
import type { FrictionEquation } from '../equations/FrictionEquation'
import type { Shape } from '../shapes/Shape'

/** A contact of the last step: its bodies and shapes, its point on each body (in the body's frame) and its impulses. */
class CachedContact {
  biId = 0
  bjId = 0
  siId = 0
  sjId = 0
  /** The contact point on bi, in bi's frame (from bi's position). */
  localA = new Vec3()
  /** The contact point on bj, in bj's frame (from bj's position). */
  localB = new Vec3()
  /** The contact's impulse (N s). */
  impulse = 0
  /** The impulse its friction gave bj (N s, world frame); bi got the opposite. */
  friction = new Vec3()
  hasFriction = false
  /** The next cached contact of the same body pair, -1 at the end. */
  next = -1
  /** The step whose contact took it: a cached contact warm-starts one contact at most. */
  takenStep = -1
}

/**
 * Carries the contacts' and their friction's impulses from one step to the next: warm starting.
 *
 * cannon-es makes its contacts again every step, with no feature ids, so a contact is matched to one of the last step
 * by its bodies and shapes and its contact point on each body, in the body's frame: the nearest one closer than
 * `threshold` times the smaller shape's bounding radius on both bodies. This is Bullet's `getCacheEntry` (the nearest
 * point within the relative contact breaking threshold, `gContactBreakingThreshold` 0.02 of the shape's
 * `getAngularMotionDisc`), checked on both bodies as Jolt's `ContactConstraintManager` (and parry's
 * `match_contacts_using_positions`) do. A new contact with no match starts from 0.
 *
 * Friction is carried only where it is the shape pair's only friction: a single contact point, or the averaged pair of
 * `Narrowphase.enableFrictionReduction` (Jolt keeps one friction per manifold and warm-starts it). With a friction pair at
 * each of several points (a box face on the ground: 8 friction equations for 3 tangential degrees of freedom) the
 * friction impulses are not unique, and carried from step to step they wind up in that null space towards the Coulomb
 * bounds: carrying them, the 12-ring tower of the tests kept 14 blocks awake at 2 s instead of 1, and a 5-block column
 * 0.046 m/s of jitter instead of 0.002. Those start from 0, as all friction does in Bullet 3
 * (`btSequentialImpulseConstraintSolver::setFrictionConstraintImpulse`; Bullet 2.82 warm-started it). A carried friction
 * impulse is kept as a vector (`t1 lambda1 + t2 lambda2`) and projected on the new tangents: they follow the normal, and
 * `Vec3.tangents` changes them abruptly at some normals. An averaged friction is kept with its first contact and found
 * through any of its contacts.
 *
 * Deterministic: it looks up by key and walks lists built in the contacts' order; it never iterates a Map.
 */
export class WarmStartCache {
  private cache: CachedContact[] = []
  private cacheCount = 0
  private heads = new Map<number, number>()
  private next: CachedContact[] = []
  private nextHeads = new Map<number, number>()
  private dt = 0

  /** Per contact of the current step: its point on each body in the body's frame, and its cached contact (or -1). */
  private localA: Vec3[] = []
  private localB: Vec3[] = []
  private match: number[] = []
  private swapped: boolean[] = []
  private contactIndex = new Map<ContactEquation, number>()
  /** The current step's contacts by body pair: the last contact of each pair, and the next one of the same pair. */
  private stepHeads = new Map<number, number>()
  private stepNext: number[] = []
  /** Per contact of the current step: whether it is the only contact of its bodies and shapes. */
  private single: boolean[] = []

  /** Forgets the cached contacts: the next step starts from 0. */
  clear(): void {
    this.cacheCount = 0
    this.heads.clear()
  }

  /**
   * Sets the warmStartImpulse of the step's contacts and friction equations from the matching contacts of the last
   * step, scaled by `factor` and by the ratio of the time steps (an impulse is a force times the step; Box2D's
   * `dtRatio`). Call after the narrowphase.
   * @param threshold The largest distance a contact point may move on each body, as a fraction of the smaller shape's
   *   bounding sphere radius.
   */
  apply(
    contacts: ContactEquation[],
    frictions: FrictionEquation[],
    dt: number,
    stepnumber: number,
    factor: number,
    threshold: number
  ): void {
    const N = contacts.length
    const localA = this.localA
    const localB = this.localB
    const match = this.match
    const swapped = this.swapped
    const contactIndex = this.contactIndex
    const stepHeads = this.stepHeads
    const stepNext = this.stepNext
    const single = this.single
    contactIndex.clear()
    stepHeads.clear()
    while (localA.length < N) {
      localA.push(new Vec3())
      localB.push(new Vec3())
    }
    match.length = swapped.length = stepNext.length = single.length = N
    const scale = this.cacheCount !== 0 && this.dt > 0 ? (factor * dt) / this.dt : 0
    const cache = this.cache

    for (let k = 0; k !== N; k++) {
      const c = contacts[k]
      contactIndex.set(c, k)
      toBodyFrame(c.bi.quaternion, c.ri, localA[k])
      toBodyFrame(c.bj.quaternion, c.rj, localB[k])
      match[k] = -1
      swapped[k] = false
      // by body pair: bodies may share a shape, so a shape pair can stand for many body pairs
      const key = pairKey(c.bi.id, c.bj.id)
      const last = stepHeads.get(key)
      stepNext[k] = last === undefined ? -1 : last
      stepHeads.set(key, k)
      if (scale === 0) continue
      const head = this.heads.get(key)
      if (head === undefined) continue

      const t = threshold * matchRadius(c.si, c.sj)
      let best = -1
      let bestDist = t * t
      let bestSwapped = false
      const biId = c.bi.id
      const bjId = c.bj.id
      const siId = c.si.id
      const sjId = c.sj.id
      for (let r = head; r !== -1; r = cache[r].next) {
        const old = cache[r]
        if (old.takenStep === stepnumber) continue
        let dA: number
        let dB: number
        let flip = false
        if (old.biId === biId && old.bjId === bjId && old.siId === siId && old.sjId === sjId) {
          dA = old.localA.distanceSquared(localA[k])
          dB = old.localB.distanceSquared(localB[k])
        } else if (old.biId === bjId && old.bjId === biId && old.siId === sjId && old.sjId === siId) {
          // the broadphase gave the pair the other way round (sweep and prune does when the bodies swap on its axis)
          dA = old.localB.distanceSquared(localA[k])
          dB = old.localA.distanceSquared(localB[k])
          flip = true
        } else {
          continue
        }
        if (dA < bestDist && dB < bestDist) {
          // the nearest on both bodies: the larger of the two distances
          bestDist = dA > dB ? dA : dB
          best = r
          bestSwapped = flip
        }
      }
      if (best === -1) continue
      cache[best].takenStep = stepnumber
      match[k] = best
      swapped[k] = bestSwapped
      c.warmStartImpulse = scale * cache[best].impulse
    }

    for (let k = 0; k !== N; k++) {
      const c = contacts[k]
      let only = true
      for (let r = stepHeads.get(pairKey(c.bi.id, c.bj.id))!; r !== -1 && only; r = stepNext[r]) {
        if (r !== k && sameShapes(c, contacts[r])) only = false
      }
      single[k] = only
    }

    if (scale === 0) return
    for (let i = 0; i + 1 < frictions.length; i += 2) {
      const f1 = frictions[i]
      const f2 = frictions[i + 1]
      const fc = f1.contactEquations
      if (fc.length === 0 || f2.contactEquations[0] !== fc[0]) continue
      // one friction pair at one of several points of the shape pair: not unique, starts from 0 (see above)
      if (fc.length === 1 && !single[contactIndex.get(fc[0])!]) continue
      for (let j = 0; j !== fc.length; j++) {
        const k = contactIndex.get(fc[j])
        if (k === undefined || match[k] === -1) continue
        const old = cache[match[k]]
        if (!old.hasFriction) continue
        // the impulse on f1.bj; the opposite if the pair is the other way round
        const s = (swapped[k] ? -scale : scale) * (f1.bj.id === contacts[k].bj.id ? 1 : -1)
        f1.warmStartImpulse = (s * old.friction.dot(f1.t)) / f1.t.lengthSquared()
        f2.warmStartImpulse = (s * old.friction.dot(f2.t)) / f2.t.lengthSquared()
        break
      }
    }
  }

  /**
   * Keeps the step's contacts and their friction's impulses (from their `multiplier`) for the next step. Call after the
   * solver, before the bodies move. {@link apply} must have run on the same contacts.
   */
  store(contacts: ContactEquation[], frictions: FrictionEquation[], dt: number): void {
    const N = contacts.length
    const next = this.next
    const heads = this.nextHeads
    heads.clear()
    while (next.length < N) next.push(new CachedContact())
    for (let k = 0; k !== N; k++) {
      const c = contacts[k]
      const e = next[k]
      e.biId = c.bi.id
      e.bjId = c.bj.id
      e.siId = c.si.id
      e.sjId = c.sj.id
      e.localA.copy(this.localA[k])
      e.localB.copy(this.localB[k])
      e.impulse = c.multiplier * dt
      e.friction.set(0, 0, 0)
      e.hasFriction = false
      e.takenStep = -1
      const key = pairKey(e.biId, e.bjId)
      const head = heads.get(key)
      e.next = head === undefined ? -1 : head
      heads.set(key, k)
    }
    // a friction pair's impulse goes with its first contact, where it is the shape pair's only friction (see above)
    for (let i = 0; i + 1 < frictions.length; i += 2) {
      const f1 = frictions[i]
      const f2 = frictions[i + 1]
      const fc = f1.contactEquations
      if (fc.length === 0 || f2.contactEquations[0] !== fc[0]) continue
      const k = this.contactIndex.get(fc[0])
      if (k === undefined || (fc.length === 1 && !this.single[k])) continue
      const e = next[k]
      // as the impulse on the contact's bj
      const s = (f1.bj.id === e.bjId ? 1 : -1) * dt
      e.friction.addScaledVector(s * f1.multiplier, f1.t, e.friction)
      e.friction.addScaledVector(s * f2.multiplier, f2.t, e.friction)
      e.hasFriction = true
    }
    this.next = this.cache
    this.cache = next
    this.nextHeads = this.heads
    this.heads = heads
    this.cacheCount = N
    this.dt = dt
  }
}

/** A key for a body pair, the same either way round (as OverlapKeeper's). */
function pairKey(i: number, j: number): number {
  return i < j ? i * 67108864 + j : j * 67108864 + i
}

/** Whether two contacts are between the same two shapes, either way round. */
function sameShapes(a: ContactEquation, b: ContactEquation): boolean {
  return (a.si === b.si && a.sj === b.sj) || (a.si === b.sj && a.sj === b.si)
}

/** The smaller bounding radius of the two shapes; a shape with none (a particle) leaves the other's. */
function matchRadius(si: Shape, sj: Shape): number {
  const a = si.boundingSphereRadius
  const b = sj.boundingSphereRadius
  if (!(a > 0)) return b
  if (!(b > 0)) return a
  return a < b ? a : b
}

function toBodyFrame(q: Quaternion, v: Vec3, target: Vec3): void {
  q.conjugate(tmpQuat)
  tmpQuat.vmult(v, target)
}

const tmpQuat = new Quaternion()
