import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it } from "vitest"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

function Editor() {
  return (
    <ResizablePanelGroup aria-label="Workspace" step={5}>
      <ResizablePanel defaultSize={30} minSize={20} collapsible>
        Files
      </ResizablePanel>
      <ResizableHandle aria-label="Resize files" withHandle />
      <ResizablePanel>Editor</ResizablePanel>
    </ResizablePanelGroup>
  )
}

it("resizes and collapses the side panel from the keyboard", async () => {
  const user = userEvent.setup()
  render(<Editor />)
  const handle = screen.getByRole("separator", { name: "Resize files" })
  await user.tab()
  expect(handle).toHaveFocus()
  expect(handle).toHaveAttribute("aria-valuenow", "30")
  await user.keyboard("{ArrowRight}")
  expect(handle).toHaveAttribute("aria-valuenow", "35")
  await user.keyboard("{ArrowLeft}{Enter}")
  expect(handle).toHaveAttribute("aria-valuenow", "0")
  await user.keyboard("{Enter}")
  expect(handle).toHaveAttribute("aria-valuenow", "30")
})

it("lets an agent set the panel layout", async () => {
  const agent = createAgent()
  render(<Editor />)
  await act(async () => {
    const result = await agent.act({
      steps: [{ ref: "Workspace", action: "setLayout", args: [[40, 60]] }],
    })
    expect(result.ok, result.error?.message).toBe(true)
  })
  expect(screen.getByRole("separator")).toHaveAttribute("aria-valuenow", "40")
})
