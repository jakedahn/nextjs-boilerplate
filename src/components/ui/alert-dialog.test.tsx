import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

describe("AlertDialog", () => {
  it("closes the dialog and fires onClick when Action is clicked", async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()
    const handleChange = vi.fn()

    render(
      <AlertDialog defaultOpen onOpenChange={handleChange}>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          <AlertDialogAction onClick={handleClick}>Continue</AlertDialogAction>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    )

    expect(screen.getByText("Are you sure?")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Continue" }))

    expect(handleClick).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith(
      false,
      expect.objectContaining({ returnValue: "confirm" })
    )
    expect(screen.queryByText("Are you sure?")).not.toBeInTheDocument()
  })

  it("closes the dialog when Cancel is clicked", async () => {
    const user = userEvent.setup()

    render(
      <AlertDialog defaultOpen>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          <AlertDialogAction>Continue</AlertDialogAction>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    )

    expect(screen.getByText("Are you sure?")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Cancel" }))

    expect(screen.queryByText("Are you sure?")).not.toBeInTheDocument()
  })

  it("initially focuses Cancel even when the action is first", async () => {
    const user = userEvent.setup()
    const action = vi.fn()
    render(
      <AlertDialog>
        <AlertDialogTrigger>Review changes</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Publish changes?</AlertDialogTitle>
          <AlertDialogAction onClick={action}>Publish</AlertDialogAction>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    )

    const trigger = screen.getByRole("button", { name: "Review changes" })
    await user.tab()
    await user.keyboard("{Enter}")
    const cancel = await screen.findByRole("button", { name: "Cancel" })
    await waitFor(() => expect(cancel).toHaveFocus())
    await user.keyboard("{Enter}")
    expect(action).not.toHaveBeenCalled()
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(screen.queryByRole("alertdialog")).toBeNull()
  })
})
