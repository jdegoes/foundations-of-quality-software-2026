// @run
// @expect default 0
import assert from "node:assert/strict"
import { Arbitrary, Effect, Schema } from "effect"

const reverse = <A>(xs: ReadonlyArray<A>): Array<A> => xs.toReversed()

// #region examples
assert.deepEqual(reverse([1, 2, 3]), [3, 2, 1])
assert.deepEqual(reverse(["a"]), ["a"])
assert.deepEqual(reverse([]), [])
// #endregion

// #region law
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const law = (xs: ReadonlyArray<number>) => same(reverse(reverse(xs)), xs)
// #endregion

// #region property
const lists = Arbitrary.array(Arbitrary.schema(Schema.Int))
const result = await Effect.runPromise(Arbitrary.checkEffect(lists, law, { runs: 1000 }))
assert.equal(Arbitrary.formatCheckFailure(result), undefined)
// #endregion
console.log("held for 1000 lists")
