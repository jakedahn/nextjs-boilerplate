"use client"

import { Menubar as MenubarPrimitive } from "@ui-sdk/react/menubar"

import {
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function Menubar({ className, ...props }: StyledProps<typeof MenubarPrimitive>) {
  return (
    <MenubarPrimitive
      className={cn("flex h-8 items-center gap-0.5 rounded-lg border p-[3px]", className)}
      {...props}
    />
  )
}

function MenubarTrigger({
  className,
  ...props
}: StyledProps<typeof DropdownMenuTrigger>) {
  return (
    <DropdownMenuTrigger
      className={cn(
        "flex items-center rounded-sm px-1.5 py-0.5 text-sm font-medium select-none hover:bg-muted focus-visible:outline-2 aria-expanded:bg-muted",
        className
      )}
      {...props}
    />
  )
}

function MenubarContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      alignOffset={-4}
      sideOffset={8}
      className={cn("min-w-36", className)}
      {...props}
    />
  )
}

export { Menubar, MenubarTrigger, MenubarContent }
export {
  DropdownMenu as MenubarMenu,
  DropdownMenuGroup as MenubarGroup,
  DropdownMenuSeparator as MenubarSeparator,
  DropdownMenuLabel as MenubarLabel,
  DropdownMenuItem as MenubarItem,
  DropdownMenuShortcut as MenubarShortcut,
  DropdownMenuCheckboxItem as MenubarCheckboxItem,
  DropdownMenuRadioGroup as MenubarRadioGroup,
  DropdownMenuRadioItem as MenubarRadioItem,
  DropdownMenuSub as MenubarSub,
  DropdownMenuSubTrigger as MenubarSubTrigger,
  DropdownMenuSubContent as MenubarSubContent,
} from "@/components/ui/dropdown-menu"
