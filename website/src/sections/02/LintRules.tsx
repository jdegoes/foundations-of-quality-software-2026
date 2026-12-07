// The rule table: the Effect rules the exercises run, and the TypeScript rules that matter most
// with agents. The Effect rules are grouped as @effect/tsgo files them (correctness and
// antipattern, against style); the TypeScript rows are grouped by us. The first group is shown first.
import { useState } from "preact/hooks"
import type { LintRule } from "../../data/lintRules.ts"
import { inline } from "../../lib/inline.ts"

const filters = [
  { id: "short", label: "The short list" },
  { id: "bug", label: "Correctness and antipattern" },
  { id: "style", label: "Style" },
  { id: "all", label: "All" },
] as const
type Filter = (typeof filters)[number]["id"]

const groupLabel: Readonly<Record<string, string>> = {
  correctness: "Correctness",
  antipattern: "Antipattern",
  style: "Style",
  "effect-native": "Effect-native",
  typescript: "TypeScript",
  syntax: "Text only",
}

const sources = [
  { id: "typescript", label: "TypeScript" },
  { id: "effect", label: "Effect" },
] as const

export default function LintRules({ rules }: { rules: ReadonlyArray<LintRule> }) {
  const [filter, setFilter] = useState<Filter>("short")
  const [from, setFrom] = useState<"all" | "typescript" | "effect">("all")
  const shown = rules.filter(
    (r) => (filter === "all" || (filter === "short" ? r.breaks !== undefined : r.kind === filter)) && (from === "all" || (from === "effect") === r.id.startsWith("effecttsgo/")),
  )
  const count = (f: Filter) => rules.filter((r) => f === "all" || (f === "short" ? r.breaks !== undefined : r.kind === f)).length
  const showBreaks = filter === "short"
  return (
    <div class="rules">
      <div class="rules-filters">
        <div role="group" aria-label="Kind of rule">
          {filters.map((f) => (
            <button key={f.id} type="button" class="btn btn-sm" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
              <span class="rules-count">{count(f.id)}</span>
            </button>
          ))}
        </div>
        <div role="group" aria-label="Rules from">
          {sources.map((s) => (
            <button key={s.id} type="button" class="btn btn-sm" aria-pressed={from === s.id} onClick={() => setFrom(from === s.id ? "all" : s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <p class="rules-note">The Group column: <strong>Correctness</strong>, code that is wrong; <strong>Antipattern</strong>, code that works but invites bugs; <strong>Style</strong> and <strong>Effect-native</strong>, a different way to write the same thing (Effect-native means the Effect library's own way); <strong>TypeScript</strong>, a TypeScript rule we chose because it catches bugs, so the "Correctness and antipattern" filter includes it; <strong>Text only</strong>, a rule that does not need types.</p>
      <div class="rules-scroll" tabIndex={0} aria-label="Rules">
        <table class="rules-table">
          <thead>
            <tr>
              <th scope="col">Rule</th>
              <th scope="col">What it checks</th>
              {showBreaks && <th scope="col">What breaks without it</th>}
              <th scope="col">Needs types</th>
              <th scope="col">Group</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <th scope="row"><code>{r.id}</code></th>
                <td dangerouslySetInnerHTML={{ __html: inline(r.summary) }} />
                {showBreaks && <td class="rules-breaks" data-label="Without it" dangerouslySetInnerHTML={{ __html: inline(r.breaks ?? "") }} />}
                <td data-label="Needs types">{r.typeAware ? "Yes" : <span class="rules-no">No</span>}</td>
                <td data-label="Group"><span class={`rules-kind kind-${r.kind}`}>{groupLabel[r.group] ?? r.group}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="rules-note">
        Showing {shown.length} of {rules.length}. The short list is the rules behind this page's examples, and a few like them, with what breaks without each. The other filters show every Effect rule the exercises run, grouped as @effect/tsgo files them; the TypeScript grouping is ours.
      </p>
    </div>
  )
}
