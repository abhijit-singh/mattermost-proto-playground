# Recorded decisions

One file per product area. Each row is a rule a person has decided, who decided it, the date and where it was said. The frame copies the rows that apply into its `## Decided` section, and every reviewer (critics, options critics, personas, verify) is given that section.

A reviewer may still disagree. A finding that asks to undo a recorded rule goes under `## Challenges a decision` in the sample, with its reason. It is shown in the pull request, because a decision can be wrong. It does not lower a score, it is not ranked with the frictions, and it does not earn another build round.

## Adding a rule

- When a person answers a question at the top of a Design Pass pull request, add the answer here, in the same pull request, so the next run starts with it.
- Write the rule as one sentence that a reviewer can check a screen against. Keep the person's own words in quotes when you have them.
- Give the person, the date and a link to where they said it.
- A new area gets a new file named after the surface, for example `access-policies.md`.
- Do not record a guess, a reviewer's opinion or something a run inferred from code. Those are claims (see the frame's Claims table), not decisions.

The process cannot know a decision nobody has recorded. On a new area the first run will raise these as questions.
