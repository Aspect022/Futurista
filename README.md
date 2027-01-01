# Futurista

**When will that part wear out?** Futurista takes two measurements of your brake pads or tyres and shows how long they will last, and whether they survive your next road trip.

[![Watch the demo](docs/cover.webp)](https://jayeshrl.vercel.app/projects?project=futurista)

[Open the website](https://futurista.vercel.app/) · [Watch the demo](https://jayeshrl.vercel.app/projects?project=futurista)

## The problem

Cars are serviced by the calendar, but brake pads wear by the road. The wear warning in many cars comes on only when a pad is almost finished, and the numbers on a service bill ("front pads: 3.2 mm") mean little to most people.

## What it does

| Page | What you get |
| --- | --- |
| **My car** | Days and kilometres left for the brake pads and the tyres, as a range, with the calculation shown |
| **Road trip check** | How thick each part will be after a trip of the length you choose, and whether that is still above the limit |
| **Note for the mechanic** | Your measurements and the estimate on one page, to copy or print |
| **Explain, ask, what if** | AI puts the calculated numbers into plain words and answers questions about them |

It starts with a sample car. Type your own numbers and every page uses them. They are stored in your browser only, and are sent to the server only when you ask the AI about them.

## How the calculation works

All of it is in [`Frontend/lib/wear.ts`](Frontend/lib/wear.ts).

1. **Wear per kilometre** = (earlier measurement − measurement now) ÷ distance driven in between.
2. **Distance left** = (measurement now − limit) ÷ wear per kilometre. The limits are 3 mm for brake pads and 1.6 mm for tyre tread.
3. **Days left** = distance left ÷ what you drive per day.
4. **The range**: each measurement can be off by 0.1 mm, so it calculates the worst and the best case too.
5. If the two measurements are too close together, it says that it can't tell yet.

**The sample car:** the pads went from 5.4 to 3.2 mm in 5,600 km. 0.2 mm are left until the limit, so about 510 km, or 12 days at 42 km a day. With the measuring error it is 5 to 20 days.

The AI does not calculate anything. It gets the finished sentences from step 1 to 5 and is told to use only those.

## What it does not do

- It looks at brake pads and tyre tread only. It is not connected to the car and reads no sensors.
- It expects steady wear. Mountain roads, heavy loads and hard braking wear parts faster.
- It has not been tested against a fleet of real cars, so there is no accuracy figure.
- It does not replace a mechanic.

## Run it

```bash
cd Frontend
npm install
npm run dev     # http://localhost:3000
npm test        # checks the calculation
```

The calculations work without any key. For the AI, set one of these in `Frontend/.env.local`:

| Variable | Service |
| --- | --- |
| `GROQ_API_KEY` | Groq (Llama 3.3 70B) |
| `GEMINI_API_KEY` | Google Gemini |
| `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` | Any other service with the OpenAI chat format |

## What is in this repository

| Folder | What it is |
| --- | --- |
| `Frontend` | The website (Next.js, TypeScript, Tailwind) |
| `Frontend/app/vehicle`, `Frontend/app/reports` | Design screens from the hackathon with fixed numbers, including the 3D car view. They carry a label that says so |
| `Predective-Mobile` | A Flutter app with the same idea and sample data |
| `Backend` | A prototype of cooperating agents (FastAPI) with sample data. The website does not use it |
| [`docs/hackathon-pitch.md`](docs/hackathon-pitch.md) | The original pitch for the EY Techathon 6.0 |

## Next

- Read the measurements from a photo of the service bill.
- Use more than two measurements, so that a change in driving shows up.
- Read distance and warnings from the car through an OBD-II adapter.
