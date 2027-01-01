import { AiError, answer, ask, VOICE } from "@/lib/ai"

export const POST = (request: Request) => answer(async () => {
  const { componentName } = await request.json().catch(() => ({}))
  if (typeof componentName !== "string" || !componentName || componentName.length > 60) throw new AiError("Choose a part first.", 400)
  return { explanation: await ask(request, `${VOICE}\nIn two sentences, say why this part usually wears out and what the owner would hear or feel. Say "usually", because this is general knowledge and not a finding about this car.`, `Part: ${componentName}`, 180) }
})
