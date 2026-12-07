// The shop from "An attack is a test that fails", for the claim-to-attack widget, which runs the
// attendee's attacks in the browser. It must behave exactly like the original in
// src/snippets/06/attack.ts; the 06 page checks that against the snippet's captured output at
// build time and fails the build if they differ.
export interface Shop {
  readonly shipping: (subtotalCents: number) => number
  readonly accepts: (items: number) => boolean
}

export const original: Shop = {
  shipping: (subtotalCents) => (subtotalCents > 5000 ? 0 : 499),
  accepts: (items) => items <= 10,
}
