/**
 * How long a part will last, from two measurements of the same part and the distance driven between them.
 * Wear is treated as steady. Each measurement can be off by a little, so the answer is a range.
 */
export type Reading = { before: number; now: number; km: number }

export const PARTS = {
  brakes: { name: "Brake pads", limit: 3, why: "3 mm is a common limit for brake pads. Your car's manual has the exact number." },
  tyres: { name: "Tyre tread", limit: 1.6, why: "1.6 mm is the legal minimum in many countries. Wet grip gets worse well before that." },
} as const
export type PartId = keyof typeof PARTS

/** How far off one measurement can be, in millimetres. */
export const ERROR_MM = 0.1

export type Wear = {
  state: "unclear" | "worn" | "ok"
  /** Millimetres lost per 1,000 km. */
  rate: number
  kmLeft: number
  kmLow: number
  kmHigh: number
}

export function wear(part: PartId, { before, now, km }: Reading): Wear {
  const limit = PARTS[part].limit
  const lost = before - now
  if (now <= limit) return { state: "worn", rate: 0, kmLeft: 0, kmLow: 0, kmHigh: 0 }
  // Too little wear, or none: the difference could be the measuring error alone.
  if (!(km > 0) || lost <= ERROR_MM * 2 + 1e-9) return { state: "unclear", rate: 0, kmLeft: 0, kmLow: 0, kmHigh: 0 }
  const left = (room: number, worn: number) => (Math.max(0, room) * km) / worn
  return {
    state: "ok",
    rate: (lost / km) * 1000,
    kmLeft: left(now - limit, lost),
    kmLow: left(now - ERROR_MM - limit, lost + ERROR_MM * 2),
    kmHigh: left(now + ERROR_MM - limit, lost - ERROR_MM * 2),
  }
}

/** What is left after a trip, in millimetres. */
export const afterTrip = ({ before, now, km }: Reading, trip: number) => now - ((before - now) / km) * trip

export const days = (km: number, perDay: number) => Math.floor(km / perDay)
export const round = (km: number) => (km < 1000 ? Math.round(km / 10) * 10 : Math.round(km / 100) * 100)
export const num = (n: number) => n.toLocaleString("en-IN")

export type Car = { brakes: Reading; tyres: Reading; perDay: number }

/** The sample car. People can change every number to their own. */
export const SAMPLE: Car = {
  brakes: { before: 5.4, now: 3.2, km: 5600 },
  tyres: { before: 5.6, now: 4, km: 12000 },
  perDay: 42,
}

/** Reads numbers that came from a browser. Returns null if they make no sense. */
export function readCar(value: unknown): Car | null {
  const c = value as Car
  const ok = (n: unknown, max: number) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= max
  const part = (r?: Reading) => !!r && ok(r.before, 20) && ok(r.now, 20) && ok(r.km, 500_000)
  const pick = ({ before, now, km }: Reading): Reading => ({ before, now, km })
  return c && part(c.brakes) && part(c.tyres) && ok(c.perDay, 2000) && c.perDay > 0
    ? { brakes: pick(c.brakes), tyres: pick(c.tyres), perDay: c.perDay }
    : null
}

/** The calculated facts as sentences. The AI gets these and nothing else to work with. */
export function facts(car: Car, trip = 0): string[] {
  return (Object.keys(PARTS) as PartId[]).map((id) => {
    const { name, limit } = PARTS[id]
    const r = car[id]
    const w = wear(id, r)
    const start = `${name}: ${r.now} mm now, ${r.before} mm measured ${num(r.km)} km ago. Replace at ${limit} mm.`
    if (w.state === "worn") return `${start} At or below the limit already: replace before driving far.`
    if (w.state === "unclear") return `${start} Too little wear between the two measurements to say how long it will last.`
    const left = ` About ${num(round(w.kmLeft))} km left, which is about ${days(w.kmLeft, car.perDay)} days at ${car.perDay} km a day (somewhere between ${days(w.kmLow, car.perDay)} and ${days(w.kmHigh, car.perDay)} days).`
    if (!trip) return start + left
    const end = afterTrip(r, trip)
    return `${start}${left} After a trip of ${num(trip)} km: about ${Math.max(0, end).toFixed(1)} mm, ${end <= limit ? "BELOW" : "above"} the limit.`
  })
}
