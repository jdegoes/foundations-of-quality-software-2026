// "Claim to attack": three sentences from a code review of the shop. For each, the attendee writes
// the attack (an input, and the result the rule requires), runs it on the original code in the
// browser, and sees whether it fails (the claim is demonstrated) or passes (it proves nothing).
// Then our own attack for the same claim is shown, run the same way.
import { useState } from "preact/hooks"
import { Icon } from "../../components/Icon.tsx"
import { original } from "./shop.ts"

interface Claim {
  readonly id: string
  readonly said: string
  readonly fn: "shipping" | "accepts"
  readonly rule: string
  readonly ours: { readonly input: number; readonly expected: string }
}

const CLAIMS: ReadonlyArray<Claim> = [
  { id: "fifty", said: "“Orders of exactly $50.00 still pay shipping.”", fn: "shipping", rule: "Shipping is free when the subtotal is $50.00 or more.", ours: { input: 5000, expected: "0" } },
  { id: "large", said: "“It lets through orders that are too large, like 11 items.”", fn: "accepts", rule: "An order holds 1 to 10 items.", ours: { input: 11, expected: "false" } },
  { id: "empty", said: "“You can check out an empty basket.”", fn: "accepts", rule: "An order holds 1 to 10 items.", ours: { input: 0, expected: "false" } },
]

const call = (fn: Claim["fn"], input: number) => String(fn === "shipping" ? original.shipping(input) : original.accepts(input))

function Verdict({ fn, input, expected }: { fn: Claim["fn"]; input: number; expected: string }) {
  const got = call(fn, input)
  const fails = got !== expected
  return (
    <p class={`cta-verdict ${fails ? "is-fails" : "is-passes"}`}>
      <Icon name={fails ? "check" : "cross"} />
      <span>
        <code>{fn}({input})</code> returns <code>{got}</code>; the rule requires <code>{expected}</code>.{" "}
        {fails ? "The test fails on the original: the claim is demonstrated." : "The test passes on the original, so it proves nothing: either the claim is a false alarm, or this input does not reach the bug."}
      </span>
    </p>
  )
}

function ClaimCard({ claim }: { claim: Claim }) {
  const [input, setInput] = useState("")
  const [expected, setExpected] = useState(claim.fn === "accepts" ? "false" : "")
  const [ran, setRan] = useState<{ input: number; expected: string } | null>(null)
  const [showOurs, setShowOurs] = useState(false)
  const n = Number(input)
  const ready = input.trim() !== "" && Number.isInteger(n) && expected.trim() !== ""
  return (
    <div class="cta-card card">
      <p class="cta-said">{claim.said}</p>
      <p class="cta-rule">The rule: {claim.rule}</p>
      <div class="cta-form">
        <label>
          <span>Input to <code>{claim.fn}</code>{claim.fn === "shipping" ? " (subtotal in cents)" : " (items)"}</span>
          <input type="number" inputMode="numeric" value={input} onInput={(e) => setInput((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label>
          <span>The rule requires</span>
          {claim.fn === "accepts" ? (
            <select value={expected} onChange={(e) => setExpected((e.currentTarget as HTMLSelectElement).value)}>
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          ) : (
            <input type="number" inputMode="numeric" placeholder="cents" value={expected} onInput={(e) => setExpected((e.currentTarget as HTMLInputElement).value)} />
          )}
        </label>
        <button type="button" class="btn btn-primary" disabled={!ready} onClick={() => setRan({ input: n, expected: expected.trim() })}>
          Run on the original
        </button>
      </div>
      {ran && <Verdict fn={claim.fn} input={ran.input} expected={ran.expected} />}
      {ran && !showOurs && (
        <button type="button" class="btn btn-quiet" onClick={() => setShowOurs(true)}>Show our attack</button>
      )}
      {showOurs && (
        <div class="cta-ours">
          <p class="cta-sub">Our attack: input <code>{claim.ours.input}</code>, required <code>{claim.ours.expected}</code>.</p>
          <Verdict fn={claim.fn} input={claim.ours.input} expected={claim.ours.expected} />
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
