# Standing design rules

Rules a designer has already given for this product. The frame reads them before it fills "Proposed controls", build and explore follow them, and critics score against them. They are short on purpose. A rule is added only when a person has decided it; each row says who and when.

A rule can be wrong for a case. When it is, say so in the frame's "Proposed controls" row and put the question at the top of the pull request. Do not ignore the rule silently.

## How heavy a treatment should be

| #   | Rule                                                                                                                                                                                              | From                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| T1  | Light treatment by default, but obvious and forgiving. Pick the lightest candidate a user will notice at the point of the decision.                                                               | Abhijit Singh, 2026-12-08      |
| T2  | A heavier treatment (a notice, an inline action) needs a next step the screen can offer right there. Model: an icon with a tooltip in a list, a notice in the editor where the rule can be fixed. | Abhijit Singh, 2026-12-08      |
| T3  | Explain once, at page or panel level. At the row, only locate the problem.                                                                                                                        | Design Pass trial 1 (MM-64635) |
| T4  | One condition uses one icon and one severity everywhere it shows.                                                                                                                                 | Design Pass trial 1 (MM-64635) |
| T5  | Prefer an error at setup to a notice sent afterwards.                                                                                                                                             | Abhijit Singh, 2026-12-08      |

## Where a new control goes

| #   | Rule                                                                                             | From                                |
| --- | ------------------------------------------------------------------------------------------------ | ----------------------------------- |
| P1  | Join an existing group on the screen before adding a row or a section.                           | Design Pass trial 2 (Data Spillage) |
| P2  | A UI element the source names is a proposal. It goes through "Proposed controls" like any other. | Design Pass trial 2 (Data Spillage) |
| P3  | A setting says what turning it off does to anything saved under it.                              | Abhijit Singh, 2026-12-08           |
| P4  | On a screen with no clear precedent, a new element is the Compass component with its defaults.   | Abhijit Singh, 2026-12-08           |

## Shipped product

| #   | Rule                                                                                                       | From                      |
| --- | ---------------------------------------------------------------------------------------------------------- | ------------------------- |
| S1  | Match the shipped chrome. What the change does not touch stays as shipped: copy, casing, emphasis, layout. | Abhijit Singh, 2026-12-08 |
| S2  | Reuse the shipped term. Search `en.json` before coining one.                                               | Abhijit Singh, 2026-12-08 |
| S3  | One exception in one pull request is not a rule. Do not generalize from a one-off.                         | Abhijit Singh, 2026-12-08 |

## Trust

| #   | Rule                                                                    | From                      |
| --- | ----------------------------------------------------------------------- | ------------------------- |
| R1  | Never show an admin the name of a channel or a person they cannot read. | Abhijit Singh, 2026-12-08 |
| R2  | No notes for reviewers inside the product UI.                           | Abhijit Singh, 2026-12-08 |
