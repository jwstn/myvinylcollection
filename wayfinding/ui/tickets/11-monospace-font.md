# Adopt the monospace font app-wide

Type: task
Status:
Blocked by:

## Question

The visual direction is a monospace font with the existing color palette kept.

Decide and execute:

- Which monospace font (system stack vs a bundled/web font like Geist Mono / JetBrains Mono) — weigh load, licensing, and the existing `src/styles.css` + Tailwind v4 setup.
- How it applies: default font for the app, including headings and the "Insert vinyl" button etc., without breaking the palette or the component library stories.
- Whether Storybook needs the same font wiring (`.storybook/` preview).

This is mostly AFK-able work, but the font choice is a small HITL call — confirm the pick with the human before applying it. Resolves when the app renders in the chosen monospace and `pnpm check` + `pnpm test` pass.
