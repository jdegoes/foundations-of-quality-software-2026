// The server is right when everything it shows could have come from your machine, with the overlapping
// events taken in some order, one at a time.
import { Arbitrary, Effect, Fiber } from "effect"
import assert from "node:assert/strict"
import { test } from "node:test"
import { isDeepStrictEqual } from "node:util"
import { step } from "../src/machine.ts"
import { type Event, initial, participants, type PollId, pollIds, type Result, type Tally, tally, view } from "../src/model.ts"
import { makeServer, type Server } from "../src/server.ts"
import { overlap } from "./arbitrary.ts"

/** Every `io` waits here until the schedule lets it finish. */
function makeSchedule(order: ReadonlyArray<number>) {
  const waiting: Array<() => void> = []
  let turn = 0
  const io = Effect.callback<void>((resume) => {
    waiting.push(() => resume(Effect.void))
  })
  const settle = Effect.promise(() => new Promise<void>((done) => setImmediate(done)))
  /** Lets io finish, one at a time, until `done`. A server may hand work between fibers without any io. */
  const drive = Effect.fnUntraced(function*(done: () => boolean) {
    for (let idle = 0; !done() && idle < 100;) {
      yield* settle
      if (waiting.length === 0) {
        idle += 1
        continue
      }
      idle = 0
      const [release] = waiting.splice(order[turn++ % order.length]! % waiting.length, 1)
      release!()
    }
  })
  return { io, drive, trips: () => turn }
}

const observe = (server: Server) => ({ tallies: pollIds.map(server.results), screens: participants.map(server.screen) })

function permutations<A>(items: ReadonlyArray<A>): Array<Array<A>> {
  if (items.length === 0) return [[]]
  return items.flatMap((item, index) => permutations(items.filter((_, other) => other !== index)).map((rest) => [item, ...rest]))
}

const run = Effect.fnUntraced(function*(before: ReadonlyArray<Event>, together: ReadonlyArray<Event>, order: ReadonlyArray<number>) {
  const { drive, io, trips } = makeSchedule(order)
  const server = makeServer(io)
  /** What the closing slide said, at the moment a close was done. */
  const closing: Array<{ readonly pollId: PollId; readonly slide: Tally }> = []
  const play = Effect.fnUntraced(function*(events: ReadonlyArray<Event>) {
    closing.length = 0
    let finished = 0
    const handle = (event: Event) =>
      Effect.tap(server.handle(event), (result) =>
        Effect.sync(() => {
          finished += 1
          if (event._tag === "Close" && result === "Updated") closing.push({ pollId: event.pollId, slide: server.results(event.pollId) })
        }))
    const fibers = yield* Effect.forEach(events, (event) => Effect.forkChild(handle(event), { startImmediately: true }))
    yield* drive(() => finished === events.length)
    if (finished < events.length) return yield* Effect.fail("the server stopped before it had answered everyone")
    return yield* Effect.forEach(fibers, Fiber.join)
  })
  yield* play([{ _tag: "Activate", pollId: 1 }])
  for (const event of before) yield* play([event])
  const actual = { results: yield* play(together), ...observe(server) }
  const reopened = together.some((event) => event._tag === "Activate")
  const moved = reopened ? [] : closing.filter(({ pollId, slide }) => !isDeepStrictEqual(slide, server.results(pollId)))
  if (trips() === 0) return yield* Effect.fail("the server never used its io")
  return { actual, moved }
})

/** What your machine says happens if the events are taken in this order. */
function predict(before: ReadonlyArray<Event>, ordered: ReadonlyArray<readonly [number, Event]>) {
  const start: ReadonlyArray<Event> = [{ _tag: "Activate", pollId: 1 }, ...before]
  let room = start.reduce((room, event) => step(room, event).room, initial)
  const results: Array<Result> = []
  for (const [index, event] of ordered) {
    const next = step(room, event)
    room = next.room
    results[index] = next.result
  }
  return { results, tallies: pollIds.map((id) => tally(room, id)), screens: participants.map((who) => view(room, who)) }
}

test("every overlap could have happened one event at a time", async () => {
  const started = performance.now()
  let ran = 0
  const result = await Effect.runPromise(Arbitrary.checkEffect(overlap, ({ before, order, together }) =>
    Effect.gen(function*() {
      ran += 1
      const { actual, moved } = yield* run(before, together, order)
      if (moved.length > 0) return yield* Effect.fail({ "a closed poll changed after its closing slide": moved, server: actual })
      const possible = permutations([...together.entries()]).map((ordered) => predict(before, ordered))
      if (possible.some((prediction) => isDeepStrictEqual(prediction, actual))) return true
      return yield* Effect.fail({ "the server did": actual, "your machine allows one of": possible })
    }), { runs: 2000 }))
  console.log(`⏱ ${((performance.now() - started) / ran).toFixed(3)} ms per trace`)
  assert.equal(Arbitrary.formatCheckFailure(result), undefined)
})
