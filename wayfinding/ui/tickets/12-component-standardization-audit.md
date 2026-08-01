# Standardize components to one pattern

Type: task
Status:
Blocked by:

## Question

"Make sure the components are updated and follow the same pattern" (from the destination grilling). Which components diverge, and what is the target pattern?

Investigate and report:

- Inventory `src/components/ui/*`, `src/components/vinyl/*`, `src/components/navigation/*` and the stories in `src/stories/`. Which use consistent shadcn-style patterns (variants, `cn`, forward refs, `data-*` attributes)? Which diverge (e.g. `component-library.tsx`, `component-test.tsx` routes, ad-hoc styling)?
- Read `src/components/ui/button.tsx` and one or two peers as the reference pattern; describe the canonical shape.
- List concrete divergences (file → what differs → suggested fix) as the audit output.
- Check whether `component-library.tsx` and `component-test.tsx` routes are living documents or cruft to retire (ask the human if ambiguous).

Research only — do not refactor. Resolves with the audit list; refactor work becomes follow-on tickets.
