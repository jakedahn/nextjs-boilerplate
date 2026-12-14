"use client"

import {
  createToaster,
  toast,
  Toast as ToastPrimitive,
  ToastAction as ToastActionPrimitive,
  ToastClose as ToastClosePrimitive,
  ToastDescription as ToastDescriptionPrimitive,
  ToastRegion as ToastRegionPrimitive,
  ToastTitle as ToastTitlePrimitive,
  type ToastType,
} from "@ui-sdk/react/toast"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function ToastRegion({
  className,
  ...props
}: StyledProps<typeof ToastRegionPrimitive>) {
  return (
    <ToastRegionPrimitive
      className={cn(
        "group/toasts fixed inset-auto z-50 m-4 h-(--toast-front-height) w-sm max-w-[calc(100vw-2rem)] overflow-visible bg-transparent outline-none data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*0.75rem)]",
        "data-[side=bottom]:bottom-0 data-[side=top]:top-0 data-[align=end]:end-0 data-[align=start]:start-0 data-[align=center]:left-1/2 data-[align=center]:mx-0 data-[align=center]:-translate-x-1/2",
        className
      )}
      {...props}
    />
  )
}

function Toast({ className, ...props }: StyledProps<typeof ToastPrimitive>) {
  return (
    <ToastPrimitive
      className={cn(
        "group/toast absolute inset-x-0 z-[calc(100-var(--toast-index))] h-(--toast-height) overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-ring",
        "group-data-[side=bottom]/toasts:bottom-0 group-data-[side=bottom]/toasts:origin-bottom group-data-[side=bottom]/toasts:[--direction:-1] group-data-[side=top]/toasts:top-0 group-data-[side=top]/toasts:origin-top group-data-[side=top]/toasts:[--direction:1]",
        "[--offset:calc(var(--toast-index)*0.75rem)] data-expanded:[--offset:calc(var(--toast-offset)+var(--toast-index)*0.75rem)] [translate:var(--toast-swipe-x,0px)_calc(var(--direction)*var(--offset)+var(--toast-swipe-y,0px))]",
        "[&:not([data-front],[data-expanded])]:h-(--toast-front-height) [&:not([data-front],[data-expanded])]:scale-[calc(1-var(--toast-index)*0.05)]",
        "transition-[translate,scale,opacity,height] duration-300 data-swiping:transition-none data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="toast-content"
      className={cn(
        "flex items-center gap-3 p-4 transition-opacity group-[:not([data-front],[data-expanded])]/toast:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

function ToastTitle({
  className,
  ...props
}: StyledProps<typeof ToastTitlePrimitive>) {
  return (
    <ToastTitlePrimitive className={cn("text-sm font-medium", className)} {...props} />
  )
}

function ToastDescription({
  className,
  ...props
}: StyledProps<typeof ToastDescriptionPrimitive>) {
  return (
    <ToastDescriptionPrimitive
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function ToastAction({
  className,
  ...props
}: StyledProps<typeof ToastActionPrimitive>) {
  return (
    <ToastActionPrimitive
      className={cn(buttonVariants({ variant: "outline", size: "sm" }), className)}
      {...props}
    />
  )
}

function ToastClose({
  className,
  children,
  ...props
}: StyledProps<typeof ToastClosePrimitive>) {
  return (
    <ToastClosePrimitive
      aria-label={children == null ? "Close toast" : undefined}
      className={cn(
        buttonVariants({ variant: "ghost", size: children == null ? "icon-sm" : "sm" }),
        "text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </ToastClosePrimitive>
  )
}

const icons = {
  default: null,
  success: CircleCheckIcon,
  info: InfoIcon,
  warning: TriangleAlertIcon,
  error: OctagonXIcon,
  loading: Loader2Icon,
}

function ToastIcon({ type }: { type: ToastType }) {
  const Icon = icons[type]
  if (!Icon) return null
  return (
    <Icon
      aria-hidden="true"
      data-slot="toast-icon"
      className={cn(
        "size-4 shrink-0",
        type === "error" && "text-destructive",
        type === "loading" && "motion-safe:animate-spin"
      )}
    />
  )
}

function Toaster({
  children,
  ...props
}: Omit<StyledProps<typeof ToastRegionPrimitive>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <>
      {children}
      <ToastRegion {...props}>
        {(item) => (
          <Toast>
            <ToastContent>
              <ToastIcon type={item.type} />
              <div className="flex min-w-0 flex-1 flex-col gap-1 wrap-anywhere">
                <ToastTitle />
                <ToastDescription />
              </div>
              {item.action && <ToastAction />}
              {item.dismissible !== false && (
                <ToastClose action={item.cancel?.onCancel}>
                  {item.cancel?.label}
                </ToastClose>
              )}
            </ToastContent>
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
  toast,
}
