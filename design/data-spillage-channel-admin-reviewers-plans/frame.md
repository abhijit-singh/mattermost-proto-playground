---
prototype: scenes
risk_flags:
  - admin_console
  - permissions_or_security_copy
approval_required: designer
---

# Frame

## Problem

A quarantined post is delivered today as a direct message from the content-review bot to the reviewers configured in System Console → Site Configuration → Data Spillage Handling. That list is one set for every team, or a set per team, plus optional System Administrators and Team Administrators. Channel admins of the channel where the post was quarantined are not added because they hold that role.

On a channel with a membership policy (ABAC), a configured reviewer who cannot read the channel is skipped. When nobody in the recipient set can read the channel, the quarantine still succeeds and the reporter still gets today's confirmation, and no one who can act on that channel is told in a way that withholds the message. There is no content-free notice, and there is no per-channel way to include the people who already administer the channel.

Two plans share that recipient model. Neither is selected. Plan A adds one server True/False control. Plan B uses the same control as a live default and lets a channel follow it, turn channel admins on, turn them off, or name additional members. The review card stays as it is. There is no new inbox.

## Outcome

outcome_headline: "[INFERRED] Current channel admins of a channel receive quarantined message reports for that channel, in addition to the configured reviewers."

measure: For a quarantined post, recipients are the System Console reviewers for that post's team (including System Administrators and Team Administrators when those checkboxes are on), plus the channel's current channel admins when the chosen plan includes them for that channel, plus named people in Plan B only. On an ABAC channel, a person in that union who fails the channel's existing access check is skipped. A save that makes someone newly eligible sends each open quarantine (Pending or Assigned) they do not already have. When nobody qualifies, the quarantine still succeeds, the reporter gets today's confirmation, the post follows Hide message from channel while it is being reviewed, and system admins get a content-free DM that names the channel and links to its Channel Configuration page, with no message, files, author, or reason.

customer_words: none. The source does not record any.

decider: Cursor Agent

lighthouse_name: GAP (owner)

verified: GAP (owner)

## Users

"[INFERRED] System Console reviewers, System Administrators, Team Administrators, channel admins, and a program security officer"

- System Console reviewers: the people on the Data Spillage Handling reviewer list, one list for all teams or a list per team.
- System Administrators and Team Administrators: additional recipients when those checkboxes are on. System administrators receive quarantined posts for every team they belong to. Team administrators receive them for their own teams.
- Channel admins: users who hold the channel admin role on that channel at send time. A person given the role later is included on later reports. A person removed from the role is left off later reports. A report already in their DM stays there.
- A program security officer: under Plan A, receives reports only after someone makes them a channel admin, and only while the server setting is on. Under Plan B, a program security officer who is a member and not a channel admin can be named on that channel.
- A system admin who cannot open the channel: when nobody qualifies, they get the content-free DM and either use Channel Configuration or ask a channel admin or a member to set it up.

## Ships today

Citations are `path:line` in the mattermost webapp. The internal-product-knowledge sibling was not present, so Seeds were not searched.

**Data Spillage Handling.** Route `site_config/data_spillage`, sidebar title at `webapp/channels/src/components/admin_console/admin_definition.tsx:4244-4258`. The page is `ContentFlaggingSettings` in `webapp/channels/src/components/admin_console/content_flagging/content_flagging_settings.tsx:175-242`.

