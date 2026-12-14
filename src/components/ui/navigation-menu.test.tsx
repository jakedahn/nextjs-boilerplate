import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, it } from "vitest"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

function SiteNavigation() {
  return (
    <NavigationMenu aria-label="Documentation">
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/install" current>
              Install
            </NavigationMenuLink>
            <NavigationMenuLink href="/deploy">Deploy</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

it("opens a navigation panel, moves through links and returns focus", async () => {
  const user = userEvent.setup()
  render(<SiteNavigation />)
  const trigger = screen.getByRole("button", { name: "Guides" })

  await user.tab()
  await user.keyboard("{ArrowDown}")
  const first = await screen.findByRole("link", { name: "Install", current: "page" })
  await waitFor(() => expect(first).toHaveFocus())
  await user.keyboard("{ArrowDown}")
  expect(screen.getByRole("link", { name: "Deploy" })).toHaveFocus()
  await user.keyboard("{Escape}")
  await waitFor(() => expect(trigger).toHaveFocus())
  expect(trigger).toHaveAttribute("aria-expanded", "false")
})

it("lets an agent open a navigation panel by name", async () => {
  const agent = createAgent()
  render(<SiteNavigation />)
  await act(async () => {
    const result = await agent.act({
      steps: [{ ref: "Documentation", action: "setValue", args: ["Guides"] }],
    })
    expect(result.ok, result.error?.message).toBe(true)
  })
  expect(await screen.findByRole("link", { name: "Deploy" })).toBeVisible()
})
