import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it } from "vitest"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

it("can open a named dialog through the agent and dismiss it by keyboard", async () => {
  const agent = createAgent()
  const user = userEvent.setup()
  render(
    <Dialog>
      <DialogTrigger>Invite a guest</DialogTrigger>
      <DialogContent>
        <DialogTitle>Guest access</DialogTitle>
        <DialogDescription>Share a link</DialogDescription>
      </DialogContent>
    </Dialog>
  )

  const trigger = screen.getByRole("button", { name: "Invite a guest" })
  await user.tab()
  expect(trigger).toHaveFocus()
  expect(agent.snapshot().map((entry) => entry.label)).toEqual(["Invite a guest"])
  await act(async () => {
    const result = await agent.act({
      steps: [{ ref: "Invite a guest", action: "setOpen", args: [true] }],
    })
    expect(result.ok, result.error?.message).toBe(true)
  })
  const dialog = await screen.findByRole("dialog", { name: "Guest access" })
  expect(dialog).toHaveAccessibleDescription("Share a link")
  const close = screen.getByRole("button", { name: "Close" })
  await waitFor(() => expect(close).toHaveFocus())
  await user.keyboard("{Escape}")
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(dialog).not.toBeInTheDocument()
})

it("closes a side sheet and restores focus to its trigger", async () => {
  const user = userEvent.setup()
  render(
    <Sheet>
      <SheetTrigger>Show navigation</SheetTrigger>
      <SheetContent side="left">
        <SheetTitle>Navigation</SheetTitle>
      </SheetContent>
    </Sheet>
  )
  const trigger = screen.getByRole("button", { name: "Show navigation" })
  await user.tab()
  await user.keyboard("{Enter}")
  const sheet = await screen.findByRole("dialog", { name: "Navigation" })
  expect(sheet).toHaveAttribute("data-side", "left")
  await user.click(screen.getByRole("button", { name: "Close" }))
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(sheet).not.toBeInTheDocument()
})

it("opens the drawer on the requested side and exposes a named handle", async () => {
  const user = userEvent.setup()
  render(
    <Drawer side="right" snapPoints={[0.2, 1]} showSwipeHandle>
      <DrawerTrigger>View changes</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Changes</DrawerTitle>
        <DrawerClose>Done</DrawerClose>
      </DrawerContent>
    </Drawer>
  )
  const trigger = screen.getByRole("button", { name: "View changes" })
  await user.click(trigger)
  const drawer = await screen.findByRole("dialog", { name: "Changes" })
  expect(drawer).toHaveAttribute("data-side", "right")
  expect(screen.getByRole("button", { name: "Resize drawer" })).toBeInTheDocument()
  await user.click(screen.getByRole("button", { name: "Done" }))
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(drawer).not.toBeInTheDocument()
})
