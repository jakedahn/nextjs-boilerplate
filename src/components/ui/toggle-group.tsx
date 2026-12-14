"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "@ui-sdk/react/toggle"
import type { VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import type { StyledProps } from "@/components/ui/types"
import { Toggle, type toggleVariants } from "@/components/ui/toggle"

type ToggleGroupStyle = VariantProps<typeof toggleVariants> & { spacing?: number }

const ToggleGroupContext = React.createContext<ToggleGroupStyle>({})

function ToggleGroup<T extends string>({
  className,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  style,
  children,
  ...props
}: Omit<StyledProps<typeof ToggleGroupPrimitive<T>>, "children" | "style"> &
  ToggleGroupStyle & {
    children?: React.ReactNode
    style?: React.CSSProperties
  }) {
  return (
    <ToggleGroupPrimitive
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      orientation={orientation}
      style={{ "--gap": spacing, ...style } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-lg data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-vertical:flex-col data-vertical:items-stretch",
        className
      )}
      {...props}
    >
      <ToggleGroupContext value={{ variant, size, spacing }}>
        {children}
      </ToggleGroupContext>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof Toggle> & { value: string }) {
  const context = React.useContext(ToggleGroupContext)

  return (
    <Toggle
      variant={context.variant ?? variant}
      size={context.size ?? size}
      data-variant={context.variant ?? variant}
      data-spacing={context.spacing}
      className={cn(
        "shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-s-lg group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-lg group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-e-lg group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-lg group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-s-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-s group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        className
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
