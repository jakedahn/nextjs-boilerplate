"use client"

import {
  Dialog as Sheet,
  DialogClose as SheetClose,
  DialogContent as SheetContentPrimitive,
  DialogDescription as SheetDescriptionPrimitive,
  DialogTitle as SheetTitlePrimitive,
  DialogTrigger as SheetTrigger,
} from "@ui-sdk/react/dialog"
import { XIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { DialogOverlay } from "@/components/ui/dialog"
import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

const sheetSides = {
  top: "inset-x-0 top-0 h-auto w-full border-b data-starting-style:-translate-y-10 data-ending-style:-translate-y-10",
  right: "inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm data-starting-style:translate-x-10 data-ending-style:translate-x-10",
  bottom: "inset-x-0 bottom-0 h-auto w-full border-t data-starting-style:translate-y-10 data-ending-style:translate-y-10",
  left: "inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm data-starting-style:-translate-x-10 data-ending-style:-translate-x-10",
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: StyledProps<typeof SheetContentPrimitive> & {
  side?: keyof typeof sheetSides
  showCloseButton?: boolean
}) {
  return (
    <>
      <DialogOverlay />
      <SheetContentPrimitive
        data-side={side}
        className={cn(
          "fixed inset-auto z-50 m-0 flex max-h-dvh flex-col gap-4 overflow-y-auto overscroll-contain bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg outline-none transition-[translate,opacity] duration-200 ease-in-out data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none",
          sheetSides[side],
          className
        )}
        {...props}
      >
        {(state) => (
          <>
            {typeof children === "function" ? children(state) : children}
            {showCloseButton && (
              <SheetClose
                aria-label="Close"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "absolute top-3 end-3"
                )}
              >
                <XIcon aria-hidden="true" />
              </SheetClose>
            )}
          </>
        )}
      </SheetContentPrimitive>
    </>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: StyledProps<typeof SheetTitlePrimitive>) {
  return (
    <SheetTitlePrimitive
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: StyledProps<typeof SheetDescriptionPrimitive>) {
  return (
    <SheetDescriptionPrimitive
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
