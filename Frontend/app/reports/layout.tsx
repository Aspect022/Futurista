import { SampleStrip } from "@/components/sample-strip"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <SampleStrip />
    </>
  )
}
