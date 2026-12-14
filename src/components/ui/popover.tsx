"use client"

import {
  Popover,
  PopoverClose,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger,
} from "@ui-sdk/react/popover"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function PopoverContent({
  className,
  ...props
}: StyledProps<typeof PopoverContentPrimitive>) {
  return (
    <PopoverContentPrimitive
      align="center"
      side="bottom"
      sideOffset={4}
      className={cn(
        "z-50 flex max-h-(--available-height) w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-2.5 overflow-y-auto overscroll-contain rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none",
        "transition-[scale,opacity] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none data-[presentation=sheet]:w-full data-[presentation=sheet]:rounded-b-none",
        className
      )}
      {...props}
    />
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({
  className,
  ...props
}: StyledProps<typeof PopoverTitlePrimitive>) {
  return <PopoverTitlePrimitive className={cn("font-medium", className)} {...props} />
}

function PopoverDescription({
  className,
  ...props
}: StyledProps<typeof PopoverDescriptionPrimitive>) {
  return (
    <PopoverDescriptionPrimitive
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
