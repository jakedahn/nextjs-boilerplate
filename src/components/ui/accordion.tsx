import * as Primitive from "@ui-sdk/react/accordion"
import { ChevronDownIcon } from "lucide-react"

import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function Accordion<T extends string = string>({
  className,
  ...props
}: StyledProps<typeof Primitive.Accordion<T>>) {
  return (
    <Primitive.Accordion<T>
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: StyledProps<typeof Primitive.AccordionItem>) {
  return (
    <Primitive.AccordionItem
      className={cn("not-last:border-b", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: Omit<StyledProps<typeof Primitive.AccordionTrigger>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <Primitive.AccordionHeader className="flex">
      <Primitive.AccordionTrigger
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-start justify-between rounded-lg border border-transparent py-2.5 text-start text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-muted-foreground focus-visible:after:border-ring aria-disabled:pointer-events-none aria-disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon
          aria-hidden="true"
          className="pointer-events-none ms-auto size-4 shrink-0 text-muted-foreground group-aria-expanded/accordion-trigger:rotate-180"
        />
      </Primitive.AccordionTrigger>
    </Primitive.AccordionHeader>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: Omit<StyledProps<typeof Primitive.AccordionPanel>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <Primitive.AccordionPanel
      className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-150 data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div
        className={cn(
          "pb-2.5 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
          className
        )}
      >
        {children}
      </div>
    </Primitive.AccordionPanel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
