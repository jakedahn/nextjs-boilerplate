"use client"

import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@ui-sdk/react/otp-input"
import { MinusIcon } from "lucide-react"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function InputOTP({
  className,
  ...props
}: StyledProps<typeof OTPInput>) {
  return (
    <OTPInput
      className={cn(
        "group/otp flex items-center data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: StyledProps<typeof OTPInputGroup>) {
  return (
    <OTPInputGroup
      className={cn(
        "flex items-center rounded-lg group-has-aria-invalid/otp:ring-3 group-has-aria-invalid/otp:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

function InputOTPSlot({ className, ...props }: StyledProps<typeof OTPInputSlot>) {
  return (
    <OTPInputSlot
      className={cn(
        "relative flex size-8 items-center justify-center border-y border-e border-muted-foreground/85 text-sm transition-shadow first:rounded-s-lg first:border-s last:rounded-e-lg group-has-aria-invalid/otp:border-destructive data-active:z-10 data-active:ring-3 data-active:ring-muted-foreground data-fake-caret:after:absolute data-fake-caret:after:h-4 data-fake-caret:after:w-px data-fake-caret:after:bg-foreground motion-safe:data-fake-caret:after:animate-caret-blink dark:bg-input/30",
        className
      )}
      {...props}
    />
  )
}

function InputOTPSeparator({
  className,
  children = <MinusIcon aria-hidden="true" />,
  ...props
}: StyledProps<typeof OTPInputSeparator>) {
  return (
    <OTPInputSeparator
      className={cn("flex items-center [&_svg]:size-4", className)}
      {...props}
    >
      {children}
    </OTPInputSeparator>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
