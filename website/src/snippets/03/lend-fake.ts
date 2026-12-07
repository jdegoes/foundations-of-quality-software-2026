// @run
// @expect default 0
import assert from "node:assert/strict"

interface Loan {
  readonly title: string
  readonly member: string
}
interface Loans {
  /** The real store refuses a loan for a book that is already out. */
  save(loan: Loan): void
}

/** Lend a book. If someone already has it, say so instead. */
function lend(loans: Loans, title: string, member: string): string {
  loans.save({ title, member })
  return `${member} has ${title}`
}

function test(name: string, body: () => void) {
  try {
    body()
    console.log(`✔ ${name}`)
  } catch (error) {
    console.log(`✖ ${name}`)
    console.log(`  ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`)
  }
}

// #region fake
class FakeLoans implements Loans {
  readonly holders = new Map<string, string>()
  save({ title, member }: Loan) {
    const holder = this.holders.get(title)
    if (holder !== undefined) throw new Error(`${title} is already on loan to ${holder}`)
    this.holders.set(title, member)
  }
}
// #endregion

// #region test
test("Bo asks for Dune, which Ada has", () => {
  const fake = new FakeLoans()
  fake.save({ title: "Dune", member: "Ada" })

  const answer = lend(fake, "Dune", "Bo")

  assert.equal(answer, "Dune is out")
})
// #endregion
