---
prototype: null
risk_flags: []
approval_required: null
---

# Frame

## Problem

## Outcome

outcome_headline:
measure:

## Users

## Ships today

## Baseline map

## Baseline images

One row per screen the change touches, in the state the feature is for. Images are saved in `design/<slug>/baselines/`.

| Screen | Image | Source |
| ------ | ----- | ------ |

## Shipped behavior to keep

Interactions and strings on the touched screens that the change keeps.

| Screen | Interaction or string | Where |
| ------ | --------------------- | ----- |

## Change manifest

One row for each thing the run will change. Build and explore draw nothing else.

| ID  | Surface | Element | Change | Required by | Ground | Starts from |
| --- | ------- | ------- | ------ | ----------- | ------ | ----------- |

- **Required by** quotes the sentence in the source that asks for the change.
- **Ground** is `source`; `compliance: <control>` when the control can't be met on a surface already listed; `3x: <before and after>` when the result is about three times better for the user; or `adjacent`, a compliance point or shipped bug next to the change. `adjacent` rows are not drawn; they stay here as follow-ups.
- **Starts from**, for a row that adds a control or message: the nearest existing group or pattern on that screen, with `path:line`. Write `none on this screen` when there is none; the Compass default applies.

## Compass components

## Assumptions

## Risk

## Missing inputs

Anything the run needed and didn't have (a document the source cites, a screenshot, a login), one line each, with what was used in its place. `None.` if nothing.

## Open questions

One bullet each: the question, then `Answer:` and the answer the run goes with. Each one is listed under Needs confirmation in the pull request.
