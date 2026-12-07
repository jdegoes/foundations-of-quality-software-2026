// @variant default: --allowImportingTsExtensions
// @expect default 0
import { decide, type Command, type Event, type Seat } from "./seat.ts"

// #region wrong
/** One check loosened: release now frees a booked seat too. */
export function decideWrong(seat: Seat, command: Command): ReadonlyArray<Event> {
  if (command._tag === "Release") {
    return seat._tag !== "Free" && seat.by === command.who ? [{ _tag: "SeatFreed" }] : []
  }
  return decide(seat, command)
}
// #endregion
