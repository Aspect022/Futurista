"use client"

import { useState } from "react"
import Link from "next/link"
import { AlertTriangle, CheckCircle2, HelpCircle, Loader2, Sparkles } from "lucide-react"
import { UnifiedNavbar } from "@/components/navbar"
import { WearChart } from "@/components/car/wear-chart"
import { askAi, useCar } from "@/components/car/use-car"
import { afterTrip, num, PARTS, wear, type PartId } from "@/lib/wear"

const QUESTIONS = ["What if I go anyway and ignore the brakes?", "What if I drive slowly on the highway?", "What if I tow a trailer?"]

export default function RoadTripCheck() {
  const { car, isSample } = useCar()
  const [oneWay, setOneWay] = useState(560)
  const [back, setBack] = useState(true)
  const [question, setQuestion] = useState("")
  const [ai, setAi] = useState<{ text?: string; error?: string; busy?: boolean }>({})
  const trip = oneWay * (back ? 2 : 1)

  const rows = (Object.keys(PARTS) as PartId[]).map((part) => {
    const w = wear(part, car[part])
    const end = w.state === "unclear" ? null : afterTrip(car[part], trip)
    return { part, w, end, fails: w.state === "worn" || (end !== null && end <= PARTS[part].limit) }
  })
  const failing = rows.filter((r) => r.fails)
  const unclear = rows.filter((r) => !r.fails && r.w.state === "unclear")
  const look = failing.length
    ? { Icon: AlertTriangle, cls: "bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100", title: `Replace the ${failing.map((r) => PARTS[r.part].name.toLowerCase().replace("tyre tread", "tyres")).join(" and the ")} before this trip` }
    : unclear.length
      ? { Icon: HelpCircle, cls: "bg-muted text-foreground", title: "There isn't enough wear data to say" }
      : { Icon: CheckCircle2, cls: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100", title: "These parts stay above their limits on this trip" }

  const ask = async (q: string) => {
    if (!q.trim()) return
    setQuestion(q)
    setAi({ busy: true })
    setAi(await askAi("what-if-analysis", { userQuestion: q, car, trip }))
  }

  return (
    <div className="min-h-dvh bg-muted/40 text-foreground">
      <UnifiedNavbar />
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-24">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Road trip check</h1>
        <p className="mt-2 max-w-2xl text-lg text-muted-foreground">How much will the trip wear the parts down, and is that still above the limit?</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {isSample ? "Using the sample car. " : "Using your measurements. "}
          <Link href="/dashboard-new" className="underline underline-offset-4">Change the numbers</Link>
        </p>

        <section aria-label="The trip" className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <label className="block">
            <span className="flex items-baseline justify-between gap-4">
              <span className="font-semibold">Distance, one way</span>
              <span className="text-2xl font-bold">{num(oneWay)} km</span>
            </span>
            <input type="range" min={20} max={2500} step={20} value={oneWay} onChange={(e) => { setOneWay(Number(e.target.value)); setAi({}) }} className="mt-3 h-2 w-full cursor-pointer accent-teal-700" />
          </label>
          <label className="mt-4 inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={back} onChange={(e) => { setBack(e.target.checked); setAi({}) }} className="h-4 w-4 accent-teal-700" />
            I drive back too ({num(trip)} km in total)
          </label>
        </section>

        <div role="status" className={`mt-6 flex items-center gap-3 rounded-2xl p-5 text-lg font-semibold ${look.cls}`}>
          <look.Icon className="h-6 w-6 flex-shrink-0" aria-hidden />
          {look.title}
        </div>

        <section aria-label="Parts after the trip" className="mt-6 grid gap-6 md:grid-cols-2">
          {rows.map(({ part, w, end, fails }) => (
            <article key={part} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-semibold">{PARTS[part].name}</h2>
              <p className="mt-1 text-sm">
                {w.state === "worn" ? `Already at or below ${PARTS[part].limit} mm.` : end === null ? "Too little wear between the two measurements to say." : (
                  <>
                    {Math.max(0, end).toFixed(1)} mm after the trip, <strong className={fails ? "text-red-700 dark:text-red-300" : ""}>{fails ? "below" : "above"}</strong> the {PARTS[part].limit} mm limit.
                  </>
                )}
              </p>
              <div className="mt-4">
                <WearChart part={part} reading={car[part]} trip={w.state === "ok" ? trip : 0} />
              </div>
            </article>
          ))}
        </section>

        <section aria-labelledby="whatif" className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 id="whatif" className="flex items-center gap-2 text-lg font-semibold">
            <Sparkles className="h-5 w-5" aria-hidden />
            What if…
          </h2>
          <form onSubmit={(e) => { e.preventDefault(); ask(question) }} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500} aria-label="Your question" placeholder="What if I take the mountain road?" className="flex-1 rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" />
            <button disabled={ai.busy || !question.trim()} className="inline-flex items-center justify-center gap-2 rounded-lg bg-foreground px-5 py-2.5 font-medium text-background hover:opacity-90 disabled:opacity-50">
              {ai.busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Ask
            </button>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            {QUESTIONS.map((q) => (
              <button key={q} onClick={() => ask(q)} disabled={ai.busy} className="rounded-full border border-border px-3 py-1.5 text-sm hover:bg-muted">{q}</button>
            ))}
          </div>
          <div aria-live="polite" className="mt-4 leading-relaxed">{ai.text ?? ai.error}</div>
          {ai.text && <p className="mt-3 text-xs text-muted-foreground">AI can be wrong, and it has not seen your car. Check with a mechanic.</p>}
        </section>

        <p className="mt-6 text-sm text-muted-foreground">This looks at brake pads and tyre tread only, and expects you to drive as you did before. Mountain roads, heavy loads and hard braking wear parts faster.</p>
      </main>
    </div>
  )
}
