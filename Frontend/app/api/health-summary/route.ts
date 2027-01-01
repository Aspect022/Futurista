import { answer, ask, VOICE } from "@/lib/ai"
import { facts, readCar, SAMPLE } from "@/lib/wear"

export const POST = (request: Request) => answer(async () => {
  const body = await request.json().catch(() => ({}))
  const known = facts(readCar(body.car) ?? SAMPLE).join("\n")
  return { summary: await ask(request, `${VOICE}\nWrite two or three sentences: what needs attention, how soon, and what to do next.`, `Calculated from the owner's measurements:\n${known}`, 220) }
})
