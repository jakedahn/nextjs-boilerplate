import { fireEvent, render, screen, within } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it } from "vitest"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"

it("exposes a named scrolling region and a fallback while the avatar loads", () => {
  const agent = createAgent()
  render(
    <ScrollArea aria-label="Members">
      <Avatar aria-label="Ada" role="img">
        <AvatarImage src="/ada.jpg" alt="" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
    </ScrollArea>
  )
  expect(agent.snapshot().map((entry) => entry.label)).toEqual(["Members", "Ada"])
  const list = screen.getByRole("region", { name: "Members" })
  const avatar = within(list).getByRole("img", { name: "Ada" })
  expect(within(avatar).getByText("AL")).toBeVisible()
  fireEvent.load(screen.getByAltText(""))
  expect(avatar).toHaveAttribute("data-loading-status", "loaded")
  expect(within(avatar).queryByText("AL")).not.toBeInTheDocument()
})
