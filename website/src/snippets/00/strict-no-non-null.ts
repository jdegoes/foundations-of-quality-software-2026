// @variant off:
// @variant on: lint typescript/no-non-null-assertion
// @expect off 0
// @expect on 1
const prices = new Map<string, number>([["tea", 300]])

const coffee: number = prices.get("coffee")!
