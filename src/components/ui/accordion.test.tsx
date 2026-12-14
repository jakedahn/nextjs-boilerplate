import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it } from "vitest"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

function Help() {
  return (
    <Accordion aria-label="Shipping information">
      <AccordionItem value="delivery">
        <AccordionTrigger>Delivery</AccordionTrigger>
        <AccordionContent>Two days</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Returns</AccordionTrigger>
        <AccordionContent>
          <Collapsible>
            <CollapsibleTrigger>Refund policy</CollapsibleTrigger>
            <CollapsibleContent>Within 30 days</CollapsibleContent>
          </Collapsible>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

it("opens one section at a time and exposes a nested disclosure", async () => {
  const user = userEvent.setup()
  render(<Help />)
  await user.tab()
  await user.keyboard("{Enter}")
  expect(screen.getByText("Two days")).toBeVisible()
  await user.tab()
  await user.keyboard(" ")
  expect(screen.getByRole("button", { name: "Delivery", expanded: false })).toBeVisible()
  await user.tab()
  await user.keyboard("{Enter}")
  expect(screen.getByText("Within 30 days")).toBeVisible()
})

it("lets an agent open the section and its disclosure by name", async () => {
  const agent = createAgent()
  render(<Help />)
  await act(async () => {
    const result = await agent.act({
      steps: [{ ref: "Shipping information", action: "open", args: ["Returns"] }],
    })
    expect(result.ok, result.error?.message).toBe(true)
  })
  await act(async () => {
    const result = await agent.act({
      steps: [{ ref: "Refund policy", action: "setOpen", args: [true] }],
    })
    expect(result.ok, result.error?.message).toBe(true)
  })
  expect(screen.getByText("Within 30 days")).toBeVisible()
})
