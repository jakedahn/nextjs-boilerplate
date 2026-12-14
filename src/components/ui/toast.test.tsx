import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import { createToaster, Toaster, toast } from "@/components/ui/toast"

describe("Toaster", () => {
  it("shows and dismisses a notification from the shared queue", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Button onClick={() => toast.success("Saved")}>Save</Button>
        <Toaster />
      </>
    )

    await user.click(screen.getByRole("button", { name: "Save" }))
    expect(await screen.findByText("Saved")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Close toast" }))
    await waitFor(() => expect(screen.queryByText("Saved")).not.toBeInTheDocument())
  })

  it("runs an action from a dedicated queue", async () => {
    const user = userEvent.setup()
    const notify = createToaster()
    const restore = vi.fn()
    render(
      <Toaster toaster={notify}>
        <Button
          onClick={() =>
            notify("Archived", {
              action: { label: "Undo", onAction: restore },
              description: "Your changes were saved",
            })
          }
        >
          Archive
        </Button>
      </Toaster>
    )

    await user.click(screen.getByRole("button", { name: "Archive" }))
    expect(await screen.findByText("Your changes were saved")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Undo" }))
    expect(restore).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByText("Archived")).not.toBeInTheDocument())
  })
})
