"use client"

import { useState } from "react"
import Link from "next/link"
import { Check, Copy, Printer } from "lucide-react"
import { UnifiedNavbar } from "@/components/navbar"
import { Badge, status } from "@/components/car/part-card"
import { useCar } from "@/components/car/use-car"
import { days, num, PARTS, round, wear, type PartId } from "@/lib/wear"

export default function MechanicNote() {
  const { car, isSample } = useCar()
  const [name, setName] = useState("")
  const [notes, setNotes] = useState("")
  const [copied, setCopied] = useState(false)
  const parts = Object.keys(PARTS) as PartId[]

  const line = (part: PartId) => {
    const w = wear(part, car[part])
    if (w.state === "worn") return `at or below the ${PARTS[part].limit} mm limit`
    if (w.state === "unclear") return "too little wear to say"
    return `about ${num(round(w.kmLeft))} km left (${days(w.kmLow, car.perDay)} to ${days(w.kmHigh, car.perDay)} days)`
  }
  const text = [
    `Car: ${name || (isSample ? "sample car" : "not given")}`,
    ...parts.map((p) => `${PARTS[p].name}: ${car[p].now} mm now, ${car[p].before} mm ${num(car[p].km)} km ago. Estimate: ${line(p)}.`),
    `Driving: ${car.perDay} km a day`,
    ...(notes.trim() ? [`Also: ${notes.trim()}`] : []),
    "Please measure again. These are the owner's numbers and a straight-line estimate.",
  ].join("\n")

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <div className="min-h-dvh bg-muted/40 text-foreground print:bg-white">
      <div className="print:hidden"><UnifiedNavbar /></div>
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-24 print:pt-4">
        <div className="print:hidden">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Note for the mechanic</h1>
          <p className="mt-2 text-lg text-muted-foreground">Everything a mechanic needs to start with, on one page. Nothing is sent: you copy or print it.</p>
          <div className="mt-6 grid gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <label className="block">
              <span className="text-sm text-muted-foreground">Your car</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Toyota Innova, 2023" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-teal-600" />
            </label>
            <label className="block">
              <span className="text-sm text-muted-foreground">Anything you noticed</span>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={600} rows={2} placeholder="A squeak when I brake at low speed" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-teal-600" />
            </label>
          </div>
        </div>

        <article className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-bold">{name || (isSample ? "Sample car" : "My car")}</h2>
          <p className="text-sm text-muted-foreground">Drives about {car.perDay} km a day</p>
          <ul className="mt-5 divide-y divide-border">
            {parts.map((p) => (
              <li key={p} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-semibold">{PARTS[p].name}: {car[p].now} mm</p>
                  <p className="text-sm text-muted-foreground">{car[p].before} mm, {num(car[p].km)} km ago. Estimate: {line(p)}.</p>
                </div>
                <Badge kind={status(p, car)} />
              </li>
            ))}
          </ul>
          {notes.trim() && <p className="border-t border-border pt-4"><strong>Also:</strong> {notes}</p>}
          <p className="mt-4 text-sm text-muted-foreground">Please measure again. These are the owner&apos;s numbers and a straight-line estimate.</p>
        </article>

        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          <button onClick={copy} className="inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-2.5 font-medium text-background hover:opacity-90">
            {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
            {copied ? "Copied" : "Copy the note"}
          </button>
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 font-medium hover:bg-muted">
            <Printer className="h-4 w-4" aria-hidden />
            Print it
          </button>
          <Link href="/dashboard-new" className="inline-flex items-center px-2 py-2.5 underline underline-offset-4">Change the numbers</Link>
        </div>
      </main>
    </div>
  )
}
