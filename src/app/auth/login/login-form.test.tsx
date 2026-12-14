import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { signIn, signUp } from "@/app/auth/login/actions"
import { LoginForm } from "@/app/auth/login/login-form"

vi.mock("@/app/auth/login/actions", () => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
}))

const agent = createAgent()

describe("LoginForm", () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(signIn).mockResolvedValue({})
    vi.mocked(signUp).mockResolvedValue({})
  })

  it.each([
    ["Sign in", signIn, signUp],
    ["Create account", signUp, signIn],
  ] as const)("submits the credentials to %s only", async (name, action, other) => {
    const user = userEvent.setup()
    render(<LoginForm />)

    await user.type(screen.getByLabelText("Email"), "person@example.com")
    await user.type(screen.getByLabelText("Password"), "example-password")
    await user.click(screen.getByRole("button", { name }))

    await waitFor(() => expect(action).toHaveBeenCalledOnce())
    expect(other).not.toHaveBeenCalled()
    expect(Object.fromEntries(vi.mocked(action).mock.calls[0][1])).toMatchObject({
      email: "person@example.com",
      password: "example-password",
    })
  })

  it("connects required field errors and prevents an empty submission", async () => {
    const user = userEvent.setup()
    render(<LoginForm />)
    await user.click(screen.getByRole("button", { name: "Sign in" }))
    for (const label of ["Email", "Password"]) {
      const control = screen.getByLabelText(label)
      expect(control).toHaveAttribute("aria-invalid", "true")
      await waitFor(() => expect(control).toHaveAccessibleDescription(/.+/))
    }
    expect(signIn).not.toHaveBeenCalled()
  })

  it("associates a server validation error with the password field", async () => {
    const user = userEvent.setup()
    vi.mocked(signIn).mockResolvedValue({ errors: { password: ["Too short"] } })
    render(<LoginForm />)
    await user.type(screen.getByLabelText("Email"), "person@example.com")
    const password = screen.getByLabelText("Password")
    await user.type(password, "short{Enter}")
    await screen.findByText("Too short")
    expect(password).toHaveAccessibleDescription("Too short")
    expect(password).toHaveAttribute("aria-invalid", "true")
    expect(signUp).not.toHaveBeenCalled()
  })

  it("exposes named controls to UI SDK and keeps passwords out of snapshots", async () => {
    render(<LoginForm />)
    const entries = agent.snapshot().filter((entry) => !entry.offPage)
    expect(entries.map((entry) => entry.label)).toEqual(
      expect.arrayContaining(["Email", "Password", "Sign in", "Create account"])
    )
    await act(async () => {
      const result = await agent.act({
        steps: [
          { ref: "Email", action: "setValue", args: ["person@example.com"] },
          { ref: "Password", action: "setValue", args: ["example-password"] },
        ],
      })
      expect(result.ok, result.error?.message).toBe(true)
    })
    expect(screen.getByLabelText("Email")).toHaveValue("person@example.com")
    expect(screen.getByLabelText("Password")).toHaveValue("example-password")
    expect(JSON.stringify(agent.snapshot())).not.toContain("example-password")
  })
})
