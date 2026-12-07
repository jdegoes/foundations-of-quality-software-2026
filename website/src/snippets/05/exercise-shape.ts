// @expect default 0
import assert from "node:assert/strict"
import { Arbitrary, Effect, Schema } from "effect"

// #region shape
const numbers = Arbitrary.schema(Schema.Array(Schema.Int))
const result = await Effect.runPromise(
  Arbitrary.checkEffect(numbers, (list) => list.toReversed().length === list.length, { runs: 1000 })
)
assert.equal(Arbitrary.formatCheckFailure(result), undefined)
// #endregion
