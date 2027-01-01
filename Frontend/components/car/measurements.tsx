"use client"

import { useEffect, useState } from "react"
import { PARTS, type Car, type PartId } from "@/lib/wear"
import { Ruler } from "lucide-react"

/** A number field that lets people clear it and type again without jumping back. */
function Field({ label, unit, value, step, max, onChange }: { label: string; unit: string; value: number; step: number; max: number; onChange: (n: number) => void }) {
  const [text, setText] = useState(String(value))
  useEffect(() => {
    setText((t) => (Number(t) === value && t !== "" ? t : String(value)))
  }, [value])
  const bad = text === "" || !(Number(text) >= 0) || Number(text) > max
  return (
    <label className="block">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`mt-1 flex items-center rounded-lg border bg-background px-3 focus-within:ring-2 focus-within:ring-teal-600 ${bad ? "border-red-500" : "border-border"}`}>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          step={step}
          value={text}
          aria-invalid={bad}
          onChange={(e) => {
            setText(e.target.value)
            const n = Number(e.target.value)
            if (e.target.value !== "" && n >= 0 && n <= max) onChange(n)
          }}
          onBlur={() => bad && setText(String(value))}
          className="w-full min-w-0 bg-transparent py-2 text-base font-medium outline-none"
        />
        <span className="pl-2 text-sm text-muted-foreground">{unit}</span>
      </span>
    </label>
  )
}

export function Measurements({ car, save, reset, isSample }: { car: Car; save: (c: Car) => void; reset: () => void; isSample: boolean }) {
  return (
    <section aria-labelledby="measure" className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="measure" className="flex items-center gap-2 text-lg font-semibold">
          <Ruler className="h-5 w-5" aria-hidden />
          Your measurements
        </h2>
        {!isSample && (
          <button onClick={reset} className="text-sm underline underline-offset-4 text-muted-foreground hover:text-foreground">
            Back to the sample car
          </button>
        )}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Two measurements of the same part, for example from your last two service bills.</p>

      {(Object.keys(PARTS) as PartId[]).map((part) => (
        <fieldset key={part} className="mt-5">
          <legend className="text-sm font-semibold">{PARTS[part].name}</legend>
          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Measured earlier" unit="mm" step={0.1} max={20} value={car[part].before} onChange={(before) => save({ ...car, [part]: { ...car[part], before } })} />
            <Field label="Measured now" unit="mm" step={0.1} max={20} value={car[part].now} onChange={(now) => save({ ...car, [part]: { ...car[part], now } })} />
            <Field label="Driven in between" unit="km" step={100} max={500000} value={car[part].km} onChange={(km) => save({ ...car, [part]: { ...car[part], km } })} />
          </div>
        </fieldset>
      ))}
      <div className="mt-5 sm:w-1/3 sm:pr-2">
        <Field label="You drive, per day" unit="km" step={1} max={2000} value={car.perDay} onChange={(perDay) => perDay > 0 && save({ ...car, perDay })} />
      </div>
    </section>
  )
}
