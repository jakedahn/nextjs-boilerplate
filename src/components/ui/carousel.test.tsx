import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

beforeEach(() => {
  // jsdom has no layout. Give each slide the width of the viewport.
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(320)
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(640)
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(320)
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(
    function (this: HTMLElement) {
      return this.previousElementSibling ? 320 : 0
    }
  )
})

afterEach(() => {
  vi.restoreAllMocks()
})

function Gallery() {
  return (
    <Carousel aria-label="Featured projects">
      <CarouselContent>
        <CarouselItem>Map</CarouselItem>
        <CarouselItem>Gallery</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}

it("supports keyboard paging and names the controls", async () => {
  const user = userEvent.setup()
  render(<Gallery />)
  const previous = screen.getByRole("button", { name: "Previous slide" })
  const next = screen.getByRole("button", { name: "Next slide" })
  expect(next).not.toHaveAttribute("aria-disabled")
  expect(previous).toHaveAttribute("aria-disabled", "true")
  await user.tab()
  await user.keyboard("{ArrowRight}")
  expect(next).toHaveAttribute("aria-disabled", "true")
  expect(previous).not.toHaveAttribute("aria-disabled")
  await user.keyboard("{ArrowLeft}")
  expect(previous).toHaveAttribute("aria-disabled", "true")
})

it("lets an agent page through slides", async () => {
  const agent = createAgent()
  render(<Gallery />)
  await act(async () => {
    const result = await agent.act({
      steps: [{ ref: "Featured projects", action: "next" }],
    })
    expect(result.ok, result.error?.message).toBe(true)
  })
  expect(screen.getByText("Gallery")).toHaveAttribute("data-active")
})
