# Research

Mode is gated. The outcome headline, users, customer words, and decider are the recorded intake values and are not changed here. No customer quote exists in the source, and none is written. Neither plan is chosen.

## What was and was not searched

| Source | Searched | Note |
| --- | --- | --- |
| `../mattermost` | Yes | Read at commit `a99f2d503b` (checkout head). Server and webapp, `docs/main/`. |
| `../compass-design` | Yes | Guidelines under `src/guidelines/{components,patterns,layouts}/`. |
| `../internal-product-knowledge` | **No. Not cloned.** | No Seeds, no T3s, no `decisions/`. "Seeds" below is therefore empty, not "none exist". |
| `../enterprise` (ABAC rules the mattermost `AGENTS.md` names) | **No. Not present.** | The enterprise PDP behind `channel_read_access` was not read. Only its callers and the Confluence spec were. |
| Confluence (read only, via the Atlassian MCP already available) | Yes | Pages read in full are marked "read". Pages found by title only are marked "title only". |
| Jira (read only) | Titles and status only | No issue body was read. |
| Figma | **Link only (no access).** | The Figma MCP needs sign-in in this run. |
| PRFAQ v0.4 (23 Nov 2026) | **Not found.** | Three Confluence searches (title and text) returned no PRFAQ about Data Spillage. Every PRFAQ claim in `source.md` is taken from the source, not checked against the PRFAQ. |
| Outside products | **Not searched.** | No web search was run. See Outside precedent. |
| Baseline | Already captured | `baseline/`. No server was opened and no credential was used. |

`compliance.md` is named by the stage skill and by `design/follow-ups.md` (C1 to C4), but `.cursor/skills/design-pass-research/compliance.md` does not exist in this checkout, so the control table below uses the standards list in `design/README.md` and `request.yaml` and the follow-up caveats. None of the control IDs were checked against the published documents (follow-ups C1 to C4).

## Prior decisions

Quoted only from pages read in this run.

1. **Reviewers are chosen at team scope; channels were never a unit.** UX Spec: Data Spillage Handling — Content Flagging (Confluence 3604643842, version 19, last edited 17 Oct 2025, read). "Only users who are members of a team in the workspace will get flagged message reports from channels in that team." Team Administrators receive reports "for the specific team(s) they administer." System Administrators receive them "only for teams they are already members of." Nothing in the page mentions channel admins as reviewers. No prior decision for or against the outcome headline was found.

2. **Private channels: reviewers were meant to see content they otherwise could not.** Same page, edge cases: "Content Reviewers might normally not have access to a private conversation. However, when a user flags a message in such a context, the system surfaces that message to the reviewers via the Content Review bot … this is by design for moderation purposes." The shipped docs repeat it for non-ABAC channels: a global reviewer "can view quarantined messages from all teams and channels, including private channels they're not a member of" (`docs/main/administration-guide/manage/admin/content-flagging.mdx`, lines 34 to 35).

3. **ABAC superseded that for governed channels. Reviewers are not exempt.** ABAC Policy Based Channel Read Access Permissions (Confluence 4847566854, version 23, 28 Oct 2026, read). It lists "Content review — flagged post, its channel and files, flagging properties" as a surface that returns `403`, with the note "content reviewers are not exempt". Open question 2 there is answered: "Reviewing flagged content overrides channel membership, not the policy: a reviewer the policy denies gets `403` from the content review surfaces like any other user." The shipped docs say the same for file attachments (`content-flagging.mdx`, lines 165 to 172: "Being a content reviewer doesn't exempt someone from the channel's file download rules"; the report is still built, with attachments withheld).

   This is the decision the source's "ABAC filter" rests on. The code applies it when a reviewer opens details or a report, not when the DM is created (see Contradictions).

4. **The report is a bot DM, with one reviewer queue per person, and no inbox.** UX Spec 3604643842: "This bot DM serves as a centralized moderation queue." Tech spec (Content Flagging — Data Spillage Handling: Tech Spec, 3631710214, 13 Jun 2025, read): "Once a post is flagged, all reviewers of the team need to be notified. A DM will be sent to each reviewer via the Content Reviewer Bot." "Reviewer is purely a cosmetic feature and has no extra functionality." This supports the frame's "no new inbox" and "the review card is unchanged."

5. **Naming.** Data Spillage Handling: Naming Plan (4233527297, 24 Feb 2026, read). Bot display name "Data Spillage Bot"; admin copy says "the Data Spillage bot"; end-user action "Quarantine for Review"; the page "validated through direct testing with DISC customers and prospects." The neutral, procedural tone is the register for the content-free DM. The source's "Data Spillage bot" for that DM matches this plan. The captured bot name `content-review` does not (see Contradictions, 3).

6. **Found by title, not read:** UX Spec: Data Spillage Handling — Download Quarantined Message Report (4464541720, read for links only; it holds a Figma link and no permission text), Data Spillage Post Exposure Report (4796645386), Data Spillage Report (4446650371), Post Delivery Tracking (4662099973), ABAC Policy Based Channel Write Access Permissions (4912250882), Attribute-value masking proposal (4363026439), DM/GM Permission Policy Action (5155651590). The masking proposal bears on what the UI may say about why a person was skipped. It needs a read before options name a "skipped" row.

7. **Jira, titles only.** MM-70098 and MM-70099 "Content Flagging API does not restrict flag/review actions to team-scoped channels, exposing DM/GM messages" (both closed or resolved). This lines up with the source's "DMs and group messages stay as they are." MM-67595 "Data Spillage: Filtering users for reviewer selection is broken" (closed). The reviewer picker has had a defect before. Bodies were not read.

### Contradictions found

None of these invalidates the frame. `frame_invalid` is not set. The problem the frame states still holds: there is no per-channel way to include channel admins and no content-free notice.

1. **"A configured reviewer who cannot read the channel is skipped" describes the rule the plans add, not what ships.** Frame Problem paragraph 2 and `source.md` "Who receives the post" state it as current behavior. In `server/channels/app/content_flagging.go`, `createContentReviewPost` (line 330) posts to every channel returned by `getContentReviewChannels` (line 399), which opens a DM for every id from `getReviewersForTeam` (line 439). Neither reads the channel or applies `channel_read_access`. The read check runs later, in `getFlaggedPost` (`server/channels/api4/content_flagging.go`, line 319) and in the report endpoint (`content_flagging_report.go`, line 65), through `requireChannelReadAccess`. So today a reviewer who fails the policy gets a DM and a `403` when opening it.
   - **What the DM text already holds.** The bot's plain-text message names the reporter, the reason, the channel, the team, and the post author (`content_flagging.go`, lines 361 to 367). The message body and files are not in that text. A reviewer who is "skipped" under the new rule today still receives reason, channel, and author. That is the exact set the content-free DM must withhold. The new DM cannot reuse this string.
   - **Consequence for explore.** The skip rule is a change to delivery, not a restatement. Any scene that shows "skipped" is showing new behavior and must not imply it exists on the current card.

2. **Reviewers on non-ABAC channels.** Source and frame say reviewers stay eligible when not members "the way they are today." That matches the docs (decision 2) and the code. No contradiction. The picker limit to members in Plan B is a new rule, not a carry-over (Open question 2 in the frame stands).

3. **Bot name.** `baseline/NOTES.md` and the frame record the bot as `content-review`. In code that is the username (`model.ContentFlaggingBotUsername`). The display name is the string `app.system.data_spillage_bot.bot_displayname` = "Data Spillage Bot" (`server/i18n/en.json`, line 12717). `getContentReviewBot` (`content_flagging.go`, line 419) patches the display name the next time the bot is fetched. A server that has not handled a quarantine since the rename can still show the old name. The frame already tells scenes to keep the product's name. This research adds the cause.

4. **Aside for engineering, not for design.** In `getContentReviewChannels`, when `GetOrCreateDirectChannel` fails for a reviewer the error is logged but the loop does not `continue` (`content_flagging.go`, lines 407 to 413), so a nil channel can be appended and then read in `createContentReviewPost`. It reads as a latent defect on the "nobody qualifies" path. It was not run. Recorded so the empty-channel scene is not built on the assumption that failures are skipped cleanly.

## Seeds

Not searched. `../internal-product-knowledge` is not cloned in this environment, and this stage may not clone it. No Seed for Data Spillage, content reviewers, or channel admins was read. If one exists, it is the first thing explore or the decider should check, because a Seed carries the outcome headline and typed assumptions that this packet re-infers (`outcome_headline` is `[INFERRED]` in `request.yaml`).

## Figma

Link only (no access). The Figma MCP requires sign-in in this run.

- MM-63539 Data Spillage Handling (Flagging Posts), file `72RydsYeNemtmtrvI1rBZD`, node `4418-72044`, from the UX Spec (3604643842). It is the 2025 flag-post design: the reviewer DM card, the RHS details, the System Console page. The captured screens in `baseline/` are the shipped version of the same surfaces. They are the better reference for this packet.
- Same file, node `6519-71793`, "Download Report", from the report UX spec (4464541720).
- No Figma was found for Channel Settings → Configuration or System Console → Channel Configuration in connection with this work. Both screens are drawn from the captures and code.

## Recent releases

The sibling checkout is not tagged in a way this stage can map to release numbers, so the list is by commit date and file. Follow-up R3 (release cadence) is still open. Shipped docs name v11.11 (exposure report CSV, archive format 1.1) and v12.3 (checksum notice).

| Date | Commit | What changed | Where |
| --- | --- | --- | --- |
| 2026-12-07 | `aa33c01e1f` [MM-72154] | Reviewers can verify a downloaded report is unmodified: the bot's report notice carries file name and SHA-256 checksum. | `server/channels/app/content_flagging.go`, `content_flagging_report.go`; webapp `data_spillage_download_report.tsx`; `docs/main/.../content-flagging.mdx` |
| 2026-09-07 | `0019ecc531` | Post delivery audit setting. The settings page can render a delivery-tracking section behind a flag (`content_flagging_settings.tsx:224-230`). Neither plan touches it. | `webapp/.../content_flagging/delivery_tracking/` |
| 2026-08-19 | `fb87397dba` | Exposure radius report: a CSV of who may have seen the message, and the "Download exposure report" row on the full card. | `content_flagging_exposure_report.go`, `data_spillage_exposure_report.tsx` |
| 2026-10-15 to 2026-11-03 | `97bb58ec75`, `e3d074ff02`, `e190c0f1e4`, `13ce8add0d` | Migrations on this page to Compass `Radio`, `Switch`, `Button`, and `AdminPanel`. | `boolean_setting.tsx`, `channel_settings_configuration_tab.tsx` |

Read for design, not for scope:

- The two newest changes both add a bot notice about who received a copy of the spilled data. The product already treats "who has a copy" as an auditable fact. The recipient change in this packet extends that record. Neither plan adds a line saying who was added or when, and neither forbids one.
- The page is on Compass `Radio` and `AdminPanel` now. The new control uses what is already there, which supports the frame's "no new component."
- The last release on Channel Settings and Channel Configuration is unrelated to Data Spillage: `32f0945b95` (2 Dec 2026, required channel attributes when converting a channel) and `a3f2632f40` (23 Nov 2026, show channel admins when a channel is missing required values). Both change `channel_details.tsx`, the System Console channel page. A change to that page will meet them (see Sibling work).

## Sibling work

1. **A bot DM to channel admins, content-free, already ships.** `a3f2632f40` (MM-71691, 23 Nov 2026): `server/channels/app/channel_attribute_missing_notify.go`. When a person becomes channel admin of a channel that misses a required attribute value, the system bot DMs them. Behavior to copy or to avoid:
   - It reads the channel admin role at send time and filters by what the person can do: `HasPermissionToChannel(... PermissionManageChannelRoles)` before including a channel (line 242).
   - Each line is a permalink, the team in parentheses, and the missing attribute names (`app.channel_attributes.new_admin_missing_value.dm_channel_line`, `server/i18n/en.json` around line 7726). It shows the channel display name. The Data Spillage frame recommends the channel ID only, because a display name can identify a program. The two are in tension, and PM has not decided (Open question 1). The sibling is not evidence for the display name: it sends to channel admins who are in the channel.
   - It sends nothing when no one qualifies (lines 211 and 268: `return` when nothing applies or no entry qualifies). Data Spillage has the opposite need: a notice to system admins when nobody qualifies.
   - Its channel list collapses past a per-DM cap into an "and N more" line (per the comment on `missingRequiredAttributesChannelList`). A system admin with many empty channels would need the same.
2. **Make Channel Admin is the existing lever on Channel Configuration.** `user_grid_role_dropdown.tsx:44`. Plan A's empty-channel fix relies on it. Plan B's card sits on the same page, whose last two changes (above) both touch the member and attribute areas.
3. **Channel Settings Configuration tab.** Visible to people who can manage the banner, translation, shared channels, or join/leave messages (`channel_settings_modal.tsx:194`). A channel admin who can manage none of those does not see the tab today. Plan B says its block is "shown to people who can administer the channel." The tab's own condition does not equal that. Explore needs a rule for who sees the block, and the build needs the tab to open for that person.
4. **Playground prototypes.** `src/pages/prototypes/` holds `external-call-participants`, `mobile-home-channel`, `outbound-calls`, and `video-calls`. None is about Data Spillage, System Console settings, or Channel Settings. No prior scene to reuse. `src/hooks/` was not mined for this packet.
5. **Compass.** Radio, Combobox, Switch, Chip, Section Notice, Admin Panel, and the Admin Console layout all have guidelines in `../compass-design/src/guidelines/`. The Radio guideline says to start every group with one option chosen and to move to Select past four options. Follow server / On / Off is three mutually exclusive choices with a default selected, which fits. The Combobox guideline gives a people list with name and username, which is the picker. `frame.md` has the component table. No new component is needed.

## Outside precedent

Not searched. No web search was run and no external product documentation was read, so no external product is named or quoted. This is a gap, not a finding. What the in-repo record does give:

- **Zero Trust.** `docs/main/security-guide/zero-trust.mdx` (lines 115, 138 to 140) lists Data Spillage Handling under the product's own "Optimal" tier: "designated reviewers are notified with context." The notified-with-context phrase is the baseline that the content-free DM departs from on purpose, for people who may not read the channel.
- **The product's own precedent for "denied but told".** The ABAC read spec says a denied user gets the same `403` as anyone and that denial changes what is returned and rendered but never stored state (Suppression, Not Mutation). A reviewer who is skipped keeps their reviewer role.

### Prior art and novelty score

Scored from what was read. Size stays `large`; no `--set` correction was made, and `request.yaml` `size_signals` was not touched.

| Signal | Score | Evidence |
| --- | --- | --- |
| prior_art | **medium-high** | The recipient set, the DM, the card, True/False radios, and the member picker all exist. A bot DM to channel admins at send time exists (`channel_attribute_missing_notify.go`). No prior design for channel admins as reviewers, and no external precedent, was found. |
| novelty | **medium** | The controls are new. The screens are not. Two things are new in kind: a delivery rule that skips people who fail `channel_read_access`, and a DM that withholds everything about the message. Neither has a prior screen in this repo or the sibling code. |
| interaction_depth | medium (frame's score, unchanged) | Plan A is one radio. Plan B adds a three-way choice and a picker whose save sends open reports. |

The size does not move: the work is on three surfaces and has a second interaction model in Plan B.

## Findings that bear on the plans

Stated without choosing. Each names the plan it touches, or both.

1. **Both plans make the skip rule real.** Today delivery does not check channel read access (Contradictions, 1). Both plans need the server to check it at send time. The UI has to be honest that this is new, and that it applies on top of reviewers the admin already configured.
2. **The content-free DM has no precedent to copy and a clear list to withhold.** The existing card text carries reason, channel, team, and author. The new DM carries channel (ID or display name, undecided) and a link. It is the only message in this feature sent to someone who cannot read the content.
3. **A save in either plan sends the message to more people, and cannot be undone.** Plan A: the server-wide save. Plan B: the channel save, and the server save for channels following it. The shipped card has no undo and the source rules undo out of scope. The scope of that send (how many open reports, how many people) is a number the UI can show before Save. A destructive-scope question sits under rubric line 10.
4. **Plan B's picker is a read of the ABAC decision at one moment.** A named person can later fail the check. The source says the filter applies "to the whole union" at send time, so a named person who has since lost access is skipped without being removed from the list. The UI needs a state for "named, currently not eligible." Plan A has no such state, because it has no list.
5. **Who sees the block is open for Plan B.** Channel Settings Configuration is visible to people with specific manage permissions (Sibling work, 3). The System Console card is for system admins who can open the channel. System admins are not bound by `channel_management_access` (`server/channels/app/channel_access.go`, `channelManagementAccessDecision`), and whether they pass `channel_read_access` on a governed channel was not read. The frame says a system admin "who cannot open the channel" messages someone else. That case exists only if system admins can be denied, which needs the enterprise rules to confirm.
6. **Naming a skipped person leaks their standing.** A list that shows "skipped because they do not satisfy the channel's rule" tells the admin something about a person's attributes. The masking proposal (4363026439) is the place to check before any scene shows who was skipped, or why.

## Control table

Compliance is on. Nine controls. The decision is the UI's: who receives a quarantined message, which contains the message, and who is skipped on an ABAC channel. The content-free DM must not include the message, files, author, or reason. IDs are from memory of NIST SP 800-53 Rev 5 and the other documents and are unchecked (follow-ups C1 to C4). Each row says what the UI shows, and each can be checked on a screen.

| Control | Source | What the UI must show |
| --- | --- | --- |
| Access enforcement at delivery (AC-3) | NIST SP 800-53 | On a channel with a membership policy, the recipient outcome for this channel in two groups: gets the report (and the report contains the message), and not eligible (does not get it). The page states the check is the channel's own read-access rule, not a second list. The two groups never merge into one count. |
| Information flow (AC-4) | NIST SP 800-53 | The content-free DM, drawn in full: bot name, channel ID or display name (undecided), a link to Channel Configuration, and a line saying nothing about the message is in it. It contains no message, files, author, or reason. Next to it, the full report card, labelled as the only place the message appears. |
| Least privilege (AC-6) | NIST SP 800-53 | Channel admins defaults to False and says so. Help text says adding a recipient gives them the message. In Plan B the picker lists only members who can read the channel, and each named person is shown with what they will receive. Nobody is addable who the policy denies. |
| Information sharing before the send (AC-21) | NIST SP 800-53 | Before Save, the scope of the send: number of open reports (Pending or Assigned) and number of people newly receiving them, and the sentence "Reports already delivered stay delivered. This cannot be undone." Server scope in Plan A, channel scope in Plan B, and server scope for channels that follow the server. |
| Role change and audit record (AC-2, AU-2) | NIST SP 800-53 | That channel admin is read at send time: someone made admin later is included on later reports, someone removed is left off later reports, delivered reports stay. The settings and the channel card show who last changed the recipient rule and when. The source asks for no such line, so this is an open item for explore, not a finding. |
| Dynamic policy per request (tenet 4, tenet 6) | NIST SP 800-207 | A named or listed person is checked again each time a report is sent, not when they were added. A person who now fails the check shows as "named, currently not eligible." The page does not claim the list is who will receive reports. |
| Attribute-based decision and the decision point (PDP/PEP) | NIST SP 800-162 | A skipped person is shown as "not eligible" with no attribute name, value, or rule text. A viewer who is not allowed to see the channel's attribute rule does not learn it from the skipped list. Whether names appear at all is open, and the masking proposal is the reference. |
| Data pillar and the user pillar (data-centric protection of content, per-request verification) | DoD Zero Trust Reference Architecture | The message appears only on the review card, to a person who passed the check. The notice to a system admin who cannot read the channel carries no content. The recipient screen separates "can act on the channel" from "can read the message," so granting the first does not read as granting the second. Pillar names are from v2.0 and unchecked (C3). |
| Attribute-based access and release of labelled content | ACP 240 | No control offers a way to send the message to a person the channel's policy denies. There is no override, no "send anyway," and no admin bypass on the recipient screens. A channel's own classification notice, when it has one, stays visible with the recipient settings. ACP 240's content is unconfirmed (C1), so this row states the product's own rule and cites the standard as its family. |

No row is drawn from STANAG 4774/4778 because their public text was not readable here (C2): a row built on them would be invented. If labels bound to content must show in the UI, that is Compliance's call, and the channel's classification notice above is the only place a label would appear.
