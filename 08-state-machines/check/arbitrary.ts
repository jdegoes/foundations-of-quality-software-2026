import { Arbitrary, Schema } from "effect"

const pollId = Schema.Literals([1, 2])
const event = Schema.Union([
  Schema.TaggedStruct("Activate", { pollId }),
  Schema.TaggedStruct("Close", { pollId }),
  Schema.TaggedStruct("Respond", {
    participantId: Schema.Literals(["ada", "ben"]),
    pollId,
    option: Schema.Literals([10, 11, 20, 21, 99])
  })
])

export const trace = Arbitrary.array(Arbitrary.schema(event), { maxLength: 12 })

/** A room reached by following the rules through `history`, and one more event to send it. */
export const situation = Arbitrary.schema(Schema.Struct({
  history: Schema.Array(event).check(Schema.isMaxLength(12)),
  next: event
}))

/** The busy room: poll 1 is open, and everyone is voting on it while the facilitator moves on. */
const busy = Schema.Union([
  Schema.TaggedStruct("Activate", { pollId }),
  Schema.TaggedStruct("Close", { pollId }),
  Schema.TaggedStruct("Respond", {
    participantId: Schema.Literals(["ada", "ben"]),
    pollId: Schema.Literal(1),
    option: Schema.Literals([10, 11])
  })
])

/** Some events one at a time, then a few at once, and the order in which their io finishes. */
export const overlap = Arbitrary.schema(Schema.Struct({
  before: Schema.Array(busy).check(Schema.isMaxLength(2)),
  together: Schema.Array(busy).check(Schema.isMinLength(2), Schema.isMaxLength(3)),
  order: Schema.Array(Schema.Literals([0, 1, 2, 3, 4, 5])).check(Schema.isMinLength(4), Schema.isMaxLength(12))
}))
