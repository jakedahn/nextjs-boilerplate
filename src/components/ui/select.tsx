"use client"

import * as Primitive from "@ui-sdk/react/select"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

const Select = Primitive.Select

function SelectLabel({ className, ...props }: StyledProps<typeof Primitive.SelectLabel>) {
  return (
    <Primitive.SelectLabel
      className={cn("text-sm font-medium select-none data-disabled:opacity-50", className)}
      {...props}
    />
  )
}

function SelectGroup({ className, ...props }: StyledProps<typeof Primitive.SelectGroup>) {
  return <Primitive.SelectGroup className={cn("scroll-my-1", className)} {...props} />
}

function SelectGroupLabel({
  className,
  ...props
}: StyledProps<typeof Primitive.SelectGroupLabel>) {
  return (
    <Primitive.SelectGroupLabel
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: StyledProps<typeof Primitive.SelectValue>) {
  return (
    <Primitive.SelectValue
      className={cn("flex flex-1 items-center gap-1.5 truncate text-start", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: Omit<StyledProps<typeof Primitive.SelectTrigger>, "children"> & {
  size?: "sm" | "default"
  children?: React.ReactNode
}) {
  return (
    <Primitive.SelectTrigger
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 rounded-lg border border-muted-foreground/85 bg-transparent py-2 ps-2.5 pe-2 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-muted-foreground focus-visible:ring-3 focus-visible:ring-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon aria-hidden="true" className="text-muted-foreground" />
    </Primitive.SelectTrigger>
  )
}

function SelectContent({
  className,
  children,
  sideOffset = 4,
  align = "center",
  alignItemWithTrigger = true,
  ...props
}: StyledProps<typeof Primitive.SelectContent>) {
  return (
    <Primitive.SelectContent
      sideOffset={sideOffset}
      align={align}
      alignItemWithTrigger={alignItemWithTrigger}
      className={cn(
        "w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none transition-[scale,opacity] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      <SelectScrollUpButton />
      <Primitive.SelectList
        className={cn(
          "max-h-(--available-height) overflow-y-auto overscroll-contain p-1 outline-none",
          children == null && "**:data-[slot=select-item]:rounded-md **:data-[slot=select-item]:px-1.5 **:data-[slot=select-item]:py-1 **:data-[slot=select-item]:text-sm **:data-highlighted:bg-accent **:data-selected:font-semibold **:data-disabled:opacity-50"
        )}
      >
        {children}
      </Primitive.SelectList>
      <SelectScrollDownButton />
    </Primitive.SelectContent>
  )
}

function SelectItem<T>({
  className,
  children,
  ...props
}: Omit<StyledProps<typeof Primitive.SelectItem<T>>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <Primitive.SelectItem
      className={cn(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 ps-1.5 pe-8 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span className="flex flex-1 items-center gap-2 whitespace-nowrap">
        {children ?? <Primitive.SelectItemText />}
      </span>
      <Primitive.SelectItemIndicator className="absolute end-2">
        <CheckIcon aria-hidden="true" />
      </Primitive.SelectItemIndicator>
    </Primitive.SelectItem>
  )
}

function SelectSeparator({
  className,
  ...props
}: StyledProps<typeof Primitive.SelectSeparator>) {
  return (
    <Primitive.SelectSeparator
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

const scrollButtonStyles =
  "absolute inset-x-0 z-10 flex cursor-default items-center justify-center bg-popover py-1"

function SelectScrollUpButton({
  className,
  ...props
}: StyledProps<typeof Primitive.SelectScrollUpArrow>) {
  return (
    <Primitive.SelectScrollUpArrow className={cn(scrollButtonStyles, "top-0", className)} {...props}>
      <ChevronUpIcon aria-hidden="true" className="size-4" />
    </Primitive.SelectScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: StyledProps<typeof Primitive.SelectScrollDownArrow>) {
  return (
    <Primitive.SelectScrollDownArrow className={cn(scrollButtonStyles, "bottom-0", className)} {...props}>
      <ChevronDownIcon aria-hidden="true" className="size-4" />
    </Primitive.SelectScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