- Title "Data Spillage Handling" at `content_flagging_settings.tsx:179-183`.
- Enable Data Spillage Handling, True/False, at `content_flagging_settings.tsx:192-204`. The pair is Compass `Radio` inside `BooleanRadioGroup` at `webapp/channels/src/components/admin_console/boolean_setting.tsx:16-26` and `boolean_setting.tsx:91-109`.
- Content Reviewers card at `webapp/channels/src/components/admin_console/content_flagging/content_reviewers/content_reviewers.tsx:117-262`. Same reviewers for all teams, True/False, at `content_reviewers.tsx:124-163`. Reviewers search at `content_reviewers.tsx:166-188`, placeholder "Start typing to search for users..." at `webapp/channels/src/components/admin_console/content_flagging/user_multiselector/user_multiselector.tsx:225`. Additional reviewers checkboxes for System Administrators and Team Administrators at `content_reviewers.tsx:210-258`.
- Notification Settings card at `webapp/channels/src/components/admin_console/content_flagging/notificatin_settings/notification_settings.tsx:82-88`, with the four checkbox rows from `notification_settings.tsx:90-253`.
- Additional Settings card at `webapp/channels/src/components/admin_console/content_flagging/additional_settings/additional_settings.tsx:105-110`. Reason chips at `additional_settings.tsx:112-141`. Require reporters to add comment and Require reviewers to add comment at `additional_settings.tsx:144-228`. Hide message from channel while it is being reviewed at `additional_settings.tsx:230-234`.
- One Save at `content_flagging_settings.tsx:234-241` (`SaveChangesPanel`). It stays disabled until a setting changes (`saveNeeded` at `content_flagging_settings.tsx:60`).

The same file can also render a delivery-tracking section when that feature flag is on (`content_flagging_settings.tsx:224-230`). The captured page does not show it. Neither plan changes it.

**Quarantine report.** `webapp/channels/src/components/post_view/data_spillage_report/data_spillage_report.tsx:32-56` sets short mode (status, reason, message preview, reviewer) and full mode (those plus post id, reviewer, quarantined by/at, comment, channel, team, posted by/at). The title is "{user} submitted a message for review" at `data_spillage_report.tsx:109-114`. The center card's View details button is `webapp/channels/src/components/post_view/data_spillage_report/data_spillage_footer/data_spillage_footer.tsx:32-42` and opens the thread. The thread card adds Download exposure report (`data_spillage_exposure_report.tsx:107-110`), Download Report (`data_spillage_download_report.tsx:109`), and Remove message / Keep message (`data_spillage_actions.tsx:63-86`). The bot username on this server is still content-review (`webapp/platform/types/src/bots.ts:14-16` names that protected bot). Both plans leave this card as it is. The content-free DM does not exist in this code.

**Channel Settings → Configuration.** Modal title "Channel Settings" at `webapp/channels/src/components/channel_settings_modal/channel_settings_modal.tsx:567-570`, hosted in `GenericModal` at `channel_settings_modal.tsx:535-552`. The Configuration tab sits with Info at `channel_settings_modal.tsx:276-302`. The tab body is `webapp/channels/src/components/channel_settings_modal/channel_settings_configuration_tab.tsx:110`. On the captured Town Square modal it contains Channel Banner (`channel_settings_configuration_tab.tsx:964-978`, label at `1135-1138`) and Join/Leave System Messages (`channel_settings_configuration_tab.tsx:1078-1091`, label at `420`). The tab is shown when the person can manage the banner, translation, shared channels, or join/leave messages (`channel_settings_modal.tsx:194`). Plan A does not open this modal. Plan B adds Quarantine reports in this tab.

**System Console → Channel Configuration.** Route `user_management/channels/:channel_id` at `admin_definition.tsx:532-539`. Page title at `webapp/channels/src/components/admin_console/team_channel_settings/channel/details/channel_details.tsx:1565-1577`. White cards, in order: Channel Profile (`channel_profile.tsx:55-59`, mounted at `channel_details.tsx:1581`), Advanced Access Control (`channel_moderation.tsx:239-243`, mounted at `channel_details.tsx:1461-1470`), Channel Management including Enable attribute based channel access (`channel_modes.tsx:193-198` and `channel_modes.tsx:166-188`, mounted at `channel_details.tsx:1503`), Groups (`channel_groups.tsx:33-38`, mounted at `channel_details.tsx:1538-1549`), Members (`channel_members.tsx:234-238`, mounted at `channel_details.tsx:1552-1561`). Make Channel Admin is the members role action at `webapp/channels/src/components/admin_console/user_grid/user_grid_role_dropdown.tsx:44`. The captured file omits the member rows. Plan A leaves this page as it is and links the empty-channel DM here so a system admin can use Make Channel Admin. Plan B adds its own Quarantine reports card, with no post content.

