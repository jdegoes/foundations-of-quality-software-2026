// @run
// @expect default 0
import assert from "node:assert/strict"

// #region lend
interface Loan {
  readonly title: string
  readonly member: string
}
/** In this example the store needs only save. */
interface Loans {
  /** The real store refuses a loan for a book that is already out. */
  save(loan: Loan): void
}

/** Lend a book. If someone already has it, say so instead. */
function lend(loans: Loans, title: string, member: string): string {
  loans.save({ title, member })
  return `${member} has ${title}`
}
// #endregion

function test(name: string, body: () => void) {
  try {
    body()
    console.log(`✔ ${name}`)
  } catch (error) {
    console.log(`✖ ${name}`)
    console.log(`  ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`)
  }
}

// #region test
test("Bo asks for Dune, which Ada has", () => {
  let calls = 0
  const mock: Loans = {
    save: (loan) => {
      assert.deepEqual(loan, { title: "Dune", member: "Bo" })
      calls++
    },
  }

  lend(mock, "Dune", "Bo")

  assert.equal(calls, 1)
})
// #endregion
