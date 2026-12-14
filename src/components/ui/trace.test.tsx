import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"

describe("Trace", () => {
  it("expands the collapsible details when its trigger is clicked", async () => {
    const user = userEvent.setup()
    render(
      <Trace>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine status="running">
              <TraceTitle>Searching</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>details here</TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    )

    const trigger = screen.getByRole("button", { name: /Searching/ })
    expect(trigger).toHaveAttribute("aria-expanded", "false")

    await user.click(trigger)

    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("details here")).toBeInTheDocument()
  })
})
