# Critique sample 2: mm-62358, round verify-1

| # | Line | Score | Anchor applied | Evidence | Fix |
|---|------|-------|----------------|----------|-----|
| 1 | Outcome fit | 5 | "As 4, and the primary task takes fewer steps than the baseline map's current flow" | scene:create-managed-ready | none |
| 2 | Grounded in shipped behavior | 4 | "Current navigation, terms and permissions model respected; any deliberate change to shipped behavior is named in the chosen option's after-flow" | src/pages/prototypes/mm-62358/components/Modals.tsx:605 | remove: the Category name label on the personal create and rename modals, so they keep the shipped placeholder Name your category. |
| 3 | Compass fidelity | 4 | "Every control is the Compass export its guideline intends; local compositions carry a why no Compass fits header" | src/pages/prototypes/mm-62358/components/CategorySidebar.tsx:435 | none |
| 4 | State coverage | 5 | "As 4, and states use realistic extremes (long names, zero, many), and errors keep the user's input" | scene:create-managed-error | none |
| 5 | Accessibility | 4 | "Focus order follows reading order; every control named; overlays keyboard reachable and dismissible; contrast floors met" | src/pages/prototypes/mm-62358/components/AnchoredMenu.tsx:156 | none |
| 6 | Copy | 4 | "Short, specific, sentence case, consistent with shipped terms; new strings listed in copy.yaml" | design/mm-62358/copy.yaml:136 | none |
| 7 | Mobile and density | 4 | "Readable and operable at compact width, or frame.md states desktop-only and why" | scene:create-managed-ready | none |
| 8 | Cognitive load | 4 | "One primary action per view; high-density data disclosed progressively; the next step is visible" | src/pages/prototypes/mm-62358/components/Modals.tsx:86 | none |
| 9 | Direction fit | 5 | "As 4, and it reuses the pattern sibling work set instead of adding a second one" | src/pages/prototypes/mm-62358/model.ts:328 | none |
| 10 | Trust and safety | 4 | "Shows nothing beyond the authorization state; safe defaults; scope and blast radius visible before an irreversible action" | scene:promote-confirm | none |

risk_suspected: true

## Compass misuse
- none found
