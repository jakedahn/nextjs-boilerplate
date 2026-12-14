import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar"

it("invokes a context menu action from the keyboard", async () => {
  const user = userEvent.setup()
  const handleSelect = vi.fn()
  render(
    <ContextMenu>
      <ContextMenuTrigger>Document</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onSelect={handleSelect}>Rename</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )

  await user.tab()
  const trigger = screen.getByText("Document")
  expect(trigger).toHaveFocus()
  // jsdom doesn't dispatch the native contextmenu event for Shift+F10.
  fireEvent.contextMenu(trigger)
  const item = await screen.findByRole("menuitem", { name: "Rename" })
  await waitFor(() => expect(item).toHaveFocus())
  await user.keyboard("{Enter}")
  expect(handleSelect).toHaveBeenCalledOnce()
})

it("moves between menubar menus and toggles a checkbox", async () => {
  const user = userEvent.setup()
  render(
    <Menubar aria-label="Editor">
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem value="auto-save">Auto save</MenubarCheckboxItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem value="rulers">Show rulers</MenubarCheckboxItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )

  await user.tab()
  await user.keyboard("{ArrowRight}{ArrowDown}")
  const rulers = await screen.findByRole("menuitemcheckbox", { name: "Show rulers" })
  await waitFor(() => expect(rulers).toHaveFocus())
  await user.keyboard(" ")
  expect(rulers).toBeChecked()
})
