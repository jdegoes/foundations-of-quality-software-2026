// @expect default 0
// The three functions src/machine.ts exports, as the exercise states them. The real types are in
// the exercise's src/model.ts; these stand-ins only let the signatures type-check here.
type Room = { readonly revision: number }
type Event = { readonly _tag: string }
type Decision = { readonly _tag: string }
type Result = "Idle" | "Rejected" | "Updated"

// #region signatures
// In Decider words: an Event is a command, and a Decision is an event.
declare function decide(room: Room, event: Event): Decision
declare function evolve(room: Room, decision: Decision): Room
declare function step(room: Room, event: Event): { readonly room: Room; readonly result: Result }
// #endregion
