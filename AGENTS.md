<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## UI SDK

- Use UI SDK for new interactive components. Before editing them, follow the [ui-sdk skill](.agents/skills/ui-sdk/SKILL.md) when installed and read `node_modules/@ui-sdk/react/docs/llms.txt`, then the relevant page under `docs/components/`.
- For a new primitive, search `node_modules/@ui-sdk/react/docs/core.md` by heading and read `node_modules/@ui-sdk/react/docs/rendering.md`.
- Reuse the styled wrappers in `@/components/ui/`. Import SDK parts from their component entry, such as `@ui-sdk/react/menu`. Keep the SDK CSS layer first in `src/app/globals.css`.
- This repo owns its components. Compose SDK parts locally and keep the existing Tailwind tokens. Use native HTML for static elements. Upgrade `@ui-sdk/core` and `@ui-sdk/react` together, with matching exact versions during beta.
- UI SDK owns `data-slot` on its parts. Use a separate `data-*` attribute for local selectors and focus targets.
- Test accessible names, keyboard interaction and form submission where relevant. Run `npm run lint`, `npm run type-check`, `npm test` and `npm run build`.
