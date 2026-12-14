import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"

import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Switch } from "@/components/ui/switch"

it("labels controls and includes keyboard selections in form data", async () => {
  const user = userEvent.setup()
  render(
    <form aria-label="Preferences">
      <Field name="reminders">
        <FieldLabel>Reminders</FieldLabel>
        <Switch value="enabled" />
      </Field>
      <Field name="terms">
        <Checkbox value="accepted" />
        <FieldLabel>Accept terms</FieldLabel>
        <FieldDescription>Required to continue</FieldDescription>
      </Field>
    </form>
  )

  const reminders = screen.getByRole("switch", { name: "Reminders" })
  const terms = screen.getByRole("checkbox", { name: "Accept terms" })
  expect(terms).toHaveAccessibleDescription("Required to continue")
  await user.tab()
  expect(reminders).toHaveFocus()
  await user.keyboard(" ")
  await user.tab()
  expect(terms).toHaveFocus()
  await user.keyboard(" ")
  expect(reminders).toBeChecked()
  expect(terms).toBeChecked()
  const form = screen.getByRole<HTMLFormElement>("form")
  expect(Object.fromEntries(new FormData(form))).toEqual({
    reminders: "enabled",
    terms: "accepted",
  })
})

it("focuses a grouped textarea when its addon is pressed", async () => {
  const user = userEvent.setup()
  render(
    <Field name="notes">
      <FieldLabel>Notes</FieldLabel>
      <InputGroup>
        <InputGroupAddon>Details</InputGroupAddon>
        <InputGroupTextarea />
      </InputGroup>
    </Field>
  )

  await user.click(screen.getByText("Details"))
  const notes = screen.getByRole("textbox", { name: "Notes" })
  expect(notes).toHaveFocus()
  await user.keyboard("First line{Enter}Second line")
  expect(notes).toHaveValue("First line\nSecond line")
})
