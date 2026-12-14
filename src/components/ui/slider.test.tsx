import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Slider } from "@/components/ui/slider"

describe("Slider", () => {
  it("renders exactly one thumb with no value", () => {
    const { container } = render(<Slider />)
    expect(
      container.querySelectorAll('[data-slot="slider-thumb"]')
    ).toHaveLength(1)
  })

  it("renders exactly one thumb with a single defaultValue", () => {
    render(<Slider aria-label="Volume" defaultValue={50} />)
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveValue("50")
  })

  it("renders exactly two thumbs with a range defaultValue", () => {
    const { container } = render(<Slider defaultValue={[10, 90]} />)
    expect(
      container.querySelectorAll('[data-slot="slider-thumb"]')
    ).toHaveLength(2)
  })

  it("moves the named range thumbs independently and submits their values", async () => {
    const user = userEvent.setup()
    render(
      <form aria-label="Filter">
        <Slider
          name="price"
          aria-label="Price"
          defaultValue={[10, 90]}
          thumbLabels={["Minimum price", "Maximum price"]}
        />
      </form>
    )

    await user.tab()
    expect(screen.getByRole("slider", { name: "Minimum price" })).toHaveFocus()
    await user.keyboard("{ArrowRight}{Tab}")
    expect(screen.getByRole("slider", { name: "Maximum price" })).toHaveFocus()
    await user.keyboard("{ArrowLeft}")

    const form = screen.getByRole<HTMLFormElement>("form")
    expect(new FormData(form).get("price")).toBe("11/89")
  })
})