## Baseline map

Captured from the running product under `design/data-spillage-channel-admin-reviewers-plans/baseline/`. Entry points below are the ones those screens show.

| Screen | Entry | What is on it today | What the plans add |
| --- | --- | --- | --- |
| Data Spillage Handling | System Console → Site Configuration → Data Spillage Handling. `baseline/data-spillage-handling.png` | Title "Data Spillage Handling". Enable is True/False radios on one row (True on this server). Content Reviewers card: "Same reviewers for all teams" True/False (True), Reviewers search "Start typing to search for users...", Additional reviewers checkboxes for System Administrators and Team Administrators (both checked), with the existing help under them. Notification Settings checkboxes. Additional Settings: removable reason chips (Inappropriate content, Sensitive data, Security concern, Harassment or abuse, Spam or phishing), Require reporters to add comment True/False (True), Require reviewers to add comment True/False (True), Hide message from channel while it is being reviewed True/False (True; the label wraps, radios stay on the first line). One Save at the bottom left, disabled until something changes. True/False radios are a horizontal pair to the right of the label, inside the white card. | Both plans add **Channel admins** True/False in Content Reviewers, default False, in that same radio pair. Plan A help: current channel admins receive reports in addition to the reviewers above. Plan B help: the control is the live default for channels that have not chosen. Notification settings, reasons, required comments, and hide-while-reviewed stay as they are. |
| Quarantine DM, short card | DM with the bot still named content-review. `baseline/quarantine-dm.png` | Center card, red bar on the left. Title "@admin submitted a message for review". Status Pending, reason chip, message preview (author, date, body, "Originally posted in ~channel"), Reviewer Unassigned dropdown, View details. | Unchanged in both plans. |
| Quarantine DM, full card | Thread opened from View details. `baseline/quarantine-dm.png` and `baseline/review-card-rhs.png` | Status, Reason, Message, Post ID, Reviewer dropdown, Quarantined by, Quarantined at, Comment, Channel, Team, Posted by, Posted at, Download exposure report, Download Report, Remove message, Keep message. Reply box under the card. | Unchanged in both plans. |
| Content-free DM | Does not exist on these screens | No DM that withholds the message, files, author, and reason. | Both plans add one, from the Data Spillage bot, only when nobody qualifies. It names the channel and links to that channel's Channel Configuration page. Display name versus channel ID is open below. |
| Channel Settings | Modal on the channel. `baseline/channel-settings-configuration.png` | Title "Channel Settings". Tabs Info and Configuration. Configuration contains Channel Banner (switch, banner text, attributes, color, preview) and Join/Leave System Messages (switch and help). | Plan A does not open this modal. Plan B adds Quarantine reports in this tab, beside the banner and join/leave blocks, shown to people who can administer the channel when Data Spillage Handling is enabled. Channel admins: Follow server setting (default), On, Off, with the current server value stated next to Follow server setting. Additional people: a member picker. |
| Channel Configuration | System Console → User Management → Channels → a channel. `baseline/channel-configuration.png` | Title "Channel Configuration". White cards: Channel Profile (name, team, Archive Channel), Advanced Access Control (Guests and Members), Channel Management (Sync Group Members, public or private, Enable attribute based channel access — disabled on Town Square), Groups, Members. Member rows are omitted from the capture. | Plan A leaves the page as it is. The empty-channel DM links here for Make Channel Admin, which adds a recipient only while Channel admins is true. Plan B adds a Quarantine reports card with the same Follow server / On / Off choice and member picker, and no post content. |

Shared behavior, so the later scenes can show it on these screens:

