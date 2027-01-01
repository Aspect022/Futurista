import { redirect } from "next/navigation"

/** The trip check works with the measured car now, so there is one page for it. */
export default function Page() {
  redirect("/what-if-analysis")
}
