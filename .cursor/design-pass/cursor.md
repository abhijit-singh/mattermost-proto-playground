# Design Pass

This is the Design Pass environment. It is not the shared playground environment.

The orchestrator is this cloud agent's selected model, which is the default frontier model. Stage skills name the model for each stage. Frame, explore, and build run on Grok 4.7 High. Research, both critiques, persona, verify, handoff, and lookups run on Sonnet 5.5. Those are names. Do not invent a Cursor model slug, and do not ask anyone to paste a model id.

Fetch `origin` before any design step. A clean checkout that is behind `origin/<branch>` runs `git pull --ff-only` and continues, printing the old and new SHA. Refuse only when the checkout is dirty or has diverged. `design:request` and `design:next` print `commit` and `design_pass_version` first. Start a new agent for every run. Do not continue an agent that started before a push.

The triage agent decides the tier from the whole source and writes `design/<slug>/triage.json`. The script checks that file. It does not decide the tier from keywords. The person who started the run is the decider, is not read from the ticket, and may assign the pull request to someone else. A designer recommendation is not a gate.

A kickoff may give three optional inputs: screenshots of the screens as shipped, anything that must not change, and the documents the source is based on. Pass them to `design:request` with `--baseline`, `--keep` and `--doc`. Do not ask for them. In autopilot, never wait for a person: build the narrowest answer and put the questions at the top of the pull request. When the frame completes, show the person `design/<slug>/checkpoint.md` and continue.

Scripts decide the next step, the median score, the round count, and the checks. You design. A person approves the pull request.

## Write targets and research clones

- Write targets: this playground, and `compass-design`.
- Research clones only: `mattermost` and `internal-product-knowledge`. Read them. Do not open a pull request to either. Do not rewrite a git remote or a push URL.
- The allowlist is `design/cloud/allowlist.json`.
- No Jira credentials are in this environment. Do not read or store any. Do not post a Jira comment, a GitHub comment, or a Seed.

## Must

- Run intake as a script, with no model. Honor skip, tweak, explore, and prototype.
- Run each AI stage as its own subagent. The stage skill says which model name to use.
- On an outcome or decider that cannot be grounded in the source, stop. Users and customer words are optional. Do not invent a customer quote.
- Draft any other gated field as `[AI DRAFT]` and list it under `needs_confirmation`. Continue.
- Copy the option-gate recommendation. A sole eligible option skips the gate and is recorded as sole-eligible.
- The critique step picks one or two personas from `design/personas/` (the FY26 catalog's MissionOps panel). Do not invent a persona.
- On an explore run, after an option is chosen, `next.mjs` hands out one advisory craft pass: one critic and one persona on the chosen sketch, then `loop.mjs <slug> merge-craft`. It does not gate, and the script skips it when it will not fit in the time left.
- Build with `compass-build`. Review the prototype with `compass-review`. That review does not replace the rubric or `design:check`.
- Do not run `compass-migrate` or `prototype-to-production`.
- Emit writes drafts in the packet and does not post them. Open one playground pull request when this tier built a prototype.
- When an explore run stops with options written and none selected, the stop line says `prs=1`. Open one draft playground pull request, titled as `emit/pr-body.md` is: "Options sketch (draft): …". It carries the options, the scores, the open questions and what is missing.
- Use `emit/pr-body.md` as the pull request description, unchanged. It opens with the questions for the person. Assign the pull request to the person its first line names. If your tools cannot set an assignee, leave that line first and say so in your last message.
- The limit is 90 working minutes. `next.mjs` keeps the clock: time spent waiting for a person is not counted, and it does not start a round that cannot be scored before the limit. In gated mode, when you must wait for a person outside a gate, run `node scripts/design/stage.mjs <slug> wait --reason "<why>"` and `resume` when they answer. In autopilot, do not wait. Cost is not recorded.
- Run `npm run design:next` as soon as a stage returns and before you start the next one. It stamps the real start and end of each stage.
- When you change a prototype after its run has stopped, for example on review comments, run `npm run design:reconcile -- <slug> --why "<what changed and why>"` before you push, fix what it reports, and update the pull request description from `emit/pr-body.md`.
- End with exactly one stop line and no text after it:

```text
STOP <skip|gap|escalate|emit> | prs=<0|1> | targets=<none|playground> | sha=<commit> | reason=<one sentence>
```

`prs=1` and `targets=playground` when a prototype was built, or when an explore run stopped with options written and none selected (a draft options sketch). Every other stop is `prs=0` and `targets=none`. Use the values `next.mjs` prints.
