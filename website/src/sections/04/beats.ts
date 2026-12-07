// Section 04's beats that draw on trials.ts: the recall, the measured hardening run, the cost chart
// and cadence, the research cards, and the reference tables. No number here is typed by hand;
// each comes from trials.ts or from the captured StrykerJS runs.
import { mutants as lateFeeMutants } from "../../snippets/03/late-fee.ts"
import { exerciseStryker, mutationCost, mutationHardening, mutationLiterature as L, mutationPapers as P, publishedHref, range, sourceHref, testLevels, trials, wholeSuite, type Published } from "../../data/trials.ts"
import type { CadenceItem } from "../03/Cadence.tsx"
import { strykerVersion } from "./captured.ts"

const cite = (p: Published) => ({ href: publishedHref(p), cite: `${p.by}, ${p.date}: “${p.title}”` })
const n = (x: number) => x.toLocaleString("en-US")

export const recall = { mutants: lateFeeMutants.map((m) => m.label) }

// ---------- What a stronger score caught ----------
const H = mutationHardening
const hardSources = [
  { label: "the mutation-testing experiment on the polling server: twenty regressions", href: sourceHref(H.source) },
  { label: "the mutation-testing experiment on the polling server: mutants killed", href: sourceHref(H.mutantsSource) },
]
export const hardening = {
  regressions: H.regressions,
  mutants: H.mutants,
  original: { killed: H.original.killed, caught: H.original.caught },
  hardened: { killed: H.mutants - H.equivalent, caught: H.hardened.caught },
  sources: hardSources,
  answer: `The improved suite caught ${H.hardened.caught} of the ${H.regressions} regressions, ${H.hardened.caught - H.original.caught} more than the original suite's ${H.original.caught}.`,
  note: `Mutants: ${n(H.mutants)} in all, made by the mutation tool the agent wrote for this server. It skips log and error messages, because a test that pins the wording of a log line checks how the code is written, not what it does (Google's mutation tool, described later on this page, does the same). The improved suite kills every mutant except ${n(H.equivalent)} that the agent judged equivalent. Regressions: the suite was committed, and not changed again, before any regression was run against it, and the agent that improved it never saw the regressions. Opus: one bar is one set of four separate Opus reviews, each given five of the twenty regressions; the bar is their total. These are the same three sets as the opening page's chart.`,
  opusIntro: `Opus, Anthropic's Claude Opus model, was given the server with the regressions in it and every test removed, and asked to find the regressions by reading the code, without running anything. We repeated this three times. Each set was four separate Opus reviews, each covering five of the twenty regressions, so each bar adds up four reviews.`,
  mutantTicks: [0, 500, 1000, 1500, 2000, 2500].filter((t) => t <= H.mutants),
  mutantBars: [
    { label: "Original suite", value: H.original.killed, series: "neutral" as const, valueLabel: `${n(H.original.killed)} (${Math.round((100 * H.original.killed) / H.mutants)}%)` },
    { label: "Improved suite", value: H.mutants - H.equivalent, series: "check" as const, valueLabel: `${n(H.mutants - H.equivalent)} (${Math.round((100 * (H.mutants - H.equivalent)) / H.mutants)}%)` },
  ],
  regressionBars: [
    { label: "Original suite", value: H.original.caught, series: "neutral" as const, valueLabel: `${H.original.caught}` },
    { label: "Improved suite", value: H.hardened.caught, series: "check" as const, valueLabel: `${H.hardened.caught}` },
  ],
  cardResult: `The improved suite caught ${H.hardened.caught} of the ${H.regressions} regressions it never saw, against ${H.original.caught} for the original suite, and killed ${Math.round((100 * (H.mutants - H.equivalent)) / H.mutants)}% of all ${n(H.mutants)} mutants, against ${Math.round((100 * H.original.killed) / H.mutants)}%.`,
  opusBars: H.reads.map((r, i) => ({ label: `Opus, set ${i + 1} of four reviews`, value: r, series: "reader" as const, valueLabel: `${r}` })),
  caption: `The suite that killed more mutants caught ${H.hardened.caught - H.original.caught} more regressions, on bugs nobody had shown the agent that improved it. Opus, reviewing the code without tests, found ${H.reads.join(", ")} of the ${H.regressions} in its three sets of reviews: fewer than the improved suite each time, and a different number each time.`,
}

// ---------- Cost and cadence ----------
const costSources = [{ label: "StrykerJS's cost per mutant", href: sourceHref(mutationCost.source) }]
export const cost = {
  startup: mutationCost.startup,
  perMutant: mutationCost.perMutant,
  strykerPerLine: mutationCost.perLine,
  anchor: `the module you will test in this section's exercise, a short module that summarises audience feedback for a speaker (${mutationCost.mutants} mutants: ${range(mutationCost.oneWorker, "s", 1)} on one worker, ${range(mutationCost.eightWorkers, "s", 1)} on eight)`,
  exerciseSeconds: range(exerciseStryker.seconds, "s", 1),
  eightWorkers: range(mutationCost.eightWorkers, "s", 1),
  suiteTests: wholeSuite.tests,
  suiteSeconds: `${wholeSuite.seconds.toFixed(1)} s`,
  sources: costSources,
}

