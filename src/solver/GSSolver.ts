import { Solver } from '../solver/Solver'
import { FrictionEquation } from '../equations/FrictionEquation'
import type { World } from '../world/World'

/**
 * Constraint equation Gauss-Seidel solver.
 * @todo The spook parameters should be specified for each constraint, not globally.
 * @see https://www8.cs.umu.se/kurser/5DV058/VT09/lectures/spooknotes.pdf
 */
export class GSSolver extends Solver {
  /**
   * The number of solver iterations determines quality of the constraints in the world.
   * The more iterations, the more correct simulation. More iterations need more computations though. If you have a large gravity force in your world, you will need more iterations.
   */
  iterations: number

  /**
   * When tolerance is reached, the system is assumed to be converged.
   */
  tolerance: number

  /**
   * @todo remove useless constructor
   */
  constructor() {
    super()

    this.iterations = 10
    this.tolerance = 1e-7
  }

  /**
   * Solve
   * @return number of iterations performed
   */
  solve(dt: number, world: World): number {
    let iter = 0
    const maxIter = this.iterations
    const tolSquared = this.tolerance * this.tolerance
    const equations = this.equations
    const Neq = equations.length
    const bodies = world.bodies
    const Nbodies = bodies.length
    const h = dt
    let q
    let B
    let invC
    let deltalambda
    let deltalambdaTot
    let GWlambda
    let lambdaj
    let minImpulse
    let maxImpulse

    // Update solve mass
    if (Neq !== 0) {
      for (let i = 0; i !== Nbodies; i++) {
        bodies[i].updateSolveMassProperties()
      }
    }

    // Things that do not change during iteration can be computed once
    const invCs = GSSolver_solve_invCs

    const Bs = GSSolver_solve_Bs
    const lambda = GSSolver_solve_lambda
    invCs.length = Neq
    Bs.length = Neq
    lambda.length = Neq
    for (let i = 0; i !== Neq; i++) {
      const c = equations[i] as any
      c.solverIndex = i
      lambda[i] = 0.0
      Bs[i] = c.computeB(h)
      invCs[i] = 1.0 / c.computeC()
    }

    if (Neq !== 0) {
      // Reset vlambda
      for (let i = 0; i !== Nbodies; i++) {
        const b = bodies[i]
        const vlambda = b.vlambda
        const wlambda = b.wlambda
        vlambda.set(0, 0, 0)
        wlambda.set(0, 0, 0)
      }

      // Warm start (Box2D's b2ContactSolver::WarmStart, Bullet's SOLVER_USE_WARMSTARTING): start each equation from its
      // warmStartImpulse, clamped to its bounds, and apply that impulse to the bodies before the iterations. The
      // Coulomb-bounded friction equations go second, bounded by the warm-started impulses of their contacts.
      warmStart(equations, lambda, h, false)
      warmStart(equations, lambda, h, true)

      // Iterate over equations
      for (iter = 0; iter !== maxIter; iter++) {
        // Accumulate the total error for each iteration.
        deltalambdaTot = 0.0

        for (let j = 0; j !== Neq; j++) {
          const c = equations[j]

          // Compute iteration
          B = Bs[j]
          invC = invCs[j]
          lambdaj = lambda[j]
          GWlambda = c.computeGWlambda()
          deltalambda = invC * (B - GWlambda - c.eps * lambdaj)

          // Clamp if we are not within the min/max interval. lambda is an impulse over the step and the bounds are
          // forces: the impulse bounds are the forces times h.
          minImpulse = c.minForce * h
          maxImpulse = c.maxForce * h
          if (isCoulomb(c)) {
            // Coulomb: at most mu times the normal impulse of its contacts so far (Box2D's b2ContactSolver)
            const bound = c.frictionCoefficient * normalImpulse(c, equations, lambda)
            if (-bound > minImpulse) minImpulse = -bound
            if (bound < maxImpulse) maxImpulse = bound
          }
          if (lambdaj + deltalambda < minImpulse) {
            deltalambda = minImpulse - lambdaj
          } else if (lambdaj + deltalambda > maxImpulse) {
            deltalambda = maxImpulse - lambdaj
          }
          lambda[j] += deltalambda

          deltalambdaTot += deltalambda > 0.0 ? deltalambda : -deltalambda // abs(deltalambda)

          c.addToWlambda(deltalambda)
        }

        // If the total error is small enough - stop iterate
        if (deltalambdaTot * deltalambdaTot < tolSquared) {
          break
        }
      }

      // PROTOTYPE relax (Solver2D PGS_Soft): contacts and friction without bias, positions from the biased velocities
      const relaxIters = +(process.env.RELAX || 0)
      if (relaxIters > 0) {
        for (let i = 0; i !== Nbodies; i++) {
          const b = bodies[i] as any
          b._vb = (b._vb || b.vlambda.clone()).copy(b.vlambda)
          b._wb = (b._wb || b.wlambda.clone()).copy(b.wlambda)
        }
        const Br: number[] = []
        const iCr: number[] = []
        for (let j = 0; j !== Neq; j++) {
          const c = equations[j] as any
          if (c.ri === undefined) { Br[j] = NaN; continue }
          Br[j] = -c.computeGW() - h * c.computeGiMf()
          iCr[j] = 1 / c.computeGiMGt()
        }
        for (let it = 0; it !== relaxIters; it++) {
          for (let j = 0; j !== Neq; j++) {
            if (Br[j] !== Br[j]) continue
            const c = equations[j]
            let dl = iCr[j] * (Br[j] - c.computeGWlambda())
            let minImpulse = c.minForce * h
            let maxImpulse = c.maxForce * h
            if (isCoulomb(c)) {
              const bound = c.frictionCoefficient * normalImpulse(c, equations, lambda)
              if (-bound > minImpulse) minImpulse = -bound
              if (bound < maxImpulse) maxImpulse = bound
            }
            const lj = lambda[j]
            if (lj + dl < minImpulse) dl = minImpulse - lj
            else if (lj + dl > maxImpulse) dl = maxImpulse - lj
            lambda[j] += dl
            c.addToWlambda(dl)
          }
        }
        for (let i = 0; i !== Nbodies; i++) {
          const b = bodies[i] as any
          b._vb.vsub(b.vlambda, b._vb)
          b._wb.vsub(b.wlambda, b._wb)
          b._vb.vmul(b.linearFactor, b._vb)
          b._wb.vmul(b.angularFactor, b._wb)
          b._push = true
        }
      }

      // Add result to velocity
      for (let i = 0; i !== Nbodies; i++) {
        const b = bodies[i]
        const v = b.velocity
        const w = b.angularVelocity

        b.vlambda.vmul(b.linearFactor, b.vlambda)
        v.vadd(b.vlambda, v)

        b.wlambda.vmul(b.angularFactor, b.wlambda)
        w.vadd(b.wlambda, w)
      }

      // Set the `.multiplier` property of each equation
      let l = equations.length
      const invDt = 1 / h
      while (l--) {
        equations[l].multiplier = lambda[l] * invDt
      }
    }

    return iter
  }
}

