"use client"

import {
  Calendar as CalendarPrimitive,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "@ui-sdk/react/calendar"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { buttonVariants, type Button } from "@/components/ui/button"
import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

type CalendarProps = Omit<StyledProps<typeof CalendarPrimitive>, "children"> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}

function Calendar({
  className,
  months = 1,
  buttonVariant = "ghost",
  ...props
}: CalendarProps) {
  const navigation = buttonVariants({ variant: buttonVariant, size: "icon-sm" })

  return (
    <CalendarPrimitive
      months={months}
      showOutsideDays
      weekdayFormat="two-letter"
      className={cn("w-fit bg-background p-3 text-sm", className)}
      {...props}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <CalendarPrevious className={navigation}>
          <ChevronLeftIcon aria-hidden="true" className="rtl:rotate-180" />
        </CalendarPrevious>
        <CalendarHeading className="font-medium" />
        <CalendarNext className={navigation}>
          <ChevronRightIcon aria-hidden="true" className="rtl:rotate-180" />
        </CalendarNext>
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        {Array.from({ length: months }, (_, offset) => (
          <CalendarGrid
            key={offset}
            offset={offset}
            className="border-separate border-spacing-y-0.5 text-center tabular-nums"
          >
            <CalendarWeekdays>
              {(index) => (
                <CalendarWeekday
                  index={index}
                  className="size-8 text-xs font-normal text-muted-foreground"
                />
              )}
            </CalendarWeekdays>
            <CalendarWeeks>
              {({ date }) => (
                <CalendarDay
                  value={date}
                  className={cn(
                    "size-8 rounded-md outline-none select-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-foreground",
                    "data-today:font-semibold data-today:underline data-today:underline-offset-4 data-outside:text-muted-foreground",
                    "data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:bg-primary",
                    "data-range-middle:rounded-none data-range-middle:bg-accent data-range-middle:text-accent-foreground data-preview:bg-accent",
                    "data-disabled:cursor-not-allowed data-disabled:opacity-40 data-unavailable:line-through"
                  )}
                />
              )}
            </CalendarWeeks>
          </CalendarGrid>
        ))}
      </div>
    </CalendarPrimitive>
  )
}

export { Calendar, type CalendarProps }
