"use client"

import { MenuContextTrigger } from "@ui-sdk/react/menu"

import { DropdownMenuContent } from "@/components/ui/dropdown-menu"
import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function ContextMenuTrigger({
  className,
  ...props
}: StyledProps<typeof MenuContextTrigger>) {
  return (
    <MenuContextTrigger
      tabIndex={0}
      className={cn("select-none", className)}
      {...props}
    />
  )
}

function ContextMenuContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      side="right"
      alignOffset={4}
      sideOffset={0}
      className={cn("min-w-36", className)}
      {...props}
    />
  )
}

export { ContextMenuTrigger, ContextMenuContent }
export {
  DropdownMenu as ContextMenu,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuCheckboxItem as ContextMenuCheckboxItem,
  DropdownMenuRadioItem as ContextMenuRadioItem,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuSeparator as ContextMenuSeparator,
  DropdownMenuShortcut as ContextMenuShortcut,
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuSub as ContextMenuSub,
  DropdownMenuSubContent as ContextMenuSubContent,
  DropdownMenuSubTrigger as ContextMenuSubTrigger,
  DropdownMenuRadioGroup as ContextMenuRadioGroup,
} from "@/components/ui/dropdown-menu"
