"use client"

import {
  Resizable,
  ResizableHandle as Handle,
  ResizablePanel,
} from "@ui-sdk/react/resizable"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function ResizablePanelGroup({
  className,
  ...props
}: StyledProps<typeof Resizable>) {
  return <Resizable className={cn("size-full", className)} {...props} />
}

function ResizableHandle({
  withHandle,
  className,
  children = withHandle && (
    <div className="z-10 h-6 w-1 shrink-0 rounded-lg bg-muted-foreground" />
  ),
  ...props
}: StyledProps<typeof Handle> & { withHandle?: boolean }) {
  return (
    <Handle
      className={cn(
        "relative flex w-px items-center justify-center bg-border outline-none data-hovering:bg-muted-foreground data-dragging:bg-foreground focus-visible:ring-2 focus-visible:ring-muted-foreground aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full [&[aria-orientation=horizontal]>div]:rotate-90",
        className
      )}
      {...props}
    >
      {children}
    </Handle>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
