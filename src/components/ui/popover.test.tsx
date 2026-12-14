import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

it("moves focus into a popover and back to its trigger", async () => {
  const user = userEvent.setup()
  render(
    <Popover>
      <PopoverTrigger>Show details</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Details</PopoverTitle>
        <PopoverClose>Done</PopoverClose>
      </PopoverContent>
    </Popover>
  )
  const trigger = screen.getByRole("button", { name: "Show details" })
  await user.tab()
  await user.keyboard("{Enter}")
  const dialog = await screen.findByRole("dialog", { name: "Details" })
  const close = screen.getByRole("button", { name: "Done" })
  await waitFor(() => expect(close).toHaveFocus())
  await user.keyboard("{Enter}")
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(dialog).not.toBeInTheDocument()
})

it("shows a hover card on keyboard focus without hijacking the link", async () => {
  const user = userEvent.setup()
  render(
    <HoverCard delay={0}>
      <HoverCardTrigger href="/profile">Profile</HoverCardTrigger>
      <HoverCardContent>Account details</HoverCardContent>
    </HoverCard>
  )
  const link = screen.getByRole("link", { name: "Profile" })
  expect(link).toHaveAttribute("href", "/profile")
  await user.tab()
  expect(await screen.findByText("Account details")).toBeInTheDocument()
  await user.keyboard("{Escape}")
  await waitFor(() => expect(screen.queryByText("Account details")).toBeNull())
  expect(link).toHaveFocus()
})

it("describes a control with a keyboard-dismissible tooltip", async () => {
  const user = userEvent.setup()
  render(
    <Tooltip>
      <TooltipTrigger>Archive</TooltipTrigger>
      <TooltipContent>Move to archive</TooltipContent>
    </Tooltip>
  )
  await user.tab()
  const trigger = screen.getByRole("button", { name: "Archive" })
  const tooltip = await screen.findByRole("tooltip")
  expect(trigger).toHaveAccessibleDescription("Move to archive")
  expect(tooltip).toHaveAttribute("data-open")
  await user.keyboard("{Escape}")
  await waitFor(() => expect(tooltip).toHaveAttribute("data-closed"))
  expect(trigger).toHaveFocus()
})
