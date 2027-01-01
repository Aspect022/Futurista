// Runs on the server only. Any service with the OpenAI chat format works: Groq if its key is set, otherwise Gemini.
const GROQ = process.env.GROQ_API_KEY
const BASE = process.env.AI_BASE_URL || (GROQ ? "https://api.groq.com/openai/v1" : "https://generativelanguage.googleapis.com/v1beta/openai")
const KEY = process.env.AI_API_KEY || GROQ || process.env.GEMINI_API_KEY
const MODEL = process.env.AI_MODEL || (GROQ ? "openai/gpt-oss-120b" : "gemini-helium")
const THINKS = MODEL.includes("gpt-oss")

// A small limit per visitor, so one person cannot use up the key. It resets when the server restarts.
const calls = new Map<string, number[]>()
function allowed(who: string) {
  const now = Date.now()
  const recent = (calls.get(who) ?? []).filter((t) => now - t < 3_600_000)
  if (recent.length >= 40) return false
  if (calls.size > 5000) calls.clear()
  calls.set(who, [...recent, now])
  return true
}

export class AiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

/** Asks the model once and returns its text. Throws AiError with a message people can read. */
export async function ask(request: Request, system: string, user: string, maxTokens = 400): Promise<string> {
  if (!KEY) throw new AiError("The AI isn't switched on here. The calculated numbers still work.", 503)
  if (!allowed(request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local")) throw new AiError("That's a lot of questions for one hour. Try again later.", 429)
  const response = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.3,
      // gpt-oss thinks before it answers, and the thinking counts towards the limit.
      max_tokens: THINKS ? maxTokens + 800 : maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      ...(MODEL.startsWith("gemini") && { reasoning_effort: "minimal" }),
      ...(THINKS && { reasoning_effort: "low" }),
    }),
  })
  if (response.status === 429) throw new AiError("The AI is busy. Wait a minute and try again.", 429)
  const text = response.ok ? (await response.json()).choices?.[0]?.message?.content?.trim() : ""
  if (!text) {
    console.error("The AI service answered", response.status)
    throw new AiError("The AI didn't answer. Try again in a moment.", 502)
  }
  return text
}

/** Runs a route and turns problems into a message with the right status. */
export async function answer(run: () => Promise<object>) {
  try {
    return Response.json(await run())
  } catch (e) {
    if (e instanceof AiError) return Response.json({ error: e.message }, { status: e.status })
    console.error(e)
    return Response.json({ error: "Something went wrong. Try again." }, { status: 500 })
  }
}

export const readQuestion = (value: unknown) => {
  if (typeof value !== "string" || !value.trim() || value.length > 500) throw new AiError("Ask a question of up to 500 characters.", 400)
  return value.trim()
}

export const VOICE = `You explain a car's condition to its owner, who knows little about cars. Use short, plain sentences.
Use only the facts you are given. Never make up a number, a date, a price or a cause as if it were measured. If the facts don't cover the question, say so and suggest asking a mechanic.
If a part is at or below its limit, or would be after the trip, say clearly that it must be replaced first. You never saw the car, so never promise that it is safe.
No headings, no lists, no markdown.`
