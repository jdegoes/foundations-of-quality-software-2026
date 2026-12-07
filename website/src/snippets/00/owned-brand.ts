// @expect default 1
import { Brand } from "effect"

// #region example
// A line id carries the name of the order it belongs to, in its brand.
type LineId<Order extends string> = Brand.Branded<number, `LineId of ${Order}`>

interface Order<Name extends string> {
  readonly name: Name
  readonly lines: ReadonlyArray<LineId<Name>>
}

function order<Name extends string>(name: Name, lines: ReadonlyArray<number>): Order<Name> {
  return { name, lines: lines.map((n) => n as LineId<Name>) } // the one trusted cast
}

// NoInfer: Name is inferred from the order alone, and the line must match it.
function refund<Name extends string>(order: Order<Name>, line: LineId<NoInfer<Name>>): void {
  console.log(`refund line ${line} of ${order.name}`)
}

const lunch = order("lunch", [1, 2])
const dinner = order("dinner", [1])
const dinnerLine = dinner.lines[0]
const lunchLine = lunch.lines[0]
if (lunchLine !== undefined && dinnerLine !== undefined) {
  refund(lunch, lunchLine) // compiles: a lunch line, on the lunch order
  refund(lunch, dinnerLine) // refused: a dinner line is not a lunch line
}
// #endregion
