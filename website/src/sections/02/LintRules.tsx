// The rules that catch bugs: the short list behind this page's examples, and a few like them, each
// with what breaks without it. Rendered statically. The rest of the catalogue (every Effect rule the
// exercises run, mostly style) is counted, not listed, and linked to the tools' own documentation.
import type { LintRule } from "../../data/lintRules.ts"
import { inline } from "../../lib/inline.ts"

export default function LintRules({ rules }: { rules: ReadonlyArray<LintRule> }) {
  const shown = rules.filter((r) => r.breaks !== undefined)
  const style = rules.filter((r) => r.kind === "style").length
  return (
    <div class="rules">
      <div class="rules-scroll" tabIndex={0} aria-label="Rules">
        <table class="rules-table">
          <thead>
            <tr>
              <th scope="col">Rule</th>
              <th scope="col">What it checks</th>
              <th scope="col">What breaks without it</th>
              <th scope="col">Needs types</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <th scope="row"><code>{r.id}</code></th>
                <td dangerouslySetInnerHTML={{ __html: inline(r.summary) }} />
                <td class="rules-breaks" data-label="Without it" dangerouslySetInnerHTML={{ __html: inline(r.breaks ?? "") }} />
                <td data-label="Needs types">{r.typeAware ? "Yes" : <span class="rules-no">No</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="rules-note">
        These are {shown.length} of the {rules.length} rules the exercises run or that matter most with agents. Of the {rules.length}, {style} are style rules: they suggest a different way to write the same code, and catch no bug. The full catalogues are in the tools' own documentation: <a href="https://oxc.rs/docs/guide/usage/linter/rules.html" rel="noreferrer">Oxlint's rules</a> and <a href="https://github.com/Effect-TS/language-service" rel="noreferrer">the Effect Language Service</a>.
      </p>
    </div>
  )
}