/** Whether the solver bounds this equation by the impulse of its contacts (Coulomb friction). */
function isCoulomb(c: Solver['equations'][number]): c is FrictionEquation {
  return c instanceof FrictionEquation && c.contactEquations.length !== 0
}

/**
 * Sets lambda to each equation's warmStartImpulse, clamped as an iteration clamps it, and adds it to the bodies' vlambda
 * and wlambda. `coulomb` picks the Coulomb friction equations (they need their contacts' impulses first) or the others.
 */
function warmStart(equations: Solver['equations'], lambda: number[], h: number, coulomb: boolean): void {
  for (let j = 0, Neq = equations.length; j !== Neq; j++) {
    const c = equations[j]
    let impulse = c.warmStartImpulse
    if (impulse === 0 || isCoulomb(c) !== coulomb) continue
    let minImpulse = c.minForce * h
    let maxImpulse = c.maxForce * h
    if (coulomb) {
      const bound = (c as FrictionEquation).frictionCoefficient * normalImpulse(c as FrictionEquation, equations, lambda)
      if (-bound > minImpulse) minImpulse = -bound
      if (bound < maxImpulse) maxImpulse = bound
    }
    if (impulse < minImpulse) impulse = minImpulse
    else if (impulse > maxImpulse) impulse = maxImpulse
    if (impulse === 0) continue
    lambda[j] = impulse
    c.addToWlambda(impulse)
  }
}

/** The summed impulse of a friction equation's contacts in the solver (a contact not in it adds nothing). */
function normalImpulse(f: FrictionEquation, equations: Solver['equations'], lambda: number[]): number {
  const contacts = f.contactEquations
  let sum = 0
  for (let k = 0; k !== contacts.length; k++) {
    const i = contacts[k].solverIndex
    if (i >= 0 && equations[i] === contacts[k]) sum += lambda[i]
  }
  return sum
}

// Just temporary number holders that we want to reuse each iteration.
const GSSolver_solve_lambda: number[] = []
const GSSolver_solve_invCs: number[] = []
const GSSolver_solve_Bs: number[] = []
