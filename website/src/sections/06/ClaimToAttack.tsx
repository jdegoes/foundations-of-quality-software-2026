// "Claim to attack": three sentences from a code review of the shop's coupon code. For each, the
// attendee writes the attack (a subtotal, the codes entered, and the discount the rules require),
// runs it on the code in the browser, and sees whether it fails (the claim is demonstrated) or
// passes (it proves nothing). Then our own attack for the same claim is shown, run the same way.
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { discountCents } from "./shop.ts"

interface Attack {
  readonly subtotal: number
  readonly codes: ReadonlyArray<string>
  readonly expected: number
}

interface Claim {
  readonly id: string
  readonly said: string
  readonly ours: Attack
}

const CLAIMS: ReadonlyArray<Claim> = [
  { id: "twice", said: "“Entering the same code twice doubles the discount.”", ours: { subtotal: 10000, codes: ["SAVE10", "SAVE10"], expected: 1000 } },
  { id: "unknown", said: "“A made-up code still gets a discount.”", ours: { subtotal: 10000, codes: ["FREE"], expected: 0 } },
  { id: "small", said: "“Orders under $20 still get the discount.”", ours: { subtotal: 1500, codes: ["SAVE10"], expected: 0 } },
]

const show = (a: Attack) => `discountCents(${a.subtotal}, [${a.codes.map((c) => JSON.stringify(c)).join(", ")}])`

function Verdict({ attack }: { attack: Attack }) {
  const got = discountCents(attack.subtotal, attack.codes)
  const fails = got !== attack.expected
  return (
    <p class={`cta-verdict ${fails ? "is-fails" : "is-passes"}`}>
      <Icon name={fails ? "check" : "cross"} />
      <span>
        <code>{show(attack)}</code> returns <code>{got}</code>; the rules require <code>{attack.expected}</code>.{" "}
        {fails ? "The test fails on this code: the claim is demonstrated." : "The test passes on this code, so it proves nothing: either the claim is a false alarm, or this input does not reach the bug."}
      </span>
    </p>
  )
}

function ClaimCard({ claim }: { claim: Claim }) {
  const [subtotal, setSubtotal] = useState("")
  const [codes, setCodes] = useState("")
  const [expected, setExpected] = useState("")
  const [ran, setRan] = useState<Attack | null>(null)
  const [showOurs, setShowOurs] = useState(false)
  const parsed = { subtotal: Number(subtotal), codes: codes.split(",").map((c) => c.trim()).filter((c) => c !== ""), expected: Number(expected) }
  const ready = subtotal.trim() !== "" && expected.trim() !== "" && Number.isInteger(parsed.subtotal) && Number.isInteger(parsed.expected)
  return (
    <div class="cta-card card">
      <p class="cta-said">{claim.said}</p>
      <div class="cta-form">
        <label>
          <span>Subtotal, in cents</span>
          <input type="number" inputMode="numeric" value={subtotal} onInput={(e) => setSubtotal((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label>
          <span>Codes entered, separated by commas</span>
          <input type="text" spellcheck={false} value={codes} placeholder="SAVE10" onInput={(e) => setCodes((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label>
          <span>Discount the rules require, in cents</span>
          <input type="number" inputMode="numeric" value={expected} onInput={(e) => setExpected((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <button type="button" class="btn btn-primary" disabled={!ready} onClick={() => setRan(parsed)}>
          Run on the code
        </button>
      </div>
      {ran && <Verdict attack={ran} />}
      {ran && !showOurs && (
        <button type="button" class="btn btn-quiet" onClick={() => setShowOurs(true)}>Show our attack</button>
      )}
      {showOurs && (
        <div class="cta-ours">
          <p class="cta-sub">Our attack: {show(claim.ours)}, required <code>{claim.ours.expected}</code>.</p>
          <Verdict attack={claim.ours} />
        </div>
      )}
    </div>
  )
}

export default function ClaimToAttack() {
  return (
    <div class="cta">
      {CLAIMS.map((c) => <ClaimCard key={c.id} claim={c} />)}
    </div>
  )
}
