// @variant off:
// @variant on: lint typescript/no-explicit-any
// @expect off 0
// @expect on 1
function readConfig(text: string): any {
  return JSON.parse(text)
}
