import { render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it } from "vitest"

import {
  createScrollAreaController,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"

it("exposes a named chat log and follows new messages by default", () => {
  const agent = createAgent()
  const controller = createScrollAreaController()
  render(
    <MessageScroller controller={controller}>
      <MessageScrollerViewport>
        <MessageScrollerContent>
          <MessageScrollerItem messageId="welcome">Hello</MessageScrollerItem>
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerButton />
    </MessageScroller>
  )
  expect(screen.getByRole("log", { name: "Messages" })).toHaveTextContent("Hello")
  expect(agent.snapshot().map(({ label }) => label)).toContain("Messages")
  expect(controller.isSticking()).toBe(true)
})
