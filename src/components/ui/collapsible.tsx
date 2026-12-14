"use client"

import * as Primitive from "@ui-sdk/react/collapsible"

import type { StyledProps } from "@/components/ui/types"

type CollapsibleProps<T extends React.ElementType> = Omit<
  StyledProps<T>,
  "children"
> & { children?: React.ReactNode }

function Collapsible(props: StyledProps<typeof Primitive.Collapsible>) {
  return <Primitive.Collapsible {...props} />
}

function CollapsibleTrigger(
  props: CollapsibleProps<typeof Primitive.CollapsibleTrigger>
) {
  return <Primitive.CollapsibleTrigger {...props} />
}

function CollapsibleContent(
  props: CollapsibleProps<typeof Primitive.CollapsiblePanel>
) {
  return <Primitive.CollapsiblePanel {...props} />
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
