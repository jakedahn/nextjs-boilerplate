import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it, vi } from "vitest"

import {
  Sidebar,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { useIsMobile } from "@/hooks/use-mobile"

vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: vi.fn(() => false) }))

it("toggles an uncontrolled sidebar and keeps the composed link accessible", async () => {
  const user = userEvent.setup()
  const onOpenChange = vi.fn()
  const agent = createAgent()
  render(
    <SidebarProvider onOpenChange={onOpenChange}>
      <SidebarTrigger />
      <Sidebar dir="rtl" collapsible="icon">
        <SidebarMenuButton tooltip="Projects" render={<a href="/projects" />}>
          All projects
        </SidebarMenuButton>
      </Sidebar>
    </SidebarProvider>
  )
  const trigger = screen.getByRole("button", { name: "Toggle Sidebar" })
  expect(agent.snapshot().map(({ label }) => label)).toContain("Toggle Sidebar")
  await user.click(trigger)
  expect(onOpenChange).toHaveBeenCalledWith(false)
  expect(trigger).toHaveAttribute("aria-expanded", "false")
  const link = screen.getByRole("link", { name: "All projects" })
  expect(link).toHaveAttribute("href", "/projects")
  expect(link.closest("[dir]")).toHaveAttribute("dir", "rtl")
  await user.keyboard("{Control>}b{/Control}")
  expect(trigger).toHaveAttribute("aria-expanded", "true")
})

it("dismisses the mobile sheet and returns focus to the toggle", async () => {
  vi.mocked(useIsMobile).mockReturnValue(true)
  const user = userEvent.setup()
  render(
    <SidebarProvider>
      <SidebarTrigger />
      <Sidebar>Projects</Sidebar>
    </SidebarProvider>
  )
  const trigger = screen.getByRole("button", { name: "Toggle Sidebar" })
  await user.click(trigger)
  const sheet = await screen.findByRole("dialog", { name: "Sidebar" })
  expect(sheet).toHaveTextContent("Projects")
  await user.keyboard("{Escape}")
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(trigger).toHaveAttribute("aria-expanded", "false")
})
