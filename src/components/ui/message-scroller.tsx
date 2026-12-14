"use client"

import * as React from "react"
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollToEnd,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"
import { ArrowDownIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function MessageScroller({ className, ...props }: StyledProps<typeof ScrollArea>) {
  return (
    <ScrollArea
      stickToEnd
      className={cn("relative flex size-full min-h-0 flex-col overflow-hidden", className)}
      {...props}
    />
  )
}

function MessageScrollerViewport({
  className,
  ...props
}: StyledProps<typeof ScrollAreaViewport>) {
  return (
    <ScrollAreaViewport
      role="log"
      aria-label="Messages"
      className={cn(
        "size-full min-h-0 min-w-0 overflow-y-auto overscroll-contain scrollbar-thin scrollbar-gutter-stable",
        className
      )}
      {...props}
    />
  )
}

function MessageScrollerContent({
  className,
  ...props
}: StyledProps<typeof ScrollAreaContent>) {
  return (
    <ScrollAreaContent
      className={cn("flex min-h-full flex-col gap-6", className)}
      {...props}
    />
  )
}

function MessageScrollerItem({
  messageId,
  className,
  ...props
}: React.ComponentProps<"div"> & { messageId?: string }) {
  return (
    <div
      data-slot="message-scroller-item"
      data-message-id={messageId}
      className={cn("min-w-0 shrink-0", className)}
      {...props}
    />
  )
}

function MessageScrollerButton({
  className,
  children,
  ...props
}: StyledProps<typeof ScrollAreaScrollToEnd>) {
  return (
    <ScrollAreaScrollToEnd
      className={cn(
        buttonVariants({ variant: "outline", size: "icon-sm" }),
        "absolute bottom-4 left-1/2 -translate-x-1/2 shadow-sm transition-opacity not-data-visible:pointer-events-none not-data-visible:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      {children ?? (
        <>
          <ArrowDownIcon aria-hidden="true" />
          <span className="sr-only">Scroll to end</span>
        </>
      )}
    </ScrollAreaScrollToEnd>
  )
}

export { createScrollAreaController } from "@ui-sdk/react/scroll-area"
export {
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
}
