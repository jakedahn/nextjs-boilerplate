"use client"

import * as React from "react"
import { CheckboxGroup } from "@ui-sdk/react/checkbox"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

type QuestionProps = React.ComponentProps<"fieldset"> & {
  name: string
  multiple?: boolean
  required?: boolean
  invalid?: boolean
}

type QuestionnaireState = {
  current: number
  total: number
  required: boolean
  active: string
  move: (offset: number) => void
}

const QuestionnaireContext = React.createContext<QuestionnaireState | null>(null)
const QuestionContext = React.createContext<{
  name: string
  titleId: string
  multiple: boolean
  required: boolean
  invalid: boolean
} | null>(null)

function useQuestionnaire() {
  const state = React.useContext(QuestionnaireContext)
  if (!state) throw new Error("Wrap questionnaire controls in Questionnaire.")
  return state
}

function useQuestion() {
  const question = React.useContext(QuestionContext)
  if (!question) throw new Error("Wrap question content in QuestionnaireItem.")
  return question
}

function Questionnaire({
  className,
  children,
  item,
  defaultItem,
  onItemChange,
  onSubmit,
  onReset,
  ...props
}: React.ComponentProps<"form"> & {
  item?: string
  defaultItem?: string
  onItemChange?: (name: string) => void
}) {
  // Server Components can wrap the item type in a lazy reference. Identify steps by name.
  const questions: QuestionProps[] = []
  React.Children.forEach(children, (child) => {
    if (
      React.isValidElement<QuestionProps>(child) &&
      typeof child.props.name === "string" &&
      !child.props.disabled
    ) {
      questions.push(child.props)
    }
  })
  const [selected, setSelected] = React.useState(defaultItem)
  const index = Math.max(
    0,
    questions.findIndex(({ name }) => name === (item ?? selected))
  )
  const active = questions[index]?.name
  const change = (name: string | undefined) => {
    if (!name) return
    if (item === undefined) setSelected(name)
    onItemChange?.(name)
  }
  const move = (offset: number) => change(questions[index + offset]?.name)

  return (
    <QuestionnaireContext.Provider
      value={{
        active,
        current: questions.length ? index + 1 : 0,
        total: questions.length,
        required: !!questions[index]?.required,
        move,
      }}
    >
      <form
        data-slot="questionnaire"
        className={cn("flex w-full min-w-0 flex-col gap-4", className)}
        onReset={(event) => {
          onReset?.(event)
          if (!event.defaultPrevented) change(defaultItem ?? questions[0]?.name)
        }}
        onSubmit={(event) => {
          if (index < questions.length - 1) {
            event.preventDefault()
            move(1)
          } else {
            onSubmit?.(event)
          }
        }}
        {...props}
      >
        {children}
      </form>
    </QuestionnaireContext.Provider>
  )
}

function QuestionnaireProgress({ className, children, ...props }: React.ComponentProps<"div">) {
  const { current, total } = useQuestionnaire()
  return (
    <div
      data-slot="questionnaire-progress"
      aria-live="polite"
      className={cn("text-xs font-medium text-muted-foreground tabular-nums", className)}
      {...props}
    >
      {children ?? `Question ${current} of ${total}`}
    </div>
  )
}

function QuestionnaireItem({
  name,
  multiple = false,
  required = false,
  invalid = false,
  className,
  ref,
  ...props
}: QuestionProps) {
  const { active } = useQuestionnaire()
  const visible = active === name
  const titleId = React.useId()
  const fieldset = React.useRef<HTMLFieldSetElement>(null)
  React.useImperativeHandle(ref, () => fieldset.current!, [])
  const wasVisible = React.useRef(visible)
  React.useEffect(() => {
    if (visible && !wasVisible.current) fieldset.current?.focus()
    wasVisible.current = visible
  }, [visible])

  return (
    <QuestionContext.Provider value={{ name, titleId, multiple, required: visible && required, invalid }}>
      <fieldset
        ref={fieldset}
        hidden={!visible}
        tabIndex={-1}
        data-slot="questionnaire-item"
        className={cn("flex min-w-0 flex-col gap-4 border-0 p-0 outline-none", className)}
        {...props}
      />
    </QuestionContext.Provider>
  )
}

