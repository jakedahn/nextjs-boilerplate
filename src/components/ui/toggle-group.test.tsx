import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"

import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

it("uses vertical arrows to move focus and preserves multiple pressed toggles", async () => {
  const user = userEvent.setup()
  render(
    <>
      <ToggleGroup aria-label="Formatting" multiple orientation="vertical">
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      </ToggleGroup>
      <Toggle>Preview</Toggle>
    </>
  )

  await user.tab()
  await user.keyboard(" {ArrowDown}")
  const italic = screen.getByRole("button", { name: "Italic" })
  expect(italic).toHaveFocus()
  expect(italic).toHaveAttribute("aria-pressed", "false")
  await user.keyboard("{Enter}")
  expect(italic).toHaveAttribute("aria-pressed", "true")
  expect(screen.getByRole("button", { name: "Bold", pressed: true })).toBeVisible()

  await user.keyboard("{Tab} ")
  expect(screen.getByRole("button", { name: "Preview", pressed: true })).toHaveFocus()
})