const t = trials
const L3 = testLevels
export const cadenceItems: CadenceItem[] = [
  { id: "unit", label: "Unit file", seconds: L3.unit.coldSeconds, shown: `${L3.unit.coldSeconds} s` },
  { id: "integration", label: "Integration file", seconds: L3.integration.coldSeconds, shown: `${L3.integration.coldSeconds} s` },
  { id: "system", label: "System file", seconds: L3.system.coldSeconds, shown: `${L3.system.coldSeconds} s` },
  { id: "suite", label: "Whole suite", seconds: wholeSuite.seconds, shown: `${wholeSuite.seconds.toFixed(1)} s` },
  { id: "tsc", label: "tsc", seconds: t.types.check.seconds[1], shown: range(t.types.check.seconds, "s", 1) },
  { id: "lint", label: "Lint", seconds: t.lint.check.seconds[1], shown: range(t.lint.check.seconds, "s", 1) },
  { id: "stryker", label: "StrykerJS, one module", seconds: exerciseStryker.seconds[1], shown: range(exerciseStryker.seconds, "s", 1) },
  { id: "read", label: "Opus reviews the server for 6 regressions (section 03)", seconds: t.testing.read.seconds[1], shown: range(t.testing.read.seconds, "s"), reader: true },
]
export const cadenceSources = [
  { label: "test time per level", href: sourceHref(L3.unit.coldSource) },
  { label: "our timings of tsc and lint on the polling server, TypeScript 7.0.2", href: sourceHref(t.types.check.source) },
  { label: "StrykerJS on the exercise module", href: sourceHref(exerciseStryker.source) },
  { label: "the AI-review experiment, standard-testing row (Opus reviewing the full polling server for six regressions)", href: sourceHref(t.testing.read.source) },
]

// ---------- Research cards ----------
export const literature = {
  coverage: [
    {
      claim: "Killing mutants tracks catching real faults",
      detail: `${L.just.faults} real faults and ${n(L.just.mutants)} mutants. Suites that kill more mutants catch more real faults, and this holds independently of coverage.`,
      ...cite(P.just),
    },
    {
      claim: "Coverage is not strongly correlated with how good a suite is",
      detail: `${n(L.inozemtseva.suites)} test suites for ${L.inozemtseva.systems} Java systems, each suite's quality measured by its mutation score (the card before this one is why that is a fair measure). Once suite size is controlled, the correlation is low to moderate. The authors' advice: coverage is useful for finding under-tested parts of a program, and "should not be used as a quality target".`,
      ...cite(P.inozemtseva),
    },
    {
      claim: `${L.mutgen.coveragePct}% coverage, a ${L.mutgen.scorePct}% mutation score`,
      detail: "Tests written by a language model for one problem from HumanEval-Java, a published set of small Java programming exercises used to measure code-writing models, ran every line and every branch, and noticed almost none of the mutants. One subject, not an average.",
      ...cite(P.mutgen),
    },
  ],
  premise: {
    faults: L.just.faults,
    coupledPct: L.just.coupledPct,
    newOperatorPct: L.just.newOperatorPct,
    uncoupledPct: L.just.uncoupledPct,
    sourceHref: publishedHref(P.just),
    sourceLabel: `${P.just.by}, ${P.just.date}`,
  },
  google: {
    unproductive: L.google2021.unproductivePct,
    productiveBefore: L.google2021.productiveBeforePct,
    productiveAfter: L.google2021.productiveAfterPct,
    ...cite(P.google2021),
  },
  agents: [
    {
      claim: "ACH (Automated Compliance Hardening) at Meta: mutants from a concern, then tests that kill them",
      detail: `Mutants written from a plain-text description of a concern, such as privacy. On ${n(L.ach.classes)} Android Kotlin classes across seven Meta platforms: ${n(L.ach.mutants)} mutants and ${L.ach.tests} tests. Engineers accepted ${L.ach.acceptedPct}% of the ${L.ach.reviewed} tests they reviewed.`,
      ...cite(P.ach),
    },
    {
      claim: "Survivors fed back into the prompt",
      detail: `MuTAP (Dakhel et al., 2023, cited below) shows a model the mutants its tests missed, and asks again: a mutation score of ${L.mutap.scorePct}% on synthetic buggy code, small programs with bugs made on purpose for the study. MutGen (${P.mutgen.by}, ${P.mutgen.date}, the paper behind the "${L.mutgen.coveragePct}% coverage, a ${L.mutgen.scorePct}% mutation score" card above) feeds back the mutants its tests missed or never reached, and reaches ${L.mutgen.humanEvalPct}% on HumanEval-Java and ${L.mutgen.leetCodePct}% on LeetCode-Java, two published sets of small Java programming exercises.`,
      ...cite(P.mutap),
    },
    {
      claim: "Models that spot equivalent mutants",
      detail: `Language models improved F1 by ${L.tian.f1GainPct}% on average over earlier equivalent-mutant detectors. At Meta, ACH's detector reached precision ${L.ach.precision} and recall ${L.ach.recall} after simple pre-processing. Precision is the share of mutants it called equivalent that really were; recall is the share of the truly equivalent mutants it found; F1 combines the two into one number.`,
      ...cite(P.tian),
    },
  ],
}

