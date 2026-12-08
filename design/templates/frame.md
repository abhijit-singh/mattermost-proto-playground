---
prototype: null
risk_flags: []
approval_required: null
---

# Frame

## Problem

One line: who, in what situation, and why today fails. When the source has no problem statement, read the parent epic, write the line yourself, start it with `[AI DRAFT]` and ask about it under Open questions.

## Outcome

outcome_headline:
measure:

## Users

Name each role and license state the touched route admits (for example system admin, read-only admin, member, an admin editing another user, unlicensed), from the route's permission check. Build draws or accounts for each one under `roles:` in `state-matrix.yaml`.

## Ships today

## Baseline map

## Baseline images

One row per screen the change touches, in the state the feature is for. Sources, in order: `design/baselines/<surface>/`, kickoff, the environment's own server (`npm run design:shipped`).

| Screen | Image | Source | Date | Role and object |
| ------ | ----- | ------ | ---- | --------------- |

Kinds of object the change behaves differently for (for example public, private and policy channels), each with an image or a sample:

| Kind | Image or sample |
| ---- | --------------- |

## Shipped behavior to keep

Interactions on the touched screens, and the validation and error strings their forms have today. When the change replaces or restructures a surface, list everything on it: each control, setting, affordance and visual cue that means something, including options a plugin sets.

| Screen | Interaction or string | Where | Fate |
| ------ | --------------------- | ----- | ---- |

- **Fate** is `kept`, `moved: <where to>` or `dropped: <why>`. A `dropped` row opens the pull request as a question. Nothing shipped is removed silently.

## Decided

Rules a person has already decided that apply to this change: the rows that apply from `design/decisions/`, decisions the source records, and anything the kickoff says must not change. Reviewers are given this section. Write `None: <why>` when nothing applies.

| Rule | From |
| ---- | ---- |

## Claims

Every statement about how the product behaves that this frame relies on. A claim that is only `read` or `assumed` is unconfirmed: it cannot be the reason for a manifest row, a treatment or a string, and it goes to the top of the pull request as a question.

| ID  | Claim | Evidence | Where and when |
| --- | ----- | -------- | -------------- |

- `seen`: on a running server or in a baseline image. Give the server and its version, or the image, and the date.
- `read`: in code. Give the repo, the commit and the commit date.
- `stated`: in the source, the ticket or a recorded decision. Give the link or the quote.
- `assumed`: anything else. A claim about a repo this run cannot read is always `assumed`.

## Change manifest

Every change this run will draw. A scene, a state or a new string needs a row here.

| ID  | Surface | Element | Change | Required by | Ground | Cost |
| --- | ------- | ------- | ------ | ----------- | ------ | ---- |

- **Required by** quotes the sentence in the source that asks for the change.
- **Ground** is one of: `source`; `compliance: <control, and why it cannot be met on a surface already listed>`; `3x: <before and after>`; `later`; `adjacent`.
- **Cost** is what a `compliance` or `3x` row adds, in scenes, states and strings. The pull request lists those rows first, so a person can strike them.
- `adjacent` rows (a compliance point or a shipped bug next to the change) are not drawn. They become follow-ups in the design note.
- `later` rows are drawn apart from the main flow, and only when a person asked for them.

## Proposed controls

One row for each control, message or screen that the source, the ticket or this frame proposes. A UI element the source names is a proposal and goes through this table too. Read `design/standing-rules.md` first.

| Control | Manifest | Nearest existing | Candidates | Pick | Why |
| ------- | -------- | ---------------- | ---------- | ---- | --- |

- **Nearest existing** is the group or pattern closest to it on the same shipped screen, with `path:line` and the baseline image. Write `none on this screen` when there is none.
- **Candidates** are two or three, separated by `;`. One of them joins the existing group.
- **Pick** is the lightest candidate a user will notice at the point of the decision. A heavier one needs a next step the screen can offer in place.
- **Why** is one line. For a setting, it also says what turning it off does to anything saved under it.
- When the pick reuses a component or a rule on a new surface or for a wider audience, **Why** also lists what it brings with it and says each still holds here: who it assumes may edit or see, what it locks, what it protects against (for example blocked images), and what its settings mean.

## Compass components

## Assumptions

Each assumption has a `Test:` line that ends with `(run)` or `(not run)`.

## Risk

## Missing inputs

Anything the run needed and did not have: a document the source says it is based on, a screenshot, a server that did not start. One line each, with what was used in its place. Write `None.` when nothing is missing.

## Open questions

Each question has the answer you recommend and that the run goes with. A run in autopilot does not wait for the answer.
