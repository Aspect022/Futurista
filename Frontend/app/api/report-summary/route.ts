import { answer, ask, VOICE } from "@/lib/ai"

const n = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : "unknown")

export const POST = (request: Request) => answer(async () => {
  const { aggregatedData: d = {} } = await request.json().catch(() => ({}))
  return { summary: await ask(request, `${VOICE}\nThe reader looks after several cars. Sum up the numbers in three sentences and end with the one thing to do first.`, `Cars: ${n(d.totalVehicles)}. Average health: ${n(d.averageHealth)}%. Urgent alerts: ${n(d.criticalAlerts)}. Most common problem: ${String(d.topFailureMode ?? "unknown").slice(0, 60)}.`, 260) }
})
