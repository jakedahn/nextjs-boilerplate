import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it } from "vitest"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

it("skips disabled items, submits the value and restores trigger focus", async () => {
  const user = userEvent.setup()
  render(
    <form aria-label="Account">
      <Select name="role" required>
        <SelectLabel>Role</SelectLabel>
        <SelectTrigger><SelectValue placeholder="Choose role" /></SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectGroupLabel>Permissions</SelectGroupLabel>
            <SelectItem value="read">Reader</SelectItem>
            <SelectItem value="write" disabled>Writer</SelectItem>
            <SelectItem value="edit">Editor</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </form>
  )

  const form = screen.getByRole<HTMLFormElement>("form")
  const trigger = screen.getByRole("combobox", { name: "Role" })
  expect(form.checkValidity()).toBe(false)
  await user.tab()
  await user.keyboard("{Enter}")
  const first = await screen.findByRole("option", { name: "Reader" })
  await waitFor(() => expect(first).toHaveFocus())
  await user.keyboard("{ArrowDown}{Enter}")
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(trigger).toHaveTextContent("Editor")
  expect(new FormData(form).get("role")).toBe("edit")
  expect(form.checkValidity()).toBe(true)
})

it("exposes named options to an agent before the list opens", async () => {
  const agent = createAgent()
  render(
    <Select items={[{ value: "us", label: "United States" }]}>
      <SelectLabel>Country</SelectLabel>
      <SelectTrigger><SelectValue /></SelectTrigger>
      <SelectContent />
    </Select>
  )
  const entries = agent.snapshot().filter((entry) => !entry.offPage)
  expect(entries.map((entry) => entry.label)).toEqual(["Country"])
  const option = entries[0].items?.[0]
  expect(option?.label).toBe("United States")
  await act(async () => {
    const result = await agent.act({
      steps: [{ ref: "Country", action: "setValue", args: [option?.label] }],
    })
    expect(result.ok, result.error?.message).toBe(true)
  })
  expect(screen.getByRole("combobox")).toHaveTextContent("United States")
})
