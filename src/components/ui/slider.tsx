"use client"

import {
  Slider as SliderPrimitive,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function Slider<Value extends number | number[] = number>({
  className,
  thumbLabels,
  ...props
}: Omit<StyledProps<typeof SliderPrimitive<Value>>, "children"> & {
  thumbLabels?: readonly string[]
}) {
  return (
    <SliderPrimitive
      thumbAlignment="edge"
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      {...props}
    >
      <SliderControl className="flex touch-none items-center select-none data-disabled:opacity-50 data-horizontal:h-6 data-horizontal:w-full data-vertical:h-full data-vertical:min-h-40 data-vertical:w-6 data-vertical:flex-col">
        <SliderTrack className="relative grow rounded-full bg-muted-foreground/70 data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1">
          {({ value }) => {
            const count = Array.isArray(value) ? value.length : 1
            const labels = Array.from({ length: count }, (_, index) => {
              if (thumbLabels?.[index]) return thumbLabels[index]
              if (count === 1) return props["aria-label"]
              if (count === 2) return index === 0 ? "Minimum" : "Maximum"
              return `Value ${index + 1}`
            })
            return (
              <>
                <SliderIndicator className="rounded-full bg-primary data-horizontal:h-full data-vertical:w-full" />
                {labels.map((label, index) => (
                  <SliderThumb
                    key={label ?? "value"}
                    index={index}
                    aria-label={label}
                    aria-labelledby={count === 1 ? props["aria-labelledby"] : undefined}
                    className="block size-3 rounded-full border border-primary bg-background ring-muted-foreground transition-shadow after:absolute after:-inset-2 hover:ring-3 has-[:focus-visible]:ring-3 data-dragging:ring-3"
                  />
                ))}
              </>
            )
          }}
        </SliderTrack>
      </SliderControl>
    </SliderPrimitive>
  )
}

export { Slider }
