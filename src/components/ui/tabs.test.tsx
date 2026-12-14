import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it } from "vitest"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function Settings() {
  return (
    <Tabs defaultValue="profile" orientation="vertical">
      <TabsList aria-label="Settings" variant="line">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="privacy">Privacy</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">Edit your name</TabsContent>
      <TabsContent value="privacy">Manage permissions</TabsContent>
    </Tabs>
  )
}

it("uses vertical arrow keys and shows the selected tab's panel", async () => {
  const user = userEvent.setup()
  render(<Settings />)
  const current = screen.getByRole("tab", { name: "Profile", selected: true })
  await user.tab()
  expect(current).toHaveFocus()
  await user.keyboard("{ArrowDown}")
  expect(screen.getByRole("tab", { name: "Privacy", selected: true })).toHaveFocus()
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Manage permissions")
  await user.keyboard("{ArrowUp}")
  expect(current).toHaveFocus()
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Edit your name")
})

it("lets an agent select a named tab", async () => {
  const agent = createAgent()
  render(<Settings />)
  await act(async () => {
    const result = await agent.act({
      steps: [{ ref: "Settings", action: "setValue", args: ["Privacy"] }],
    })
    expect(result.ok, result.error?.message).toBe(true)
  })
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Manage permissions")
})
