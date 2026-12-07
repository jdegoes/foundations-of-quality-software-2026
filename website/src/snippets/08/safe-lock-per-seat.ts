// @variant default: --allowImportingTsExtensions
// @expect default 0
import { step, type Command, type Event } from "./seat.ts"
import type { Store } from "./store.ts"

// #region code
const last = new Map<string, Promise<unknown>>()

/** One request at a time for each seat. Different seats go in parallel. */
export function handle(store: Store, id: string, command: Command): Promise<ReadonlyArray<Event>> {
  const run = (last.get(id) ?? Promise.resolve()).then(async () => {
    const { seat, events } = step((await store.read(id)).seat, command)
    if (events.length > 0) await store.write(id, seat)
    return events
  })
  const done = run.catch(() => undefined)
  last.set(id, done)
  void done.then(() => {
    if (last.get(id) === done) last.delete(id)
  })
  return run
}
// #endregion
