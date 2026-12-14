"use client"

import * as React from "react"
import * as Primitive from "@ui-sdk/react/command"
import { SearchIcon } from "lucide-react"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { InputGroup, InputGroupAddon } from "@/components/ui/input-group"

function Command({
  className,
  ...props
}: StyledProps<typeof Primitive.Command>) {
  return (
    <Primitive.Command
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-xl! bg-popover p-1 text-popover-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn("overflow-hidden rounded-xl! p-0", className)}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: StyledProps<typeof Primitive.CommandInput>) {
  return (
    <div data-slot="command-input-wrapper" className="p-1 pb-0">
      <InputGroup className="h-8! rounded-lg! bg-input/30 shadow-none! *:data-[slot=input-group-addon]:pl-2!">
        <Primitive.CommandInput
          aria-label="Search commands"
          className={cn(
            "w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-4 shrink-0 opacity-50" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function CommandList({
  className,
  ...props
}: StyledProps<typeof Primitive.CommandList>) {
  return (
    <Primitive.CommandList
      className={cn(
        "no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto outline-none",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: StyledProps<typeof Primitive.CommandEmpty>) {
  return (
    <Primitive.CommandEmpty
      className={cn("py-6 text-center text-sm", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  children,
  heading,
  ...props
}: Omit<StyledProps<typeof Primitive.CommandGroup>, "children"> & {
  children?: React.ReactNode
  heading?: React.ReactNode
}) {
  return (
    <Primitive.CommandGroup
      className={cn("overflow-hidden p-1 text-foreground", className)}
      {...props}
    >
      {heading && <CommandGroupLabel>{heading}</CommandGroupLabel>}
      {children}
    </Primitive.CommandGroup>
  )
}

function CommandGroupLabel({
  className,
  ...props
}: StyledProps<typeof Primitive.CommandGroupLabel>) {
  return (
    <Primitive.CommandGroupLabel
      className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: StyledProps<typeof Primitive.CommandSeparator>) {
  return (
    <Primitive.CommandSeparator
      className={cn("-mx-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function CommandItem({
  className,
  ...props
}: StyledProps<typeof Primitive.CommandItem>) {
  return (
    <Primitive.CommandItem
      className={cn(
        "group/command-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted data-highlighted:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function CommandShortcut({
  className,
  ...props
}: StyledProps<typeof Primitive.CommandShortcut>) {
  return (
    <Primitive.CommandShortcut
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground group-data-highlighted/command-item:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
