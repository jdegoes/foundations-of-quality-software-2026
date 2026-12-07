// @variant off:
// @variant on: lint typescript/ban-ts-comment
// @expect off 0
// @expect on 1
type User = { name: string; address?: { city: string } }
declare const user: User

// @ts-ignore
const city: string = user.address.city
