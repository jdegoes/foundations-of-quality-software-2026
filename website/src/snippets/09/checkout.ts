// @variant default: --allowImportingTsExtensions
// @expect default 0
import type { Edges } from "./edges.ts"

// #region program
export interface Line {
  readonly who: string
  readonly at: string
  readonly order: string
  readonly shipping: string
  readonly total: string
}

/** Three shoppers check out, priced in dollars and charged in euros. Every value from outside comes through `edges`. */
export async function checkout(edges: Edges): Promise<ReadonlyArray<Line>> {
  const timeZone = edges.env("TZ")
  const locale = edges.env("LANG")
  const clock = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 3 })
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" })
  const lines: Array<Line> = []
  for (const who of await edges.arrivals(["ana", "ben", "cy"])) {
    const at = clock.format(edges.now())
    const order = edges.id().slice(0, 8)
    const free = edges.random() < 0.3
    const rate = await edges.rate()
    const shipping = free ? 0 : 4
    lines.push({ who, at, order, shipping: free ? "free" : money.format(shipping * rate), total: money.format((20 + shipping) * rate) })
  }
  return lines
}
// #endregion
