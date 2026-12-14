"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export function ThemeToggle() {
  const { setTheme } = useTheme()

  return (
    <DropdownMenu onAction={(theme) => setTheme(theme)}>
      <DropdownMenuTrigger
        aria-label="Toggle theme"
        className={cn(buttonVariants({ variant: "outline", size: "icon" }))}
      >
        <Sun
          aria-hidden="true"
          className="size-4 transition-transform dark:-rotate-90 dark:scale-0"
        />
        <Moon
          aria-hidden="true"
          className="absolute size-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem value="light">Light</DropdownMenuItem>
        <DropdownMenuItem value="dark">Dark</DropdownMenuItem>
        <DropdownMenuItem value="system">System</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