- Recipients are the union of the System Console reviewers, the channel's current channel admins when the feature includes them, and, in Plan B only, people named on that channel.
- On an ABAC channel, every person in that union must still be a member allowed to read the channel. The check is the channel's existing access check. On a channel without a membership policy, System Console reviewers stay eligible the way they are today, including when they are not members.
- Turning inclusion on sends open reports (Pending or Assigned) to people who are now eligible and do not already have them. Plan A does that server-wide. Plan B does it for that channel when its block is saved, and server-wide only for channels still following the server.
- Direct messages and group messages stay as they are. Quarantine is evaluated per team, and those conversations have no team.

| | Plan A | Plan B |
| --- | --- | --- |
| New system console control | Channel admins, True/False, default False | The same control, as the live default. It does not overwrite a channel that has its own On or Off. |
| Channel Settings | No change | Quarantine reports: Follow server / On / Off, plus Additional people |
| System console channel page | Existing members list only | The same Quarantine reports panel, no post content |
| Who can be added beyond channel admins | Nobody. Make them a channel admin. | Named channel members |
| One channel diverges from the server | No | Yes |
| Open reports after a save | Server-wide when the server setting turns admins on | That channel when its settings change. Server-wide only for channels following the server. |
| Fix for one ABAC channel with no eligible reviewer | Turn channel admins on for every channel, or make someone a channel admin while the setting is already on | Turn it on for that channel, or name a member |

## Compass components

Looked up in compass-design guidelines and `packages/compass-ui`. The playground's installed `@mattermost/compass-ui` package was not in `node_modules`; the sibling package source is the API. No new component is required.

| Job | Component | Where it already ships, or why it fits |
| --- | --- | --- |
| True/False, and Plan B's Follow server / On / Off | `Radio` from `@mattermost/compass-ui/components/radio` | Already the Enable pair (`boolean_setting.tsx:8`), Same reviewers (`content_reviewers.tsx:7`), and the comment and hide pairs (`additional_settings.tsx:9`). Guideline: one choice from a small set, always one selected. Admin True/False stays a horizontal pair to the right of the label. Follow server / On / Off is three radios; the current server value is stated next to Follow server setting. |
| Additional reviewers and notification targets | `Checkbox` from `@mattermost/compass-ui/components/checkbox` | The page uses webapp `CheckboxSetting` today (`content_reviewers.tsx:220`, `notification_settings.tsx:100`). Those rows are independent. A scene that redraws them uses Compass `Checkbox`. The new Channel admins control is a radio pair, matching the other True/False rows. |
| Channel Banner and Join/Leave | `Switch` from `@mattermost/compass-ui/components/switch` | Already in `channel_settings_configuration_tab.tsx:11`, used at `966` and `1079`. Plan B adds a block beside them. |
| Reviewers search, and Plan B's Additional people | `Combobox` from `@mattermost/compass-ui/components/combobox` | Today's search is webapp `UserSelector` (`user_multiselector.tsx:225`). The Combobox guideline's people options are the prototype picker. On an ABAC channel the options are members allowed to read the channel. On any other channel, Plan B offers channel members. |
| Reason chips, status chip, reason chip on the card | `Chip` from `@mattermost/compass-ui/components/chip` | Reasons today are a creatable multi-select (`additional_settings.tsx:122`). The card's status and reason chips stay in the existing report. Redraws use Compass `Chip`. |
| Save, View details, Remove message, Keep message, downloads | `Button` from `@mattermost/compass-ui/components/button` | View details is already Compass `Button` `emphasis="primary"` `size="small"` (`data_spillage_footer.tsx:32-36`). Remove message is `destructive` (`data_spillage_actions.tsx:63-68`). Keep message is `emphasis="tertiary"` (`data_spillage_actions.tsx:75-79`). One primary button per view. |
| Channel Settings modal | Product stays on `GenericModal` (`channel_settings_modal.tsx:14`, `535`). Prototype scenes may use Compass `Modal` from `@mattermost/compass-ui/components/modal`. | Plan B fills the existing Configuration tab. It does not add a modal. |
| Reviewer dropdown on the card | `Select` from `@mattermost/compass-ui/components/select` | The Unassigned dropdown stays on the unchanged card. |
| System Console shell and the DM shell in a scene | `AdminConsoleSidebar` and `ChannelShell` from `@mattermost/compass-proto` | Prototype chrome only. The product admin console and channel view do not import compass-proto. |

