import { num, PARTS, round, wear, type PartId, type Reading } from "@/lib/wear"

const W = 460, H = 200, L = 34, R = 16, T = 22, B = 30

/**
 * Two measurements, and the straight line through them drawn on until the part reaches its limit.
 * The shaded area shows how far off the answer can be when each measurement is off by 0.1 mm.
 */
export function WearChart({ part, reading, trip = 0 }: { part: PartId; reading: Reading; trip?: number }) {
  const { limit, name } = PARTS[part]
  const w = wear(part, reading)
  const { before, now, km } = reading
  const ahead = Math.max(w.state === "ok" ? Math.min(w.kmHigh, w.kmLeft * 2.5) : km * 0.3, trip * 1.15, km * 0.55)
  const top = Math.max(before, now, limit) * 1.12
  const low = Math.max(0, limit - (top - limit) * 0.55)
  const x = (d: number) => L + ((d + km) / (km + ahead)) * (W - L - R)
  const y = (mm: number) => T + ((top - mm) / (top - low)) * (H - T - B)
  const slope = km > 0 ? (before - now) / km : 0
  const floor = (mm: number) => Math.max(low, mm)
  const tripEnd = floor(now - slope * trip)
  const label = w.state === "ok" ? `${name}: ${before} mm, then ${now} mm after ${num(km)} km. The line reaches ${limit} mm in about ${num(round(w.kmLeft))} km.` : `${name}: ${before} mm, then ${now} mm after ${num(km)} km.`

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full h-auto text-foreground">
      <rect x={L} y={y(limit)} width={W - L - R} height={H - B - y(limit)} className="fill-red-500/10" />
      <line x1={L} x2={W - R} y1={y(limit)} y2={y(limit)} className="stroke-red-600 dark:stroke-red-400" strokeWidth="1.5" />
      <text x={L + 6} y={y(limit) + 15} className="fill-red-700 dark:fill-red-300 text-[11px] font-medium">Replace at {limit} mm</text>
      <line x1={x(0)} x2={x(0)} y1={T} y2={H - B} className="stroke-border" strokeWidth="1" />
      {w.state === "ok" && (
        <>
          <path d={`M${x(0)} ${y(now)} L${x(Math.min(w.kmLow, ahead))} ${y(limit)} L${x(Math.min(w.kmHigh, ahead))} ${y(limit)} Z`} className="fill-teal-600/20 dark:fill-teal-400/20" />
          <line x1={x(0)} y1={y(now)} x2={x(Math.min(w.kmLeft, ahead))} y2={y(limit)} className="stroke-teal-700 dark:stroke-teal-300" strokeWidth="2" strokeDasharray="5 5" />
          <circle cx={x(Math.min(w.kmLeft, ahead))} cy={y(limit)} r="5" className="fill-background stroke-red-600 dark:stroke-red-400" strokeWidth="2.5" />
        </>
      )}
      <line x1={x(-km)} y1={y(before)} x2={x(0)} y2={y(now)} className="stroke-teal-700 dark:stroke-teal-300" strokeWidth="2.5" />
      <circle cx={x(-km)} cy={y(before)} r="5" className="fill-teal-700 dark:fill-teal-300" />
      <circle cx={x(0)} cy={y(now)} r="5" className="fill-teal-700 dark:fill-teal-300" />
      <text x={x(-km) + 9} y={y(before) - 4} className="fill-current text-[12px] font-semibold">{before} mm</text>
      <text x={x(0) + 8} y={y(now) - 9} className="fill-current text-[12px] font-semibold">{now} mm now</text>
      {trip > 0 && (
        <>
          <line x1={x(0)} y1={y(now)} x2={x(trip)} y2={y(tripEnd)} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3.5" />
          <circle cx={x(trip)} cy={y(tripEnd)} r="6" className="fill-amber-600 dark:fill-amber-400" />
          <text x={x(trip) - 2} textAnchor="end" y={Math.min(y(tripEnd) + 20, H - B - 5)} className="fill-current text-[12px] font-semibold">{Math.max(0, now - slope * trip).toFixed(1)} mm after the trip</text>
        </>
      )}
      <text x={x(-km)} y={H - 10} className="fill-muted-foreground text-[11px]">{num(km)} km ago</text>
      <text x={Math.max(x(0), L + 108)} y={H - 10} textAnchor="middle" className="fill-muted-foreground text-[11px]">today</text>
      <text x={W - R} y={H - 10} textAnchor="end" className="fill-muted-foreground text-[11px]">in {num(round(ahead))} km</text>
    </svg>
  )
}
