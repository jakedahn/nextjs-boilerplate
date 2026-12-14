"use client"

import * as Primitive from "@ui-sdk/react/progress"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function Progress({
  className,
  children,
  ...props
}: Omit<StyledProps<typeof Primitive.Progress>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <Primitive.Progress
      className={cn("flex flex-wrap gap-3", className)}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Primitive.Progress>
  )
}

function ProgressTrack({
  className,
  ...props
}: StyledProps<typeof Primitive.ProgressTrack>) {
  return (
    <Primitive.ProgressTrack
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted",
        className
      )}
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: StyledProps<typeof Primitive.ProgressIndicator>) {
  return (
    <Primitive.ProgressIndicator
      className={cn(
        "h-full bg-primary transition-[width] data-indeterminate:w-full motion-safe:data-indeterminate:animate-pulse",
        className
      )}
      {...props}
    />
  )
}

function ProgressLabel({
  className,
  ...props
}: StyledProps<typeof Primitive.ProgressLabel>) {
  return (
    <Primitive.ProgressLabel
      className={cn("text-sm font-medium", className)}
      {...props}
    />
  )
}

function ProgressValue({
  className,
  ...props
}: StyledProps<typeof Primitive.ProgressValue>) {
  return (
    <Primitive.ProgressValue
      className={cn(
        "ms-auto text-sm text-muted-foreground tabular-nums",
        className
      )}
      {...props}
    />
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
