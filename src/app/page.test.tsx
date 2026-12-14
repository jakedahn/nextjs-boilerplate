import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it, vi } from "vitest"

import Home from "@/app/page"

const setTheme = vi.fn()
vi.mock("next-themes", () => ({ useTheme: () => ({ setTheme }) }))

it("selects a theme by keyboard and returns focus to the trigger", async () => {
  const user = userEvent.setup()
  render(<Home />)
  const trigger = screen.getByRole("button", { name: "Toggle theme" })
  await user.tab()
  await user.keyboard("{ArrowDown}")
  const first = await screen.findByRole("menuitem", { name: "Light" })
  await waitFor(() => expect(first).toHaveFocus())
  await user.keyboard("{ArrowDown}{Enter}")

  expect(setTheme).toHaveBeenCalledWith("dark")
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(trigger).toHaveAttribute("aria-expanded", "false")
})

it("lets a UI SDK agent operate both home page controls by name", async () => {
  const agent = createAgent()
  render(<Home />)
  expect(agent.snapshot().map((entry) => entry.label)).toEqual(
    expect.arrayContaining(["Toggle theme", "Choose a date"])
  )
  await act(async () => {
    await agent.act({
      steps: [{ ref: "Toggle theme", action: "setOpen", args: [true] }],
    })
  })
  await act(async () => {
    const result = await agent.act({
      steps: [
        { ref: "Toggle theme", action: "press", args: ["System"] },
        { ref: "Choose a date", action: "setMonth", args: ["2027-01"] },
        { ref: "Choose a date", action: "setValue", args: ["2027-01-15"] },
      ],
    })
    expect(result.ok, result.error?.message).toBe(true)
  })
  expect(setTheme).toHaveBeenCalledWith("system")
  expect(screen.getByRole("gridcell", { selected: true })).toHaveAttribute(
    "data-value",
    "2027-01-15"
  )
})
