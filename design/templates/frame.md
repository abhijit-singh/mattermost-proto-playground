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

One row per screen the change touches, in the state the feature is for. Sources, in order: `design/baselines/<surface>/`, kickoff, test server.

| Screen | Image | Source | Date | Role and object |
| ------ | ----- | ------ | ---- | --------------- |

Kinds of object the change behaves differently for (for example public, private and policy channels), each with an image or a sample:

| Kind | Image or sample |
| ---- | --------------- |

## Shipped behavior to keep

Interactions on the touched screens, and the validation and error strings their forms have today.

| Screen | Interaction or string | Where |
| ------ | --------------------- | ----- |

## Change manifest

Every change this run will draw. A scene, a state or a new string needs a row here.

| ID  | Surface | Element | Change | Required by | Ground | Cost |
| --- | ------- | ------- | ------ | ----------- | ------ | ---- |

- **Required by** quotes the sentence in the source that asks for the change.
- **Ground** is one of: `source`; `compliance: <control, and why it cannot be met on a surface already listed>`; `3x: <before and after>`; `later`; `adjacent`.
- **Cost** is what a `compliance` or `3x` row adds, in scenes, states and strings. The pull request lists those rows first, so a person can strike them.
- `adjacent` rows (a compliance point or a shipped bug next to the change) are not drawn. They become follow-ups in the design note.
- `later` rows are drawn apart from the main flow, and only when a person asked for them.

## Compass components

## Assumptions

## Risk

## Open questions
