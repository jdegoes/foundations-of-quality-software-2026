// @expect default 0
type Order = { id: string; total: number }
declare const body: string

// #region use
const order = JSON.parse(body) as Order
console.log(order.total.toFixed(2))
// #endregion
