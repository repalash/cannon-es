/** Pair keys are `i * SPAN + j` (i < j): exact in a double for ids below 2^26 (67 million). */
const SPAN = 2 ** 26

/**
 * The body or shape pairs in contact this step and the last, for the begin / end contact events: insertion-sorted
 * pair keys, diffed in linear time.
 */
export class OverlapKeeper {
  current: number[]
  previous: number[]

  /**
   * @todo Remove useless constructor
   */
  constructor() {
    this.current = []
    this.previous = []
  }

  /**
   * The key of the pair (i, j), the same for (j, i). Ids are body or shape ids, from counters that only grow: keys
   * were `i << 16 | j`, which overflowed once an id passed 32,767 (the events then carried null bodies and shapes and
   * stopped).
   */
  getKey(i: number, j: number): number {
    return i < j ? i * SPAN + j : j * SPAN + i
  }

  /**
   * set
   */
  set(i: number, j: number): void {
    // Insertion sort. This way the diff will have linear complexity.
    const key = this.getKey(i, j)
    const current = this.current
    let index = 0
    while (key > current[index]) {
      index++
    }
    if (key === current[index]) {
      return // Pair was already added
    }
    for (let j = current.length - 1; j >= index; j--) {
      current[j + 1] = current[j]
    }
    current[index] = key
  }

  /**
   * tick
   */
  tick(): void {
    const tmp = this.current
    this.current = this.previous
    this.previous = tmp
    this.current.length = 0
  }

  /**
   * getDiff
   */
  getDiff(additions: number[], removals: number[]): void {
    const a = this.current
    const b = this.previous
    const al = a.length
    const bl = b.length

    let j = 0
    for (let i = 0; i < al; i++) {
      let found = false
      const keyA = a[i]
      while (keyA > b[j]) {
        j++
      }
      found = keyA === b[j]

      if (!found) {
        unpackAndPush(additions, keyA)
      }
    }
    j = 0
    for (let i = 0; i < bl; i++) {
      let found = false
      const keyB = b[i]
      while (keyB > a[j]) {
        j++
      }
      found = a[j] === keyB

      if (!found) {
        unpackAndPush(removals, keyB)
      }
    }
  }
}

function unpackAndPush(array: number[], key: number): void {
  const i = Math.floor(key / SPAN)
  array.push(i, key - i * SPAN)
}
