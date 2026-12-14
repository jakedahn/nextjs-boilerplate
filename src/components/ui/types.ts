import type { PartProps } from "@ui-sdk/react/primitive"

// Styled wrappers merge Tailwind strings. Use data attributes for state styles.
export type StyledProps<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className"
> & { className?: string }

export type StyledPartProps<Tag extends keyof React.JSX.IntrinsicElements> =
  Omit<PartProps<Tag>, "className"> & { className?: string }
