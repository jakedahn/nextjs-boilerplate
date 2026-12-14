import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"

import { Calendar } from "@/components/ui/calendar"

it("keeps focus across a month boundary and selects the ISO date", async () => {
  const user = userEvent.setup()
  const handleChange = vi.fn()
  render(
    <Calendar
      aria-label="Choose a date"
      locale="en-US"
      defaultValue="2026-12-31"
      onValueChange={handleChange}
    />
  )

  await user.tab()
  expect(screen.getByRole("button", { name: "Previous month" })).toHaveFocus()
  await user.tab()
  expect(screen.getByRole("button", { name: "Next month" })).toHaveFocus()
  await user.tab()
  expect(screen.getByRole("gridcell", { selected: true })).toHaveFocus()
  await user.keyboard("{ArrowRight}{Enter}")
  expect(screen.getByRole("grid", { name: "January 2027" })).toBeInTheDocument()
  expect(screen.getByRole("gridcell", { selected: true })).toHaveFocus()
  expect(handleChange).toHaveBeenCalledWith("2027-01-01", expect.anything())
})
