import { answer, ask, readQuestion, VOICE } from "@/lib/ai"
import { facts, readCar, SAMPLE } from "@/lib/wear"

export const POST = (request: Request) => answer(async () => {
  const body = await request.json().catch(() => ({}))
  const question = readQuestion(body.question)
  const known = facts(readCar(body.car) ?? SAMPLE).join("\n")
  return { answer: await ask(request, `${VOICE}\nAnswer in two or three sentences.`, `Calculated from the owner's measurements:\n${known}\nNothing else about the car was measured.\n\nQuestion: ${question}`, 220) }
})
