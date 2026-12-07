// @variant off:
// @variant on: lint typescript/consistent-type-assertions={"assertionStyle":"never"}
// @expect off 0
// @expect on 1
type User = { name: string; email: string }

const user = JSON.parse('{ "name": "Ada" }') as User