// ---------- Reference ----------
export const reference = {
  version: strykerVersion,
  settings: [
    { key: "testRunner", value: "\"tap\"", why: "The TAP runner runs Node's own test runner. Add the plugin `@stryker-mutator/tap-runner`." },
    { key: "tap.testFiles", value: "[\"test/*.test.ts\"]", why: "Each file runs in its own process, and counts as one test." },
    { key: "mutate", value: "[\"src/feedback.ts\"]", why: "The files to change. Name only the files in your diff to keep it fast." },
    { key: "coverageAnalysis", value: "\"off\"", why: "Run every test for every mutant." },
    { key: "tsconfigFile", value: "\"no-tsconfig-for-stryker.json\"", why: "A file that does not exist, and StrykerJS skips it without a warning. Otherwise it rewrites the tsconfig with TypeScript's old compiler API, which TypeScript 7 does not have. Node strips the types, so the tests need no tsconfig." },
    { key: "thresholds", value: "{ high: 100, low: 90, break: null }", why: "Colours in the report. With `break` set to a number, StrykerJS exits with an error below it." },
    { key: "ignorePatterns", value: "[\"check\", …]", why: "Files kept out of StrykerJS's sandbox copy." },
    { key: "incremental", value: "false", why: "`true` stores results in a file, and reruns only what changed." },
    { key: "reporters", value: "[\"json\"]", why: "Add `\"clear-text\"` for the report shown above." },
    { key: "concurrency", value: "cores − 1, at most 8", why: "How many test runs at once. The cost chart above shows what it buys." },
    { key: "plugins", value: "[<path to the TAP runner>]", why: "The runner resolves the TAP runner itself. In your own project, `[\"@stryker-mutator/tap-runner\"]`." },
  ],
  disable: "// Stryker disable next-line <Mutator>: <reason>\n// Stryker disable <Mutator>        (until the matching restore)\n// Stryker restore <Mutator>\n// Stryker disable all",
  disableNote: "Affected mutants are reported as `Ignored`, with the stated reason, and excluded from the score calculation.",
  mutators: [
    { name: "EqualityOperator", example: "`a <= b` becomes `a < b` or `a > b`" },
    { name: "ConditionalExpression", example: "a condition becomes `true` or `false`" },
    { name: "LogicalOperator", example: "`a && b` becomes `a || b`" },
    { name: "ArithmeticOperator", example: "`a + b` becomes `a - b`" },
    { name: "UnaryOperator, UpdateOperator", example: "`-a` becomes `+a`, `~a` becomes `a`; `i++` becomes `i--`" },
    { name: "AssignmentOperator", example: "`a += b` becomes `a -= b`" },
    { name: "BooleanLiteral", example: "`true` becomes `false`; `!a` becomes `a`" },
    { name: "StringLiteral", example: "`\"text\"` becomes `\"\"`" },
    { name: "ArrayDeclaration, ObjectLiteral", example: "`[1, 2]` becomes `[]`; `{ a: 1 }` becomes `{}`" },
    { name: "BlockStatement", example: "a block's body is removed" },
    { name: "CallExpression", example: "a call statement is removed; a lone call in an expression becomes `void 0`; `throw new …` is removed" },
    { name: "ArrowFunction", example: "`() => x` becomes `() => undefined`" },
    { name: "MethodExpression", example: "`toLowerCase` becomes `toUpperCase`; `filter`, `sort` or `trim` removed; `min` becomes `max`" },
    { name: "OptionalChaining", example: "`a?.b` becomes `a.b`" },
    { name: "Regex", example: "a regular expression is changed" },
  ],
  notMutated: "Not mutated: number literals, and methods the table does not list. A bug StrykerJS cannot make needs a test you think of yourself.",
  sources: [
    { label: "Supported mutators", href: publishedHref(P.strykerMutators) },
    { label: "Configuration", href: publishedHref(P.strykerConfig) },
    { label: "Disable mutants", href: publishedHref(P.strykerDisable) },
    { label: "TAP runner", href: publishedHref(P.strykerTap) },
  ],
}
