// curl's bug bounty, from Daniel Stenberg's post announcing its end: a timeline of the published
// facts. The confirmed rates it gives seed the triage bill that follows.
export interface CurlStoryProps {
  started: string
  ended: string
  confirmedBeforePct: number
  confirmed2025Pct: number
  confirmedVulnerabilities: number
  paidUsd: number
  source: { label: string; href: string }
}

export default function CurlStory(p: CurlStoryProps) {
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
      <p class="curl-src">Source: <a href={p.source.href}>{p.source.label}</a></p>
    </div>
  )
}
