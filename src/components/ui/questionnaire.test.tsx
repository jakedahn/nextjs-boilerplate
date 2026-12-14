import { memo } from "react"
import { renderToString } from "react-dom/server"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { describe, expect, it } from "vitest"

import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire"

describe("Questionnaire", () => {
  it("server-renders and hydrates named steps even when the item type is wrapped", () => {
    const Step = memo(QuestionnaireItem)
    const form = (
      <Questionnaire>
        <QuestionnaireProgress />
        <Step name="ignored" disabled>
          <QuestionnaireTitle>Unavailable</QuestionnaireTitle>
        </Step>
        <Step name="city">
          <QuestionnaireTitle>City</QuestionnaireTitle>
          <QuestionnaireInput />
        </Step>
        <QuestionnaireSubmit />
      </Questionnaire>
    )
    const container = document.createElement("div")
    container.innerHTML = renderToString(form)
    document.body.append(container)
    expect(screen.getByRole("textbox", { name: "City" })).toBeVisible()
    render(form, { container, hydrate: true })
    expect(screen.getByText("Question 1 of 1")).toBeVisible()
    expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled()
  })

  it("renders the question title and its choices", () => {
    render(
      <Questionnaire>
        <QuestionnaireItem name="color">
          <QuestionnaireTitle>Favorite color?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="red">Red</QuestionnaireChoice>
            <QuestionnaireChoice value="blue">Blue</QuestionnaireChoice>
          </QuestionnaireChoices>
        </QuestionnaireItem>
      </Questionnaire>
    )

    expect(screen.getByText("Favorite color?")).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "Red" })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "Blue" })).toBeInTheDocument()
  })

  it("validates each step, keeps previous answers and submits every value", async () => {
    const user = userEvent.setup()
    const agent = createAgent()
    let answers: FormData | undefined
    render(
      <Questionnaire onSubmit={(event) => {
        event.preventDefault()
        answers = new FormData(event.currentTarget)
      }}>
        <QuestionnaireProgress />
        <QuestionnaireItem name="color" required>
          <QuestionnaireTitle>Favorite color?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="red">Red</QuestionnaireChoice>
            <QuestionnaireChoice value="blue">Blue</QuestionnaireChoice>
          </QuestionnaireChoices>
        </QuestionnaireItem>
        <QuestionnaireItem name="days" multiple required>
          <QuestionnaireTitle>Which days?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="sat">Saturday</QuestionnaireChoice>
            <QuestionnaireChoice value="sun">Sunday</QuestionnaireChoice>
          </QuestionnaireChoices>
        </QuestionnaireItem>
        <QuestionnaireItem name="name" required>
          <QuestionnaireTitle>Your name</QuestionnaireTitle>
          <QuestionnaireInput />
        </QuestionnaireItem>
        <QuestionnairePrevious />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </Questionnaire>
    )

    const next = () => user.click(screen.getByRole("button", { name: "Next" }))
    expect(agent.snapshot().map(({ label }) => label)).toContain("Favorite color?")
    await next()
    expect(screen.getByText("Question 1 of 3")).toBeVisible()
    await user.click(screen.getByText("Blue"))
    await next()
    expect(screen.getByText("Which days?").closest("fieldset")).toHaveFocus()
    await user.click(screen.getByText("Saturday"))
    await user.click(screen.getByText("Sunday"))
    await user.click(screen.getByRole("button", { name: "Previous" }))
    expect(screen.getByRole("radio", { name: "Blue" })).toBeChecked()
    await next()
    await next()
    await user.type(screen.getByRole("textbox", { name: "Your name" }), "Sam{Enter}")
    expect(answers?.get("color")).toBe("blue")
    expect(answers?.getAll("days")).toEqual(["sat", "sun"])
    expect(answers?.get("name")).toBe("Sam")
  })
})
