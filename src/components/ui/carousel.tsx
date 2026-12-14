"use client"

import * as Primitive from "@ui-sdk/react/carousel"
import type { VariantProps } from "class-variance-authority"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import type { StyledProps } from "@/components/ui/types"
import { cn } from "@/lib/utils"

function Carousel({
  className,
  ...props
}: StyledProps<typeof Primitive.Carousel>) {
  return (
    <Primitive.Carousel
      className={cn("group/carousel relative", className)}
      {...props}
    />
  )
}

function CarouselContent({
  className,
  ...props
}: StyledProps<typeof Primitive.CarouselContent>) {
  return (
    <Primitive.CarouselViewport className="no-scrollbar focus-visible:outline-muted-foreground data-vertical:h-full">
      <Primitive.CarouselContent
        className={cn("data-vertical:h-full", className)}
        {...props}
      />
    </Primitive.CarouselViewport>
  )
}

function CarouselItem({
  className,
  ...props
}: StyledProps<typeof Primitive.CarouselItem>) {
  return (
    <Primitive.CarouselItem
      className={cn("min-h-0 min-w-0 basis-full", className)}
      {...props}
    />
  )
}

type CarouselStepProps = StyledProps<typeof Primitive.CarouselPrevious> &
  VariantProps<typeof buttonVariants>

const stepStyles =
  "absolute touch-manipulation rounded-full data-disabled:cursor-not-allowed data-disabled:opacity-50 group-data-horizontal/carousel:inset-y-0 group-data-horizontal/carousel:my-auto group-data-vertical/carousel:left-1/2 group-data-vertical/carousel:-translate-x-1/2 group-data-vertical/carousel:rotate-90 rtl:group-data-horizontal/carousel:rotate-180"

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon-sm",
  children,
  ...props
}: CarouselStepProps) {
  return (
    <Primitive.CarouselPrevious
      aria-label="Previous slide"
      className={cn(
        buttonVariants({ variant, size }),
        stepStyles,
        "group-data-horizontal/carousel:-start-12 group-data-vertical/carousel:-top-12",
        className
      )}
      {...props}
    >
      {children ?? <ChevronLeftIcon aria-hidden="true" />}
    </Primitive.CarouselPrevious>
  )
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon-sm",
  children,
  ...props
}: CarouselStepProps) {
  return (
    <Primitive.CarouselNext
      aria-label="Next slide"
      className={cn(
        buttonVariants({ variant, size }),
        stepStyles,
        "group-data-horizontal/carousel:-end-12 group-data-vertical/carousel:-bottom-12",
        className
      )}
      {...props}
    >
      {children ?? <ChevronRightIcon aria-hidden="true" />}
    </Primitive.CarouselNext>
  )
}

export { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext }
