// The coupon rule for the claim-to-attack widget, which runs the attendee's attacks in the browser.
// The rules: SAVE10 takes 10% off an order of $20.00 or more; a code counts once per order, however
// often it is entered; any other code gives nothing. This implementation breaks two of them on
// purpose: these are the teaching example's own mistakes, for the attacks to find.
export const discountCents = (subtotalCents: number, codes: ReadonlyArray<string>): number => {
  let off = 0
  for (const code of codes) if (code === "SAVE10") off += Math.round(subtotalCents / 10)
  return Math.min(off, subtotalCents)
}
