import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox"

it("filters, chooses and clears a labeled option", async () => {
  const user = userEvent.setup()
  render(
    <form aria-label="Trip">
      <Combobox name="city">
        <ComboboxLabel>Destination</ComboboxLabel>
        <ComboboxInput showClear />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="ams">Amsterdam</ComboboxItem>
            <ComboboxItem value="lhr">London</ComboboxItem>
          </ComboboxList>
          <ComboboxEmpty>No results</ComboboxEmpty>
        </ComboboxContent>
      </Combobox>
    </form>
  )

  const input = screen.getByRole("combobox", { name: "Destination" })
  await user.type(input, "xyz")
  expect(await screen.findByText("No results")).toBeVisible()
  await user.clear(input)
  await user.type(input, "lon")
  expect(await screen.findByRole("option", { name: "London" })).toBeVisible()
  expect(screen.queryByRole("option", { name: "Amsterdam" })).toBeNull()
  await user.keyboard("{ArrowDown}{Enter}")
  expect(input).toHaveValue("London")
  const form = screen.getByRole<HTMLFormElement>("form")
  expect(new FormData(form).get("city")).toBe("lhr")
  await user.click(screen.getByRole("button", { name: "Clear selection" }))
  expect(input).toHaveFocus()
  expect(input).toHaveValue("")
})

it("names selected chips and removes them by button or Backspace", async () => {
  const user = userEvent.setup()
  render(
    <Combobox multiple items={["Green", "Red"]} defaultValue={["Green", "Red"]}>
      <ComboboxLabel>Colors</ComboboxLabel>
      <ComboboxChips>
        <ComboboxValue>
          {({ labels }) => labels.map((color) => (
            <ComboboxChip key={color} value={color} />
          ))}
        </ComboboxValue>
        <ComboboxChipsInput />
      </ComboboxChips>
      <ComboboxContent><ComboboxList /></ComboboxContent>
    </Combobox>
  )
  await user.click(screen.getByRole("button", { name: "Remove Green" }))
  expect(screen.queryByRole("button", { name: "Remove Green" })).toBeNull()
  expect(screen.getByRole("button", { name: "Remove Red" })).toBeVisible()
  await user.click(screen.getByRole("combobox", { name: "Colors" }))
  await user.keyboard("{Backspace}")
  expect(screen.queryByRole("button", { name: "Remove Red" })).toBeNull()
})
