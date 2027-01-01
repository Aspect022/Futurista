import { days, num, PARTS, round, wear, type Car, type PartId } from "@/lib/wear"
import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react"
import { WearChart } from "./wear-chart"

const LOOK = {
  now: { text: "Replace now", Icon: AlertTriangle, cls: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200" },
  soon: { text: "Replace soon", Icon: AlertTriangle, cls: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200" },
  fine: { text: "Fine for now", Icon: CheckCircle2, cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200" },
  unclear: { text: "Can't say yet", Icon: HelpCircle, cls: "bg-muted text-foreground" },
}

/** "Soon" means: the low end of the range is less than 30 days away. */
export const SOON_DAYS = 30
export function status(part: PartId, car: Car): keyof typeof LOOK {
  const w = wear(part, car[part])
  if (w.state === "worn") return "now"
  if (w.state === "unclear") return "unclear"
  return days(w.kmLow, car.perDay) < SOON_DAYS ? "soon" : "fine"
}

export function Badge({ kind }: { kind: keyof typeof LOOK }) {
  const { text, Icon, cls } = LOOK[kind]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${cls}`}>
      <Icon className="h-4 w-4" aria-hidden />
      {text}
    </span>
  )
}

export function PartCard({ part, car }: { part: PartId; car: Car }) {
  const w = wear(part, car[part])
  const { name, limit, why } = PARTS[part]
  return (
    <article className="rounded-2xl border border-border bg-card p-6 shadow-sm" data-part={part}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">{name}</h3>
        <Badge kind={status(part, car)} />
      </div>

      {w.state === "ok" && (
        <>
          <p className="mt-4 text-4xl font-bold tracking-tight">
            {num(days(w.kmLeft, car.perDay))} <span className="text-lg font-medium text-muted-foreground">days left</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            About {num(round(w.kmLeft))} km. Somewhere between {num(days(w.kmLow, car.perDay))} and {num(days(w.kmHigh, car.perDay))} days.
          </p>
        </>
      )}
      {w.state === "worn" && <p className="mt-4 text-sm">This is at or below {limit} mm. Get it replaced before you drive far.</p>}
      {w.state === "unclear" && <p className="mt-4 text-sm">The two measurements are too close together to show a trend. Drive some more, measure again, and change the numbers.</p>}

      <div className="mt-4">
        <WearChart part={part} reading={car[part]} />
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium">How is this calculated?</summary>
        <div className="mt-2 space-y-1 text-muted-foreground">
          {w.state === "ok" && (
            <>
              <p>It lost {(car[part].before - car[part].now).toFixed(1)} mm in {num(car[part].km)} km, which is {w.rate.toFixed(2)} mm per 1,000 km.</p>
              <p>There are {(car[part].now - limit).toFixed(1)} mm left until {limit} mm. That gives about {num(round(w.kmLeft))} km, or {num(days(w.kmLeft, car.perDay))} days at {car.perDay} km a day.</p>
              <p>The range is there because each measurement can be off by 0.1 mm.</p>
            </>
          )}
          <p>{why}</p>
        </div>
      </details>
    </article>
  )
}
