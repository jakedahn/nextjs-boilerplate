"use client"

import {
  Menu as DropdownMenu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup as DropdownMenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup as DropdownMenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub as DropdownMenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger as DropdownMenuTrigger,
} from "@ui-sdk/react/menu"
import { CheckIcon, ChevronRightIcon } from "lucide-react"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

const contentStyles =
  "max-h-(--available-height) min-w-32 origin-(--transform-origin) overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md outline-none transition-[scale,opacity] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none"

const itemStyles =
  "relative flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

function DropdownMenuContent({
  align = "start",
  sideOffset = 4,
  className,
  ...props
}: StyledProps<typeof MenuContent>) {
  return (
    <MenuContent
      align={align}
      sideOffset={sideOffset}
      className={cn(contentStyles, className)}
      {...props}
    />
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: StyledProps<typeof MenuGroupLabel> & { inset?: boolean }) {
  return (
    <MenuGroupLabel
      className={cn(
        "px-1.5 py-1 text-xs font-medium text-muted-foreground",
        inset && "pl-7",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant,
  ...props
}: StyledProps<typeof MenuItem> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuItem
      destructive={variant === "destructive"}
      className={cn(
        itemStyles,
        "data-destructive:text-destructive data-destructive:data-highlighted:bg-destructive/10 data-destructive:data-highlighted:text-destructive",
        inset && "pl-7",
        className
      )}
      {...props}
    />
  )
}

type ItemWithIcon<T extends React.ElementType> = Omit<StyledProps<T>, "children"> & {
  inset?: boolean
  children: React.ReactNode
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: ItemWithIcon<typeof MenuSubTrigger>) {
  return (
    <MenuSubTrigger
      className={cn(itemStyles, "data-open:bg-accent", inset && "pl-7", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon aria-hidden="true" className="ms-auto rtl:rotate-180" />
    </MenuSubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  ...props
}: StyledProps<typeof MenuSubContent>) {
  return (
    <MenuSubContent className={cn(contentStyles, className)} {...props} />
  )
}

function ItemCheck() {
  return (
    <MenuItemIndicator className="absolute end-2">
      <CheckIcon aria-hidden="true" />
    </MenuItemIndicator>
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  inset,
  ...props
}: ItemWithIcon<typeof MenuCheckboxItem>) {
  return (
    <MenuCheckboxItem
      className={cn(itemStyles, "pe-8", inset && "ps-7", className)}
      {...props}
    >
      {children}
      <ItemCheck />
    </MenuCheckboxItem>
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: ItemWithIcon<typeof MenuRadioItem>) {
  return (
    <MenuRadioItem
      className={cn(itemStyles, "pe-8", inset && "ps-7", className)}
      {...props}
    >
      {children}
      <ItemCheck />
    </MenuRadioItem>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: StyledProps<typeof MenuSeparator>) {
  return <MenuSeparator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
}

function DropdownMenuShortcut({
  className,
  ...props
}: StyledProps<typeof MenuShortcut>) {
  return (
    <MenuShortcut
      className={cn("ms-auto text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
