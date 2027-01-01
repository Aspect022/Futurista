import { answer, ask, readQuestion, VOICE } from "@/lib/ai"
import { facts, readCar, SAMPLE } from "@/lib/wear"

export const POST = (request: Request) => answer(async () => {
  const body = await request.json().catch(() => ({}))
  const question = readQuestion(body.userQuestion)
  const trip = typeof body.trip === "number" && body.trip > 0 && body.trip <= 20_000 ? Math.round(body.trip) : 0
  const known = facts(readCar(body.car) ?? SAMPLE, trip).join("\n")
  return { analysis: await ask(request, `${VOICE}\nThe owner asks "what if". In three or four sentences, explain what would probably happen and what to do instead. General knowledge about cars is fine, but say "usually" when you use it.`, `Calculated from the owner's measurements:\n${known}\n\nWhat if: ${question}`, 320) }
})
