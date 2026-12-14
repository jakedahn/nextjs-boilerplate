"use client"

import {
  HoverCard,
  HoverCardContent as HoverCardContentPrimitive,
  HoverCardTrigger,
} from "@ui-sdk/react/hover-card"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function HoverCardContent({
  className,
  ...props
}: StyledProps<typeof HoverCardContentPrimitive>) {
  return (
    <HoverCardContentPrimitive
      side="bottom"
      sideOffset={4}
      align="center"
      alignOffset={4}
      className={cn(
        "z-50 w-64 max-w-(--available-width) origin-(--transform-origin) rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none transition-[scale,opacity] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
