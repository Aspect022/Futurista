import Link from "next/link"

/** Shown on the design screens whose numbers are fixed. */
export function SampleStrip() {
  return (
    <p className="fixed inset-x-0 bottom-0 z-50 bg-black px-4 py-2 text-center text-sm text-white">
      This screen is a design sample with fixed numbers. <Link href="/dashboard-new" className="underline underline-offset-4">Open the working version</Link>
    </p>
  )
}
