"use client"

import { Radio, RadioGroup as RadioGroupPrimitive, RadioIndicator } from "@ui-sdk/react/radio"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function RadioGroup<T extends string>({
  className,
  ...props
}: StyledProps<typeof RadioGroupPrimitive<T>>) {
  return (
    <RadioGroupPrimitive
      className={cn("grid w-full gap-2", className)}
      {...props}
    />
  )
}

function RadioGroupItem({
  className,
  ...props
}: Omit<StyledProps<typeof Radio>, "children">) {
  return (
    <Radio
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-muted-foreground/85 outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-muted-foreground/85 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-muted-foreground focus-visible:ring-3 focus-visible:ring-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        className
      )}
      {...props}
    >
      <RadioIndicator className="m-auto size-2 rounded-full bg-primary-foreground" />
    </Radio>
  )
}

export { RadioGroup, RadioGroupItem }
