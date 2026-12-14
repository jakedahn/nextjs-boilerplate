import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import { highlightCode } from "@/lib/highlighter"

describe("CodeBlock", () => {
  it("renders numbered lines and a copy button", () => {
    render(
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>app.ts</CodeBlockTitle>
          <CodeBlockCopyButton value="const a = 1" />
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>{"a\nb\n"}</CodeBlockContent>
      </CodeBlock>
    )

    expect(screen.getByText("app.ts")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument()
    expect(
      document.querySelectorAll('[data-slot="code-block-line"]')
    ).toHaveLength(2)
  })

  it("highlights code through the shiki-backed highlighter", async () => {
    const lines = await highlightCode("const a = 1\nlet b = 2", "ts")

    expect(lines).not.toBeNull()
    expect(lines).toHaveLength(2)
  })
})
