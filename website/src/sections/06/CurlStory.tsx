// curl's bug bounty, from Daniel Stenberg's post announcing its end. A timeline of the published
// facts, then twenty report cards at each confirmed rate: 20 × rate real reports, the rest claims.
import { useState } from "preact/hooks"
import ChartFrame from "../../components/charts/ChartFrame.tsx"
import { Icon } from "../../components/Icon.tsx"
import { PredictButton } from "../../components/PredictReveal.tsx"

export interface CurlStoryProps {
  started: string
  ended: string
  confirmedBeforePct: number
  confirmed2025Pct: number
  confirmedVulnerabilities: number
  paidUsd: number
  source: { label: string; href: string }
}

const PILE = 20

function Pile({ real, label, sub }: { real: number; label: string; sub: string }) {
  return (
    <div class="curl-pile">
      <p class="curl-pile-head">
        <span class="curl-pile-label">{label}</span>
        <span class="curl-pile-sub">{sub}</span>
      </p>
      <ol class="curl-cards" aria-label={`${PILE} reports, ${real} real`}>
        {Array.from({ length: PILE }, (_, i) => (
          <li key={i} class={`curl-card ${i < real ? "is-real" : ""}`}>
            {i < real ? <Icon name="check" /> : <span class="curl-card-lines" aria-hidden="true" />}
            <span class="visually-hidden">{i < real ? "real" : "not real"}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function CurlStory(p: CurlStoryProps) {
  const [shown, setShown] = useState(false)
  const before = Math.floor((PILE * p.confirmedBeforePct) / 100)
  // Below 5% of twenty is fewer than one: "Not even one in twenty was real."
  const after = (PILE * p.confirmed2025Pct) / 100 > 1 ? Math.floor((PILE * p.confirmed2025Pct) / 100) : 0
  return (
    <div class="curl">
      <ol class="curl-timeline" aria-label="curl's bug bounty">
        <li>
          <span class="curl-when">{p.started}</span>
          <span class="curl-what">The bounty opens. A confirmed report earns money.</span>
        </li>
        <li>
          <span class="curl-when">Until 2025</span>
          <span class="curl-what">Somewhere north of {p.confirmedBeforePct}% of reports are confirmed vulnerabilities.</span>
        </li>
        <li class="is-turn">
          <span class="curl-when">2025</span>
          <span class="curl-what">The confirmed rate falls below {p.confirmed2025Pct}%. Stenberg describes "an explosion in AI slop reports".</span>
        </li>
        <li class="is-end">
          <span class="curl-when">{p.ended}</span>
          <span class="curl-what">The bounty ends, after {p.confirmedVulnerabilities} confirmed vulnerabilities and over ${p.paidUsd.toLocaleString("en-US")} paid.</span>
        </li>
      </ol>

      <ChartFrame
        kind="computed"
        title="Twenty reports at each confirmed rate"
        formula={`real reports = 20 × confirmed rate (${p.confirmedBeforePct}% gives ${before}; below ${p.confirmed2025Pct}% gives fewer than 1)`}
        sources={[p.source]}
      >
        <div class="curl-piles">
          <Pile real={before} label="Before 2025" sub={`north of ${p.confirmedBeforePct}% confirmed: ${before} of ${PILE} real`} />
          {shown ? (
            <Pile real={after} label="2025" sub={`below ${p.confirmed2025Pct}% confirmed: ${after} of ${PILE} real`} />
          ) : (
            <div class="curl-pile curl-pile-hidden">
              <PredictButton prompt="Of twenty reports sent in 2025, how many were real?" label="Show 2025" onReveal={() => setShown(true)} />
            </div>
          )}
        </div>
      </ChartFrame>
    </div>
  )
}
