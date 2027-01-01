"use client"

import { useEffect, useState } from "react"
import { readCar, SAMPLE, type Car } from "@/lib/wear"

const KEY = "futurista-car"

/** The measurements, kept in this browser so every page works with the same car. */
export function useCar() {
  const [car, setCar] = useState<Car>(SAMPLE)
  useEffect(() => {
    try {
      const saved = readCar(JSON.parse(localStorage.getItem(KEY) ?? "null"))
      if (saved) setCar(saved)
    } catch {}
  }, [])
  const save = (next: Car) => {
    setCar(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {}
  }
  const reset = () => save(SAMPLE)
  return { car, save, reset, isSample: JSON.stringify(car) === JSON.stringify(SAMPLE) }
}

/** Posts to one of the site's AI routes. Returns the text, or the reason there is none. */
export async function askAi(route: string, body: object): Promise<{ text?: string; error?: string }> {
  try {
    const response = await fetch(`/api/${route}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    if (data.error) return { error: data.error }
    return { text: data.answer ?? data.summary ?? data.analysis }
  } catch {
    return { error: "No connection. Try again in a moment." }
  }
}
