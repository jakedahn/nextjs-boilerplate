import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

it("supports required radio choices and skips disabled items with arrow keys", async () => {
  const user = userEvent.setup()
  render(
    <form aria-label="Checkout">
      <RadioGroup name="speed" aria-label="Shipping" required>
        <label><RadioGroupItem value="ground" />Ground</label>
        <label><RadioGroupItem value="air" disabled />Air</label>
        <label><RadioGroupItem value="rush" />Rush</label>
      </RadioGroup>
    </form>
  )
  const form = screen.getByRole<HTMLFormElement>("form")
  expect(form.checkValidity()).toBe(false)
  await user.tab()
  expect(screen.getByRole("radio", { name: "Ground" })).toHaveFocus()
  await user.keyboard("{ArrowDown}")
  expect(screen.getByRole("radio", { name: "Rush" })).toBeChecked()
  expect(form.checkValidity()).toBe(true)
  expect(new FormData(form).get("speed")).toBe("rush")
})
