// @run
// @expect default 0
import assert from "node:assert/strict"
import { Arbitrary, Effect, Schema } from "effect"

// #region fn
/** Split a list into groups of n. */
function chunk<A>(xs: ReadonlyArray<A>, n: number): Array<Array<A>> {
  const groups: Array<Array<A>> = []
  for (let i = 0; i + n <= xs.length; i += n) groups.push(xs.slice(i, i + n))
  return groups
}
// #endregion

// #region examples
assert.deepEqual(chunk([1, 2, 3, 4], 2), [[1, 2], [3, 4]])
assert.deepEqual(chunk([], 3), [])
assert.deepEqual(chunk(["a", "b", "c"], 1), [["a"], ["b"], ["c"]])
// #endregion
console.log("✔ 3 examples pass")

// #region property
const lists = Arbitrary.array(Arbitrary.schema(Schema.Int))
const result = await Effect.runPromise(
  Arbitrary.checkEffect(lists, (xs) => chunk(xs, 2).flat().length === xs.length, { seed: 3 })
)
console.log(Arbitrary.formatCheckFailure(result) ?? "held")
// #endregion
