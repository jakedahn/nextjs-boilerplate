"use client"

import * as React from "react"
import {
  Drawer as DrawerPrimitive,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent as DrawerContentPrimitive,
  DrawerDescription as DrawerDescriptionPrimitive,
  DrawerHandle,
  DrawerTitle as DrawerTitlePrimitive,
  DrawerTrigger,
  type DrawerProps,
} from "@ui-sdk/react/drawer"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

const DrawerContext = React.createContext({
  hasSnapPoints: false,
  resizable: false,
  showSwipeHandle: false,
})

const sides = { up: "top", down: "bottom", left: "left", right: "right" } as const

function Drawer({
  swipeDirection = "down",
  showSwipeHandle = false,
  snapPoints,
  ...props
}: DrawerProps & {
  swipeDirection?: keyof typeof sides
  showSwipeHandle?: boolean
}) {
  const count = snapPoints?.length ?? 0
  return (
    <DrawerContext.Provider
      value={{ hasSnapPoints: count > 0, resizable: count > 1, showSwipeHandle }}
    >
      <DrawerPrimitive side={sides[swipeDirection]} snapPoints={snapPoints} {...props} />
    </DrawerContext.Provider>
  )
}

function DrawerOverlay({
  className,
  ...props
}: StyledProps<typeof DrawerBackdrop>) {
  return (
    <DrawerBackdrop
      className={cn(
        "fixed inset-0 z-50 m-0 h-auto w-auto bg-black/10 supports-backdrop-filter:backdrop-blur-xs data-hidden:hidden",
        className
      )}
      {...props}
    />
  )
}

function DrawerSwipeHandle({
  className,
  ...props
}: StyledProps<typeof DrawerHandle>) {
  const { resizable } = React.useContext(DrawerContext)
  const handle = cn(
    "flex h-6 shrink-0 cursor-grab items-center justify-center after:h-1 after:w-24 after:rounded-full after:bg-muted-foreground/50 active:cursor-grabbing",
    "group-data-[side=top]/drawer:order-last group-data-[side=left]/drawer:order-last group-data-[side=left]/drawer:h-auto group-data-[side=left]/drawer:w-6 group-data-[side=left]/drawer:after:h-24 group-data-[side=left]/drawer:after:w-1 group-data-[side=right]/drawer:h-auto group-data-[side=right]/drawer:w-6 group-data-[side=right]/drawer:after:h-24 group-data-[side=right]/drawer:after:w-1",
    className
  )

  return resizable ? (
    <DrawerHandle aria-label="Resize drawer" className={handle} {...props} />
  ) : (
    <div aria-hidden="true" className={handle} />
  )
}

function DrawerContent({
  className,
  children,
  ...props
}: StyledProps<typeof DrawerContentPrimitive>) {
  const { hasSnapPoints, showSwipeHandle } = React.useContext(DrawerContext)
  return (
    <>
      <DrawerOverlay />
      <DrawerContentPrimitive
        className={cn(
          "group/drawer relative flex min-h-0 w-full flex-col bg-popover text-sm text-popover-foreground outline-none after:pointer-events-none after:absolute after:bg-inherit",
          "data-[side=bottom]:max-h-[calc(100dvh-6rem)] data-[side=bottom]:rounded-t-xl data-[side=bottom]:border-t data-[side=bottom]:after:inset-x-0 data-[side=bottom]:after:top-full data-[side=bottom]:after:h-12",
          "data-[side=top]:max-h-[calc(100dvh-6rem)] data-[side=top]:rounded-b-xl data-[side=top]:border-b data-[side=top]:after:inset-x-0 data-[side=top]:after:bottom-full data-[side=top]:after:h-12",
          "data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:max-w-sm data-[side=left]:flex-row data-[side=left]:rounded-r-xl data-[side=left]:border-r data-[side=left]:after:inset-y-0 data-[side=left]:after:right-full data-[side=left]:after:w-12",
          "data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:max-w-sm data-[side=right]:flex-row data-[side=right]:rounded-l-xl data-[side=right]:border-l data-[side=right]:after:inset-y-0 data-[side=right]:after:left-full data-[side=right]:after:w-12",
          hasSnapPoints && "h-dvh",
          className
        )}
        {...props}
      >
        {(state) => (
          <>
            {showSwipeHandle && <DrawerSwipeHandle />}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain">
              {typeof children === "function" ? children(state) : children}
            </div>
          </>
        )}
      </DrawerContentPrimitive>
    </>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex shrink-0 flex-col gap-0.5 p-4 pb-0 text-center md:text-start",
        className
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex shrink-0 flex-col gap-2 p-4 pt-0", className)}
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  ...props
}: StyledProps<typeof DrawerTitlePrimitive>) {
  return (
    <DrawerTitlePrimitive
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: StyledProps<typeof DrawerDescriptionPrimitive>) {
  return (
    <DrawerDescriptionPrimitive
      className={cn("text-sm text-balance text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerOverlay,
  DrawerSwipeHandle,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}
