// @variant default: --allowImportingTsExtensions
// @expect default 0
import { step, type Command, type Event } from "./seat.ts"
import type { Store } from "./store.ts"

// #region code
let last: Promise<unknown> = Promise.resolve()

/** One request at a time, for every seat. */
export function handle(store: Store, id: string, command: Command): Promise<ReadonlyArray<Event>> {
  const run = last.then(async () => {
    const { seat, events } = step((await store.read(id)).seat, command)
    if (events.length > 0) await store.write(id, seat)
    return events
  })
  last = run.catch(() => undefined)
  return run
}
// #endregion
