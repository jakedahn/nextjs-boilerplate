"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { signIn, signUp, type AuthFormState } from "@/app/auth/login/actions"

const initialState: AuthFormState = {}

export const LoginForm = () => {
  const [state, formAction, isPending] = useActionState(
    (prev: AuthFormState, formData: FormData) =>
      formData.get("intent") === "sign-up"
        ? signUp(prev, formData)
        : signIn(prev, formData),
    initialState
  )

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <FieldGroup>
        <Field name="email" invalid={state.errors?.email ? true : undefined}>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" autoComplete="email" required />
          <FieldError>{state.errors?.email?.[0]}</FieldError>
        </Field>
        <Field
          name="password"
          invalid={state.errors?.password ? true : undefined}
        >
          <FieldLabel>Password</FieldLabel>
          <Input type="password" autoComplete="current-password" required />
          <FieldError>{state.errors?.password?.[0]}</FieldError>
        </Field>
        {state.errors?.form && (
          <p role="alert" className="text-sm text-destructive">
            {state.errors.form[0]}
          </p>
        )}
        {state.success && (
          <p className="text-sm text-muted-foreground">{state.message}</p>
        )}
        <div className="flex flex-col gap-2">
          <Button
            type="submit"
            name="intent"
            value="sign-in"
            disabled={isPending}
          >
            Sign in
          </Button>
          <Button
            type="submit"
            variant="outline"
            name="intent"
            value="sign-up"
            disabled={isPending}
          >
            Create account
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
