import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it, vi } from "vitest"

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"

it("filters a named command palette and runs the highlighted command", async () => {
  const user = userEvent.setup()
  const onAction = vi.fn()
  const agent = createAgent()
  render(
    <CommandDialog defaultOpen>
      <Command onAction={onAction}>
        <CommandInput />
        <CommandEmpty>No matches</CommandEmpty>
        <CommandList>
          <CommandGroup heading="Files">
            <CommandItem value="new">New file</CommandItem>
            <CommandItem value="open">Open file</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )

  expect(await screen.findByRole("dialog", { name: "Command Palette" })).toBeVisible()
  const search = screen.getByRole("combobox", { name: "Search commands" })
  expect(agent.snapshot().map(({ label }) => label)).toContain("Search commands")
  await user.type(search, "xyz")
  expect(screen.getByText("No matches")).toBeVisible()
  await user.keyboard("{Escape}open{Enter}")
  expect(onAction).toHaveBeenCalledWith(
    "open",
    expect.objectContaining({ event: expect.any(KeyboardEvent) })
  )
  expect(search).toHaveFocus()
})
