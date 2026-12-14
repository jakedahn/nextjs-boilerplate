"use client"

import * as Primitive from "@ui-sdk/react/navigation-menu"
import { cva } from "class-variance-authority"
import { ChevronDownIcon } from "lucide-react"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function NavigationMenu<T extends string = string>({
  align = "start",
  className,
  children,
  ...props
}: Omit<StyledProps<typeof Primitive.NavigationMenu<T>>, "children"> & {
  children?: React.ReactNode
  align?: Primitive.NavigationMenuViewportProps["align"]
}) {
  return (
    <Primitive.NavigationMenu<T>
      className={cn(
        "relative flex max-w-max flex-1 items-center justify-center",
        className
      )}
      {...props}
    >
      {children}
      <NavigationMenuPositioner align={align} />
    </Primitive.NavigationMenu>
  )
}

function NavigationMenuList({
  className,
  ...props
}: StyledProps<typeof Primitive.NavigationMenuList>) {
  return (
    <Primitive.NavigationMenuList
      className={cn(
        "flex flex-1 list-none items-center justify-center data-vertical:flex-col",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuItem({
  className,
  ...props
}: StyledProps<typeof Primitive.NavigationMenuItem>) {
  return (
    <Primitive.NavigationMenuItem className={cn("relative", className)} {...props} />
  )
}

const navigationMenuTriggerStyle = cva(
  "group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors outline-none hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-muted-foreground disabled:pointer-events-none disabled:opacity-50 data-open:bg-muted/50 data-open:hover:bg-muted data-open:focus:bg-muted"
)

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: Omit<StyledProps<typeof Primitive.NavigationMenuTrigger>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <Primitive.NavigationMenuTrigger
      className={cn(navigationMenuTriggerStyle(), className)}
      {...props}
    >
      {children}
      <ChevronDownIcon
        aria-hidden="true"
        className="relative top-px ms-1 size-3 transition-transform duration-300 group-data-open/navigation-menu-trigger:rotate-180 motion-reduce:transition-none"
      />
    </Primitive.NavigationMenuTrigger>
  )
}

function NavigationMenuContent({
  className,
  ...props
}: StyledProps<typeof Primitive.NavigationMenuContent>) {
  return (
    <Primitive.NavigationMenuContent
      className={cn(
        "absolute start-0 top-0 max-h-(--panel-height) w-max max-w-(--panel-width) overflow-y-auto p-1 transition-[opacity,translate] duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
        "data-starting-style:data-[motion=from-end]:translate-x-12 data-ending-style:data-[motion=to-end]:translate-x-12 data-starting-style:data-[motion=from-start]:-translate-x-12 data-ending-style:data-[motion=to-start]:-translate-x-12",
        "rtl:data-starting-style:data-[motion=from-end]:-translate-x-12 rtl:data-ending-style:data-[motion=to-end]:-translate-x-12 rtl:data-starting-style:data-[motion=from-start]:translate-x-12 rtl:data-ending-style:data-[motion=to-start]:translate-x-12",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuPositioner({
  className,
  sideOffset = 8,
  ...props
}: StyledProps<typeof Primitive.NavigationMenuViewport>) {
  return (
    <Primitive.NavigationMenuViewport
      sideOffset={sideOffset}
      className={cn(
        "z-50 h-(--viewport-height) w-(--viewport-width) origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow ring-1 ring-foreground/10 outline-none [--panel-height:var(--available-height)] [--panel-width:var(--available-width)]",
        "transition-[opacity,width,height,scale,left,top] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuLink({
  className,
  ...props
}: StyledProps<typeof Primitive.NavigationMenuLink>) {
  return (
    <Primitive.NavigationMenuLink
      className={cn(
        "flex items-center gap-2 rounded-lg p-2 text-sm transition-colors outline-none hover:bg-muted focus:bg-muted focus-visible:ring-2 focus-visible:ring-muted-foreground focus-visible:ring-inset in-data-[slot=navigation-menu-content]:rounded-md aria-[current=page]:bg-muted/50 aria-[current=page]:hover:bg-muted aria-[current=page]:focus:bg-muted [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuIndicator({
  className,
  ...props
}: Omit<StyledProps<typeof Primitive.NavigationMenuIndicator>, "children">) {
  return (
    <Primitive.NavigationMenuIndicator
      className={cn(
        "absolute top-full left-(--active-item-left) z-1 flex h-1.5 w-(--active-item-width) items-end justify-center overflow-hidden opacity-0 data-visible:opacity-100",
        className
      )}
      {...props}
    >
      <div className="relative top-[60%] size-2 rotate-45 rounded-tl-sm bg-border shadow-md" />
    </Primitive.NavigationMenuIndicator>
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuPositioner,
}
