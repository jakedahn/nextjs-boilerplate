"use client"

import {
  ScrollArea as ScrollAreaPrimitive,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function ScrollArea({
  className,
  children,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  role,
  ...props
}: Omit<StyledProps<typeof ScrollAreaPrimitive>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <ScrollAreaPrimitive className={cn("relative", className)} {...props}>
      <ScrollAreaViewport
        role={role ?? (label || labelledBy ? "region" : undefined)}
        aria-label={label}
        aria-labelledby={labelledBy}
        className="size-full rounded-[inherit] transition-shadow outline-none focus-visible:ring-3 focus-visible:ring-muted-foreground"
      >
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollBar />
      <ScrollBar orientation="horizontal" />
      <ScrollAreaCorner />
    </ScrollAreaPrimitive>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: Omit<StyledProps<typeof ScrollAreaScrollbar>, "children">) {
  return (
    <ScrollAreaScrollbar
      orientation={orientation}
      className={cn(
        "touch-none p-px opacity-0 transition-opacity select-none data-visible:opacity-100 data-horizontal:h-2.5 data-vertical:w-2.5",
        className
      )}
      {...props}
    >
      <ScrollAreaThumb className="rounded-full bg-muted-foreground/85 data-horizontal:h-full data-vertical:w-full" />
    </ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
