// @expect default 0
// The three functions src/machine.ts exports, as the exercise states them. The real types are in
// the exercise's src/model.ts; these stand-ins only let the signatures type-check here.
type Room = { readonly revision: number }
type Event = { readonly _tag: string }
type Decision = { readonly _tag: string }
type Result = "Idle" | "Rejected" | "Updated"

// #region signatures
// The types are in src/model.ts.
//   Room      the state of the polling session everyone has joined (see "The rules of the room")
//   Event     what someone asks for: a command, in Decider words
//   Decision  what the rules decide it means: an event, in Decider words
//             (Ignored and Refused are decisions too)
//   Result    the reply the phone gets. resultOf in src/model.ts maps a Decision to it:
//             Ignored -> Idle, Refused -> Rejected, any decision that changes the room -> Updated
declare function decide(room: Room, event: Event): Decision
declare function evolve(room: Room, decision: Decision): Room
declare function step(room: Room, event: Event): { readonly room: Room; readonly result: Result }
// #endregion
