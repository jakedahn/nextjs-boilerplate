"use client"

import * as Primitive from "@ui-sdk/react/combobox"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

const Combobox = Primitive.Combobox
const ComboboxValue = Primitive.ComboboxValue
const ComboboxGroup = Primitive.ComboboxGroup

const iconButton = buttonVariants({ variant: "ghost", size: "icon-xs" })

function ComboboxLabel({
  className,
  ...props
}: StyledProps<typeof Primitive.ComboboxLabel>) {
  return (
    <Primitive.ComboboxLabel
      className={cn("text-sm font-medium select-none data-disabled:opacity-50", className)}
      {...props}
    />
  )
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: StyledProps<typeof Primitive.ComboboxTrigger>) {
  return (
    <Primitive.ComboboxTrigger
      aria-label={children == null ? "Show options" : undefined}
      className={cn(iconButton, className)}
      {...props}
    >
      {children ?? <ChevronDownIcon aria-hidden="true" className="size-4 text-muted-foreground" />}
    </Primitive.ComboboxTrigger>
  )
}

function ComboboxClear({
  className,
  children,
  ...props
}: StyledProps<typeof Primitive.ComboboxClear>) {
  return (
    <Primitive.ComboboxClear
      aria-label={children == null ? "Clear selection" : undefined}
      className={cn(iconButton, className)}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </Primitive.ComboboxClear>
  )
}

const inputStyles =
  "flex min-h-8 items-center rounded-lg border border-muted-foreground/85 bg-transparent text-sm transition-colors has-[:focus-visible]:border-muted-foreground has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-muted-foreground has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 has-disabled:opacity-50 dark:bg-input/30 dark:has-aria-invalid:ring-destructive/40"

function ComboboxInput({
  className,
  children,
  showTrigger = true,
  showClear = false,
  ...props
}: StyledProps<typeof Primitive.ComboboxInput> & {
  children?: React.ReactNode
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <div className={cn(inputStyles, "group/combobox relative", className)}>
      <Primitive.ComboboxInput
        className={cn(
          "min-w-0 flex-1 bg-transparent px-2.5 py-1 text-base outline-none placeholder:text-muted-foreground md:text-sm",
          (showTrigger || showClear) && "pe-8"
        )}
        {...props}
      />
      {showTrigger && (
        <ComboboxTrigger
          disabled={props.disabled}
          className="absolute end-1 group-has-data-[slot=combobox-clear]/combobox:hidden"
        />
      )}
      {showClear && <ComboboxClear disabled={props.disabled} className="absolute end-1" />}
      {children}
    </div>
  )
}

function ComboboxContent({
  className,
  sideOffset = 6,
  align = "start",
  ...props
}: StyledProps<typeof Primitive.ComboboxContent>) {
  return (
    <Primitive.ComboboxContent
      sideOffset={sideOffset}
      align={align}
      className={cn(
        "max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-36 origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none transition-[scale,opacity] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

function ComboboxList({
  className,
  ...props
}: StyledProps<typeof Primitive.ComboboxList>) {
  return (
    <Primitive.ComboboxList
      className={cn(
        "max-h-[min(18rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none empty:p-0",
        props.children == null && "**:data-[slot=combobox-item]:rounded-md **:data-[slot=combobox-item]:px-1.5 **:data-[slot=combobox-item]:py-1 **:data-[slot=combobox-item]:text-sm **:data-highlighted:bg-accent **:data-selected:font-semibold **:data-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

function ComboboxItem<T>({
  className,
  children,
  ...props
}: Omit<StyledProps<typeof Primitive.ComboboxItem<T>>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <Primitive.ComboboxItem
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-md py-1 ps-1.5 pe-8 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children ?? <Primitive.ComboboxItemText />}
      <Primitive.ComboboxItemIndicator className="absolute end-2">
        <CheckIcon aria-hidden="true" />
      </Primitive.ComboboxItemIndicator>
    </Primitive.ComboboxItem>
  )
}

function ComboboxGroupLabel({
  className,
  ...props
}: StyledProps<typeof Primitive.ComboboxGroupLabel>) {
  return (
    <Primitive.ComboboxGroupLabel
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxEmpty({
  className,
  ...props
}: StyledProps<typeof Primitive.ComboboxEmpty>) {
  return (
    <Primitive.ComboboxEmpty
      className={cn("py-2 text-center text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: StyledProps<typeof Primitive.ComboboxSeparator>) {
  return (
    <Primitive.ComboboxSeparator
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: StyledProps<typeof Primitive.ComboboxChips>) {
  return (
    <Primitive.ComboboxChips
      className={cn(
        inputStyles,
        "flex-wrap gap-1 px-2.5 py-1 has-data-[slot=combobox-chip]:px-1",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip<T>({
  className,
  children,
  showRemove = true,
  ...props
}: StyledProps<typeof Primitive.ComboboxChip<T>> & {
  showRemove?: boolean
}) {
  return (
    <Primitive.ComboboxChip
      className={cn(
        "flex h-5 w-fit items-center justify-center gap-1 rounded-sm bg-muted px-1.5 text-xs font-medium whitespace-nowrap text-foreground has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pe-0",
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children ?? state.label}
          {showRemove && (
            <Primitive.ComboboxChipRemove
              aria-label={`Remove ${state.label}`}
              className={cn(iconButton, "-ms-1 text-muted-foreground hover:text-foreground")}
            >
              <XIcon aria-hidden="true" />
            </Primitive.ComboboxChipRemove>
          )}
        </>
      )}
    </Primitive.ComboboxChip>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: StyledProps<typeof Primitive.ComboboxInput>) {
  return (
    <Primitive.ComboboxInput
      className={cn("min-w-16 flex-1 outline-none", className)}
      {...props}
    />
  )
}

export {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
}
