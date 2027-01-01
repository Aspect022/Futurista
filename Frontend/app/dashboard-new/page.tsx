"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronRight, ClipboardList, Loader2, MapPin, Sparkles } from "lucide-react"
import { UnifiedNavbar } from "@/components/navbar"
import { AskMyCar } from "@/components/ask-my-car"
import { Measurements } from "@/components/car/measurements"
import { PartCard, status } from "@/components/car/part-card"
import { askAi, useCar } from "@/components/car/use-car"
import { PARTS, type Car, type PartId } from "@/lib/wear"

const LINKS = [
  { href: "/what-if-analysis", Icon: MapPin, title: "Road trip check", text: "Will the parts last the trip?" },
  { href: "/appointment-booking", Icon: ClipboardList, title: "Note for the mechanic", text: "Your numbers, ready to share" },
]

const PLURAL: Record<PartId, string> = { brakes: "The brake pads", tyres: "The tyres" }

export default function MyCar() {
  const { car, save, reset, isSample } = useCar()
  const [ai, setAi] = useState<{ text?: string; error?: string; busy?: boolean }>({})
  const parts = Object.keys(PARTS) as PartId[]
  const first = parts.find((p) => status(p, car) === "now") ?? parts.find((p) => status(p, car) === "soon")
  const unclear = parts.some((p) => status(p, car) === "unclear")

  const explain = async () => {
    setAi({ busy: true })
    setAi(await askAi("health-summary", { car }))
  }
  // An old explanation would describe the old numbers.
  const change = (next: Car) => {
    setAi({})
    save(next)
  }

  return (
    <div className="min-h-dvh bg-muted/40 text-foreground">
      <UnifiedNavbar />
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-24">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">My car</h1>
          <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
            {first ? `${PLURAL[first]} need your attention first.` : unclear ? "One part needs more wear between its two measurements." : "Nothing needs replacing soon, going by these numbers."}
          </p>
          {isSample && (
            <p className="mt-4 inline-block rounded-lg bg-teal-100 px-3 py-2 text-sm text-teal-900 dark:bg-teal-900/40 dark:text-teal-100">
              This is a sample car. Type your own numbers below and everything here changes with them.
            </p>
          )}
        </header>

        <section aria-label="Parts" className="grid gap-6 md:grid-cols-2">
          {parts.map((p) => (
            <PartCard key={p} part={p} car={car} />
          ))}
        </section>

        <div className="mt-6">
          <Measurements
            car={car}
            save={change}
            reset={() => {
              setAi({})
              reset()
            }}
            isSample={isSample}
          />
        </div>

        <section aria-labelledby="plain" className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="plain" className="flex items-center gap-2 text-lg font-semibold">
              <Sparkles className="h-5 w-5" aria-hidden />
              In plain words
            </h2>
            <button onClick={explain} disabled={ai.busy} className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-60">
              {ai.busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {ai.busy ? "Writing…" : "Explain my numbers"}
            </button>
          </div>
          <div aria-live="polite" className="mt-3 text-base leading-relaxed">
            {ai.text ?? ai.error ?? <span className="text-sm text-muted-foreground">AI turns the calculated numbers into a short explanation. It gets only these numbers.</span>}
          </div>
          {ai.text && <p className="mt-3 text-xs text-muted-foreground">AI can be wrong, and it has not seen your car. Check with a mechanic.</p>}
        </section>

        <nav aria-label="Next steps" className="mt-6 grid gap-4 sm:grid-cols-2">
          {LINKS.map(({ href, Icon, title, text }) => (
            <Link key={href} href={href} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:bg-muted">
              <Icon className="h-6 w-6 flex-shrink-0 text-teal-700 dark:text-teal-300" aria-hidden />
              <span className="flex-1">
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-muted-foreground">{text}</span>
              </span>
              <ChevronRight className="h-5 w-5 text-muted-foreground" aria-hidden />
            </Link>
          ))}
        </nav>
      </main>
      <AskMyCar car={car} />
    </div>
  )
}
