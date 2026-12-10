import { Shape } from './Shape'

describe('Shape', () => {
  test('collisionResponse: false is kept, unset is true', () => {
    expect(new Shape({ collisionResponse: false }).collisionResponse).toBe(false)
    expect(new Shape({ collisionResponse: true }).collisionResponse).toBe(true)
    expect(new Shape().collisionResponse).toBe(true)
  })
})
