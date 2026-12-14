import { render, screen } from "@testing-library/react"
import { expect, it } from "vitest"

import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

it("links the progress label and reflects determinate and pending states", () => {
  function Upload({ value }: { value: number | null }) {
    return (
      <Progress value={value} max={10}>
        <ProgressLabel>Uploading files</ProgressLabel>
        <ProgressValue />
      </Progress>
    )
  }
  const { rerender } = render(<Upload value={4} />)
  const bar = screen.getByRole("progressbar", { name: "Uploading files" })
  expect(bar).toHaveTextContent("40%")
  expect(bar).toHaveAttribute("aria-valuenow", "4")
  rerender(<Upload value={null} />)
  expect(bar).not.toHaveAttribute("aria-valuenow")
  expect(bar).toHaveAttribute("data-indeterminate")
})
