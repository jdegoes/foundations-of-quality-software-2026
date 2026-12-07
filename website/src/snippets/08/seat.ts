// @expect default 0
// One seat on a flight, as a Decider: pure functions of the state, with no clock, no I/O and no mutation.

// #region types
export type Who = "ana" | "ben"

/** Where the seat stands. */
export type Seat =
  | { readonly _tag: "Free" }
  | { readonly _tag: "Held"; readonly by: Who }
  | { readonly _tag: "Booked"; readonly by: Who }

/** What someone asks for. */
export type Command =
  | { readonly _tag: "Hold"; readonly who: Who }
  | { readonly _tag: "Pay"; readonly who: Who }
  | { readonly _tag: "Release"; readonly who: Who }
  | { readonly _tag: "Cancel"; readonly who: Who }

/** What happened, once the rules agreed. */
export type Event =
  | { readonly _tag: "SeatHeld"; readonly by: Who }
  | { readonly _tag: "SeatBooked"; readonly by: Who }
  | { readonly _tag: "SeatFreed" }

export const initial: Seat = { _tag: "Free" }
// #endregion

// #region decide
/** The rules: given the seat and a command, what happens. No events means refused. */
export function decide(seat: Seat, command: Command): ReadonlyArray<Event> {
  const mine = seat._tag !== "Free" && seat.by === command.who
  switch (command._tag) {
    case "Hold":
      return seat._tag === "Free" ? [{ _tag: "SeatHeld", by: command.who }] : []
    case "Pay":
      return seat._tag === "Held" && mine ? [{ _tag: "SeatBooked", by: command.who }] : []
    case "Release":
      return seat._tag === "Held" && mine ? [{ _tag: "SeatFreed" }] : []
    case "Cancel":
      return seat._tag === "Booked" && mine ? [{ _tag: "SeatFreed" }] : []
  }
}
// #endregion

// #region evolve
/** The consequences: given the seat and an event, the next seat. */
export function evolve(_seat: Seat, event: Event): Seat {
  switch (event._tag) {
    case "SeatHeld":
      return { _tag: "Held", by: event.by }
    case "SeatBooked":
      return { _tag: "Booked", by: event.by }
    case "SeatFreed":
      return initial
  }
}
// #endregion

// #region step
/** One command: decide, then fold its events into the seat. */
export function step(seat: Seat, command: Command): { readonly seat: Seat; readonly events: ReadonlyArray<Event> } {
  const events = decide(seat, command)
  return { seat: events.reduce(evolve, seat), events }
}
// #endregion