function QuestionnaireTitle({ className, ...props }: React.ComponentProps<"legend">) {
  const { titleId } = useQuestion()
  return (
    <legend
      data-slot="questionnaire-title"
      id={titleId}
      className={cn("mb-4 font-heading text-base leading-snug font-medium text-pretty", className)}
      {...props}
    />
  )
}

function QuestionnaireDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="questionnaire-description"
      className={cn("text-sm text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

function QuestionnaireChoices({
  className,
  children,
}: Pick<React.ComponentProps<"div">, "className" | "children">) {
  const { name, titleId, multiple, required, invalid } = useQuestion()
  const Group = multiple ? CheckboxGroup : RadioGroup
  return (
    <Group
      name={name}
      aria-labelledby={titleId}
      aria-invalid={invalid || undefined}
      required={required}
      className={cn("grid min-w-0 gap-2", className)}
    >
      {children}
    </Group>
  )
}

function QuestionnaireChoice({
  children,
  className,
  value,
  disabled,
  ...props
}: React.ComponentProps<"label"> & { value: string; disabled?: boolean }) {
  const { multiple } = useQuestion()
  const Control = multiple ? Checkbox : RadioGroupItem
  return (
    <label
      data-slot="questionnaire-choice"
      className={cn(
        "flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border border-input px-3 py-2.5 text-sm transition-colors select-none hover:bg-muted/50 has-data-checked:border-primary/40 has-data-checked:bg-muted has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <Control className="mt-0.5" value={value} disabled={disabled} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-snug">{children}</span>
    </label>
  )
}

function QuestionnaireChoiceDescription({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("text-muted-foreground", className)} {...props} />
}

function QuestionnaireInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  const { name, titleId, required, invalid } = useQuestion()
  return (
    <Input
      name={name}
      aria-labelledby={titleId}
      required={required}
      aria-invalid={invalid || undefined}
      className={cn("min-h-11 sm:min-h-0", className)}
      {...props}
    />
  )
}

function QuestionnaireError({ className, ...props }: React.ComponentProps<"p">) {
  const { invalid } = useQuestion()
  if (!invalid) return null
  return <p role="alert" className={cn("text-sm text-destructive", className)} {...props} />
}

function QuestionnaireActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="questionnaire-actions"
      className={cn("grid grid-cols-[1fr_auto_auto] items-center gap-2", className)}
      {...props}
    />
  )
}

type ActionProps = React.ComponentProps<typeof Button>

function QuestionnairePrevious({ className, children = "Previous", onClick, ...props }: ActionProps) {
  const { current, move } = useQuestionnaire()
  return (
    <Button
      type="button"
      variant="outline"
      className={cn("col-start-1 justify-self-start", className)}
      disabled={current === 1}
      onClick={(event, details) => {
        onClick?.(event, details)
        if (!event.defaultPrevented) move(-1)
      }}
      {...props}
    >
      {children}
    </Button>
  )
}

function QuestionnaireSkip({ className, children = "Skip", onClick, ...props }: ActionProps) {
  const { current, total, required, move } = useQuestionnaire()
  if (required || current === total) return null
  return (
    <Button
      type="button"
      variant="outline"
      className={cn("col-start-2", className)}
      onClick={(event, details) => {
        onClick?.(event, details)
        if (!event.defaultPrevented) move(1)
      }}
      {...props}
    >
      {children}
    </Button>
  )
}

function QuestionnaireNext({ className, children = "Next", ...props }: ActionProps) {
  const { current, total } = useQuestionnaire()
  if (current === total) return null
  return (
    <Button type="submit" className={cn("col-start-3", className)} {...props}>
      {children}
    </Button>
  )
}

function QuestionnaireSubmit({ className, children = "Submit", ...props }: ActionProps) {
  const { current, total } = useQuestionnaire()
  if (!total || current !== total) return null
  return (
    <Button type="submit" className={cn("col-start-3", className)} {...props}>
      {children}
    </Button>
  )
}

export {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
}
