import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it, vi } from "vitest"

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"

it("validates a single field across slot groups and keeps the code out of snapshots", async ({ onTestFinished }) => {
  // jsdom lacks the ClipboardEvent constructor UI SDK uses to identify a paste.
  vi.stubGlobal("ClipboardEvent", class ClipboardEvent extends Event {})
  onTestFinished(() => {
    vi.unstubAllGlobals()
  })
  const agent = createAgent()
  const user = userEvent.setup()
  const onCommit = vi.fn()
  render(
    <form aria-label="Sign in">
      <InputOTP
        aria-label="Verification code"
        name="code"
        maxLength={4}
        required
        onValueCommit={onCommit}
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>
    </form>
  )

  const form = screen.getByRole<HTMLFormElement>("form")
  const input = screen.getByRole("textbox", { name: "Verification code" })
  expect(form.checkValidity()).toBe(false)
  await user.type(input, "12")
  expect(onCommit).not.toHaveBeenCalled()
  await user.paste("3-4")
  expect(onCommit).toHaveBeenCalledWith("1234", expect.any(Object))
  expect(input).toHaveValue("1234")
  expect(form.checkValidity()).toBe(true)
  expect(new FormData(form).get("code")).toBe("1234")
  const snapshot = agent.snapshot()
  expect(snapshot.map((entry) => entry.label)).toContain("Verification code")
  expect(JSON.stringify(snapshot)).not.toContain("1234")
})
