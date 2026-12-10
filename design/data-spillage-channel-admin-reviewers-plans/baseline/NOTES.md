# Baseline captured from the running product

These screens are the current Data Spillage Handling UI. Both plans add to them. The review card does not change.

Server path only. No credentials.

## Data Spillage Handling

Route: System Console → Site Configuration → Data Spillage Handling (`/admin_console/site_config/data_spillage`).

Screenshot: `baseline/data-spillage-handling.png`.

The page title is **Data Spillage Handling**. One Save button sits at the bottom left and is disabled until something changes.

**Enable Data Spillage Handling** — True / False radios on the same row as the label. On this server, True.

**Content Reviewers** card. Help: "Define who should review content in your environment."

- **Same reviewers for all teams:** True / False. On this server, True.
- **Reviewers:** a user search field, placeholder "Start typing to search for users..."
- **Additional reviewers:** checkboxes, not radios. **System Administrators** and **Team Administrators** are both checked. Help: "If enabled, system administrators will be sent quarantined posts for review from every team that they are a part of. Team administrators will only be sent quarantined posts for review from their respective teams."

**Notification Settings** card. Help: "Choose who receives notifications from the System bot when content is quarantined and reviewed." Checkboxes:

- Notify when content is quarantined — Reviewer(s) checked, Author unchecked
- Notify when a reviewer is assigned — Reviewer(s) checked
- Notify when content is removed — Reviewer(s), Author, Reporter checked
- Notify when quarantine is dismissed — Reviewer(s) and Reporter checked, Author unchecked

**Additional Settings** card. Help: "Configure how you want the quarantine to behave."

- **Reasons for quarantine** — removable chips: Inappropriate content, Sensitive data, Security concern, Harassment or abuse, Spam or phishing
- **Require reporters to add comment** — True / False. True.
- **Require reviewers to add comment** — True / False. True.
- **Hide message from channel while it is being reviewed** — True / False. True. The label wraps to two lines. Radios stay on the first line, to the right.

True / False radios are a horizontal pair to the right of the label, inside the white card. Plan A and Plan B add **Channel admins** in Content Reviewers, using that same radio pair. Default False. Do not restyle the other controls.

The bot that delivers reports is still named **content-review** on this server.

## Quarantine report

Direct message with **content-review**. Screenshots: `baseline/quarantine-dm.png` (center and thread) and `baseline/review-card-rhs.png` (thread only).

Center card, short mode, red bar on the left:

- Title: **@admin submitted a message for review**
- Status chip: Pending
- Reason chip
- Message preview: author, date, body, "Originally posted in ~channel"
- Reviewer: Unassigned dropdown
- **View details** primary button

Thread (full card), opened from View details:

- Status, Reason, Message
- Post ID
- Reviewer dropdown
- Quarantined by, Quarantined at, Comment
- Channel, Team
- Posted by, Posted at
- Exposure report — **Download exposure report**
- Report — **Download Report**
- Actions — **Remove message** (destructive), **Keep message**
- Reply box under the card

Both plans leave this card as it is.

## Channel Settings → Configuration

Screenshot: `baseline/channel-settings-configuration.png`.

Modal title **Channel Settings**. Left tabs: **Info**, **Configuration**. Configuration contains:

- **Channel Banner** — switch. Banner text, Attributes, Banner color, Preview.
- **Join/Leave System Messages** — switch, with its help under the label.

Plan B adds **Quarantine reports** in this tab, with the banner and join/leave blocks. Plan A does not open this modal.

## System Console → Channel Configuration

Route: `/admin_console/user_management/channels/:channel_id`. Screenshot: `baseline/channel-configuration.png` (profile and access sections; the member rows are omitted from the file).

Page title **Channel Configuration**. White cards, in order:

- **Channel Profile** — name, team, Archive Channel
- **Advanced Access Control** — permissions grid, Guests and Members columns
- **Channel Management** — Sync Group Members switch; Public channel or private channel switch; Enable attribute based channel access switch (disabled on Town Square, the default channel)
- **Groups** — Add Group
- **Members** — Add Members, search, name and role list

Plan B adds a **Quarantine reports** card on this page. It shows no post content. Plan A leaves this page as it is, and the empty-channel DM links here so a system admin can use **Make Channel Admin** from the members list.