## Assumptions

- Channel admin means the channel admin role on that channel, read at send time. Role changes apply to later reports. Delivered reports stay in the DM.
- The ABAC filter is the channel's existing access check. It is not a second attribute list, and it applies to the whole union.
- On a channel with no membership policy, System Console reviewers stay eligible when they are not members. That is today's rule.
- Default for the new Channel admins control is False in both plans.
- Plan B's server control is the live default. Saving it updates channels that are still on Follow server setting. It does not overwrite a channel set to On or Off.
- Named people in Plan B stay until removed. The picker on an ABAC channel offers only members allowed to read the channel.
- Both plans leave notification settings, quarantine reasons, required comments, hide-while-reviewed, and the review card as they are. There is no new inbox, no attribute-based reviewer selection, no routing by reason, no undo of a reviewer change, no escalation role above channel admin, and no cross-channel flagged-post inbox.
- Direct messages and group messages stay out of scope.
- The captured bot is still named content-review. Copy in the source says "Data Spillage bot" for the content-free DM. The scenes should keep the bot the product uses until someone renames it.
- The delivery-tracking block in `content_flagging_settings.tsx:224-230` is absent from the capture and from both plans.
- The Town Square Channel Settings capture shows Info and Configuration. The modal code also has Membership Policy, Permissions Policy, and Archive when that channel is eligible (`channel_settings_modal.tsx:283-302`). Plan B still lands in Configuration.
- Enable attribute based channel access is disabled on Town Square (`channel_modes.tsx:174`). The captured channel is Town Square.
- internal-product-knowledge was not searched. Prior Seeds, if any, are for the research stage when that sibling is present.
- Size stays large. Triage left novelty and interaction depth unknown and a "setting" keyword would have scored small. The code contradicts that keyword: the work sits on three existing surfaces, and Plan B is a second interaction model (a three-way choice plus a picker) whose save sends open reports. Novelty: medium. The controls are new, the screens are not. Interaction depth: medium. Plan A is one radio. Plan B is a default plus a per-channel override. Prior art: unknown, for research.

## Risk

`admin_console` (1). Both plans add a control on Data Spillage Handling. Plan B also adds a card on System Console Channel Configuration.

`permissions_or_security_copy` (2). The UI states who receives a quarantined post, including the message, and who is skipped when they cannot read an ABAC channel. The content-free DM exists so a system admin who cannot open the channel does not see the message, files, author, or reason. Compliance is already on.

Score 3. Approval required: designer.

Flags considered and left off, because the source and the screens do not ask for them:

- `destructive_action`. Remove message and Keep message are already on the card. Both plans leave that card unchanged.
- `new_pattern` and `new_component_request`. The new controls are Radio, and in Plan B a Combobox. Both have guidelines.
- `touches_global_chrome`. No change to the sidebar, global header, or composer. The report stays a bot DM.
- `mobile`. The captured screens are the desktop system console, the desktop channel modal, and the desktop DM.
- `copy_only`. The change adds controls and a recipient rule.

## Open questions

1. **Content-free DM: channel display name or channel ID.** [VERIFY WITH PM] A display name can identify a program. The DM is sent to system admins who may not be allowed to read the channel, and it must not include the message, files, author, or reason. Recommended answer: use the channel ID only, and keep the link to that channel's Channel Configuration page. Confirm with PM before build.

2. **Must named people on a non-ABAC channel already be members?** [OPEN] The PRFAQ allowed any user on a non-ABAC channel. Plan B limits the picker to members so a named reviewer can already see the channel. Recommended answer: keep the member limit. A named person receives the report, which contains the message. System Console reviewers who are not members stay eligible on non-ABAC channels through the existing reviewer list. Confirm before build.

3. **Plan A or Plan B.** The source says choose one. The shared model is the same either way. Recommended answer: this frame does not select. Explore sketches both on the screens above.
