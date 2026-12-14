"use client"

import {
  Tooltip,
  TooltipArrow,
  TooltipContent as TooltipContentPrimitive,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function TooltipContent({
  className,
  children,
  ...props
}: StyledProps<typeof TooltipContentPrimitive>) {
  return (
    <TooltipContentPrimitive
      side="top"
      sideOffset={6}
      align="center"
      className={cn(
        "z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 overflow-visible rounded-md bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pe-1.5",
        "transition-[scale,opacity] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-instant:transition-none motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <TooltipArrow className="size-2 rotate-45 rounded-[2px] bg-foreground" />
        </>
      )}
    </TooltipContentPrimitive>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent }
