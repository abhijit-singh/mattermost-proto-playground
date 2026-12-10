# Options

explorer_pick: B

Nothing is selected. The decider has not chosen Plan A or Plan B. `explorer_pick` is this stage's recommendation only. Both sketches are drawn to the same level.

The recommendation is Plan B. The hard case in the source is one channel whose configured reviewers cannot read it. Plan B fixes that channel from Channel Configuration, or by naming a member, without turning Channel admins on for every channel. Plan A cannot.

## Recorded from research

These are not selections.

- **Skipping a reviewer who cannot read an ABAC channel is the plan, not today's behavior.** Today `createContentReviewPost` still sends the direct message, and the details call returns 403 (`server/channels/app/content_flagging.go` `createContentReviewPost` at line 330, `getFlaggedPost` in `server/channels/api4/content_flagging.go` at line 319). The sketches show the planned send-time skip. They do not draw that 403.
- **The server renames the bot display name to Data Spillage Bot on the next quarantine.** `getContentReviewBot` patches `app.system.data_spillage_bot.bot_displayname` ("Data Spillage Bot", `server/i18n/en.json` line 12717) the next time the bot is fetched (`content_flagging.go` line 419). A server that has not handled a quarantine since that rename can still show the old name. The captured review card still showed **content-review**, and that card in the sketch keeps that label. The new content-free notice uses the source's name, Data Spillage bot.
- **The current report text is not reused.** The bot's plain text already names the reporter, the reason, the channel, the team, and the author (`content_flagging.go` lines 361 to 367). The new notice does not.

## Option B

Interaction model: the same server True/False is a live default, not a force. Each channel starts on Follow server setting. A channel can choose On or Off, and can name members who receive that channel's reports whether or not they are channel admins. Saving the server setting updates channels that are still following it and does not overwrite a channel set to On or Off. Saving a channel's block sends open reports for that channel only.

### After-flow

Empty channel. The quarantine, the reporter's confirmation, and hide-while-reviewed behave as in Plan A. System admins get the same content-free notice: `channel id x7k2`, a link to that channel's Channel Configuration page, and no message, files, author, reason, team, or display name. The display name is omitted because PM has not confirmed it. The link opens Plan B — Channel Configuration, which has the Quarantine reports card.

From Channel Configuration the system admin can turn Channel admins on for this channel, or name a member, without turning the server setting on. If they cannot open the channel, they message a channel admin or a member, who uses the same block in Channel Settings. Named people are channel members in this sketch. On an ABAC channel the picker would offer only members allowed to read the channel. The PRFAQ allowed any user on a non-ABAC channel. That limit is not confirmed, and the sketch says so on the control.

Assumption test, on Plan B — Channel Settings and Plan B — Channel Configuration. Additional people includes Elena Vasquez. That is the selected value in the member picker, her name on the control, not only a caption. A second line on each of those scenes says she is skipped on the next report if she can no longer read the channel. She stays on the list. This assumption fails if a person who cannot read the channel still receives the report. That sentence is visible on both scenes, and it stays visible on Plan B — Nobody qualifies. There is no second error screen. That is the ABAC skip. Research says it is the plan, not today's behavior: `createContentReviewPost` still sends the direct message (research.md, Contradictions, 1). The line does not name an attribute, because research says naming the reason can leak a person's standing, and the masking proposal was not read.

What a save does to open reports. The server control starts False. Save on Data Spillage Handling stays disabled until that radio changes. The sentence beside that control, visible before Save, says saving the server setting updates only channels still on Follow server setting. Saving it does not overwrite a channel that has its own On or Off. For channels that follow the server, the save sends each open Pending or Assigned report to each current channel admin who is now eligible and does not already have it. Saving a channel's Quarantine reports block does the same for open reports in that channel only, including people named on the channel, and does not turn the server setting on. Reports already delivered stay delivered. There is no undo. A named person who later fails the channel's read check stays listed and is skipped at the next send, which is the Elena Vasquez state above.

Precedent or novelty: Channel Settings → Join/Leave System Messages already overrides a broader setting. The Join/Leave block is the switch in `webapp/channels/src/components/channel_settings_modal/channel_settings_configuration_tab.tsx` at lines 1078 to 1092 (the section starts at line 419). The help on that block, lines 1195 to 1198, says join and leave messages are hidden for the channel regardless of account-wide Advanced settings: "When disabled, they are hidden regardless of account-wide Advanced settings." When the switch is on, they are shown in the channel for all users. Plan B uses that same shape: a channel block that can follow, force on, or force off a server default. Follow server setting keeps the server default. On forces channel admins on for that channel. Off forces them off.

The server pair is the same shipped True/False as Plan A (`boolean_setting.tsx` lines 16 to 26). The three-way choice is the Compass pattern research already records: "Follow server / On / Off is three mutually exclusive choices with a default selected, which fits." The member picker is the Combobox people pattern the reviewer search already needs (`user_multiselector.tsx` line 225 is the shipped search; the Combobox guideline is the prototype field).

Research found no prior design for channel admins as reviewers. The sentence in research.md is: "No prior design for channel admins as reviewers, and no external precedent, was found." Join/Leave is the precedent for the channel block. It is not a precedent for channel admins as reviewers. The content-free notice has the same novelty as in Plan A.

Compass component map:

| Need | Decision | Component |
| --- | --- | --- |
| Server True/False, as the live default | Step 1, same pair as Plan A. | `Radio`. The line under the help is text, not a second control. |
| Follow server / On / Off | Step 1. One choice from three, one selected. Select is for a longer closed list. | `Radio`, stacked, with "Server setting is off." beside Follow server setting. |
| Additional people | Step 1. A short list of people, more than one, with photos. Plan B — Channel Settings and Plan B — Channel Configuration start with Elena Vasquez selected. | `Combobox` `multiple`, options Elena Vasquez and Jonah Hale, avatars from `src/assets/avatars/`. |
| Channel Settings modal | Step 1 for the dialog. The product stays on `GenericModal` (`channel_settings_modal.tsx` lines 535 to 552). The sketch uses Compass `Modal` plus `ModalOverlay`, which is the prototype path in the frame. | `Modal`, `ModalOverlay`, `Switch` for Channel Banner and Join/Leave, `TextInput` for the banner fields. |
| Channel Configuration cards | Step 1. | `AdminPanel` for each captured card and for the new Quarantine reports card. `Checkbox` for the permission grid. `Switch` for the channel-management toggles. `Select` for the sample Make channel admin role. |
| Content-free notice in a direct message | Step 1, same decision as Plan A, named here so this map does not inherit a gap. Two candidates: `Message` from `@mattermost/compass-proto`, and `SectionNotice` from `@mattermost/compass-ui/components/section-notice`. The sketch uses `Message`, because the notice is one bot post. `SectionNotice` does not fit a direct message: it is an in-context alert for a settings page or admin panel, not a post in a conversation. | `ChannelShell`, `ChannelHeader`, `Message`, and `MessageInput` from `@mattermost/compass-proto`. |
| Review card | Step 1. Not new UI. The shared scene redraws the captured card. | `Chip`, `Select`, `Button`, and `UserAvatar`. No channel-admin control is added. |

No step-4 request. The picker limit and the id-only notice are open product decisions, not missing components.

Production gaps. There is no per-channel quarantine-report setting in the webapp today. Channel Settings (`channel_settings_configuration_tab.tsx`) and Channel Configuration (`channel_details.tsx`) have no such field, so nothing stores Follow server setting, On, Off, or the named people. The permission that would edit that field does not exist. The nearest gate is who can open the Configuration tab (`channel_settings_modal.tsx` line 194), which is narrower than channel admin, and the System Console card is limited to system admins. The picker would use the existing channel-members API (`getChannelMembers` on `ChannelMembers`, `server/channels/api4/channel.go` line 99). The ABAC filter is the channel's existing read check, not a new attribute list. `requireChannelReadAccess` (`server/channels/api4/channel.go` line 1071) calls `EnforceChannelReadAccess`. The picker and the send-time skip use that check. They do not add an attribute catalog. Open-report replay is not an existing endpoint. `InitContentFlagging` (`server/channels/api4/content_flagging.go` lines 18 to 37) lists flag, get, remove, keep, report, and assign routes, and no route that resends open Pending or Assigned reports. The count of open reports the Save sentence describes is that same gap.

Roadmap doors:

- **Closes the door that only system admins set reviewers.** Cost: a channel admin can add a member who then receives the message.
- **Opens a per-channel override.** One channel can include its admins while the server is off, or exclude them while the server is on. Cost of not taking this door is Plan A's: the mixed server cannot make that exception.
- **Opens naming a member who is not a channel admin.** Cost of the member limit, if confirmed: a program security officer who is not a member cannot be named, and someone must add them to the channel first. The PRFAQ's "any user" door stays open until that limit is confirmed. The sketch does not close it.
- **Leaves the shared cards in place.** Notification settings, reasons, required comments, hide-while-reviewed, and the review card stay. There is still no inbox, no routing by reason, and no undo.
- **Leaves open, and does not draw:** the same items Plan A leaves open; who sees the Configuration tab (today it depends on banner, translation, shared-channel, or join/leave permission, which is narrower than "can administer the channel"); whether a system admin can fail `channel_read_access` (the enterprise rules were not in this checkout).

## Compared options

Nothing is selected. Plan A is kept here, unchanged in meaning, so a critic can score distinctness. Both sketches stay in `src/pages/prototypes/data-spillage-channel-admin-reviewers-plans-options/`. This heading does not record a choice.

## Option A

Interaction model: one server True/False, read at send time, with no per-channel choice. Channel admins are included for every channel or for none. The only per-channel fix is the existing Make channel admin action, and it adds a recipient only while the server setting is true. A save that turns the setting on sends open reports across the server. A channel cannot diverge.

### After-flow

Empty channel. The quarantine still succeeds. The reporter still gets today's confirmation. The post still follows Hide message from channel while it is being reviewed. System admins get a direct message from the Data Spillage bot. The notice names `channel id x7k2` and its Channel Configuration link opens Plan A — Channel Configuration (`plan-a-configuration`). It does not include the message, files, author, reason, team, or display name. The display name is omitted because PM has not confirmed it.

That page is the captured Channel Configuration. It has no Quarantine reports card. It shows Make channel admin on Elena Vasquez, a fictional member. A note on that page says the other fix is the server Channel admins control, and names the scene Plan A — Data Spillage Handling. Make channel admin adds a recipient only while that server setting is true. There is no way to add one person who is not a channel admin, and no way to include channel admins on one channel while leaving them off everywhere else. Plan A does not open Channel Settings.

Assumption test, on Plan A — Nobody qualifies. A person who cannot read the channel is skipped at send time. This assumption fails if a person who cannot read the channel still receives the report. That is the ABAC skip. Research says it is the plan, not today's behavior: `createContentReviewPost` still sends the direct message (research.md, Contradictions, 1).

What a save does to open reports. Channel admins starts False, and Save stays disabled until that radio changes. The sentence beside that control, visible before Save, says turning it on sends open reports server-wide. Saving a change from False to True sends the normal report for each open quarantine on the server (status Pending or Assigned) to each current channel admin who is now eligible and does not already have that report. Eligible, on an ABAC channel, means the channel's existing read check passes. That check is the planned rule, not today's delivery. Saving a change from True to False stops later reports to channel admins. Reports already delivered stay delivered. There is no undo. There is no per-channel On or Off to preserve, because Plan A has no per-channel value. The settings page does not return a count of those open reports. That count is a gap.

Precedent or novelty: the True/False pair is the control this page already uses. Enable, Same reviewers, the comment requirements, and Hide message from channel while it is being reviewed are Compass `Radio` in `webapp/channels/src/components/admin_console/boolean_setting.tsx` (lines 16 to 26 and 91 to 109) and in `content_reviewers.tsx` (lines 124 to 163). Make channel admin is the members role action at `webapp/channels/src/components/admin_console/user_grid/user_grid_role_dropdown.tsx` line 44. The new row is that same pair, in Content Reviewers, under Additional reviewers. The content-free notice is new. The closest shipped bot message to channel admins, `server/channels/app/channel_attribute_missing_notify.go`, sends the channel display name to channel admins who are in the channel. It is not a precedent for an id-only notice to system admins, and research found no screen to copy. The id-only wording is the frame's recommended answer to the open PM question, drawn so the notice can be judged. It is not confirmed.

Compass component map:

| Need | Decision | Component |
| --- | --- | --- |
| Server True/False | Step 1. The name matches the control already on this page. | `Radio` from `@mattermost/compass-ui/components/radio`. Horizontal pair, label on the left. A class on the row sets each radio to `width: auto` so the two sit on one line. That override is the admin True/False layout. |
| Additional reviewers and notification targets | Step 1. Independent options. | `Checkbox` from `@mattermost/compass-ui/components/checkbox`. |
| Reason chips | Step 1. Removable tokens. | `Chip` from `@mattermost/compass-ui/components/chip`. |
| Reviewers search | Step 1. A people field. | `Combobox` from `@mattermost/compass-ui/components/combobox`, placeholder "Start typing to search for users...". |
| Page title, cards, Save | Step 1. | `AdminConsoleHeader`, `AdminPanel`, `AdminConsoleFooter`. Sidebar is proto `AdminConsoleSidebar`. |
| Content-free notice in a direct message | Step 1. The notice is one bot post. Two candidates: `Message` from `@mattermost/compass-proto`, and `SectionNotice` from `@mattermost/compass-ui/components/section-notice`. The sketch uses `Message`. `SectionNotice` does not fit a direct message: its guideline is an in-context alert inside a settings page, an admin panel, or another content region, not a post in a conversation. The sketch uses `SectionNotice` only for the sketch note above the product and for the Saved confirmation. | `ChannelShell`, `ChannelHeader`, `Message`, and `MessageInput` from `@mattermost/compass-proto`. The notice text is paragraphs and a link inside `Message`. |
| Review card | Step 1. Not new UI. The shared scene redraws the captured card. | `Chip`, `Select`, `Button`, and `UserAvatar`. No channel-admin control is added. |

No step-4 request. The radio row's width override is the documented admin-console exception, not a new component.

Roadmap doors:

- **Closes per-channel divergence.** Cost: one channel on an otherwise collateral server cannot include its admins without including admins on every channel. While the setting is on, a channel cannot keep a technical channel admin out of its reports.
- **Closes naming a person who is not a channel admin.** Cost: a program security officer receives reports only after someone makes them a channel admin, and only while the server setting is on.
- **Opens a single switch on the page that already exists.** A collateral server leaves it off. A compartmented server turns it on once. Make channel admin stays the only per-channel lever.
- **Leaves open, and does not draw:** channel display name versus channel id (PM); a count of open reports (the sentence beside Channel admins is visible before Save, and the settings page still does not return that count); a "last changed" line (the source asks for none); a list of who was skipped and why (the masking proposal was not read); the 403 screen today's details call returns.
