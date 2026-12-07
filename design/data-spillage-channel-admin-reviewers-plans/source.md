# [AI DRAFT] Data Spillage — Channel Admins as Reviewers

**Status:** Two plans for a later decision. Nothing here is selected.  
**Grounded in:** PRFAQ v0.4 (23 Nov 2026), the current Data Spillage Handling system console, and the decisions in this design discussion.  
**Author context:** Abhijit Singh, with the working session of 7 Dec 2026.

The two plans share one recipient model. They differ in whether a channel can diverge from the server, and whether a channel can name people who are not channel admins.

---

## Shared model

Today, a quarantined post is delivered as a Data Spillage bot DM to the reviewers configured in **System Console → Site Configuration → Data Spillage Handling**:

- One reviewer list for every team, or a list per team.
- Optional additional recipients: System Administrators, Team Administrators.

That page also keeps notification settings, quarantine reasons, required comments, and **Hide message from channel while it is being reviewed**. Both plans leave those controls as they are. The review card is unchanged: the reviewer keeps or removes the message, can assign one reviewer, and can open the exposure report. There is no new inbox.

**Channel admins** means users who currently hold the channel admin role on that channel. The set is read at send time. A person made a channel admin later is included on later reports. A person removed from the role is left off later reports. A report already in their DM stays there.

### Who receives the post

Recipients are the union of:

1. The System Console reviewers for the post's team, including System Administrators and Team Administrators when those checkboxes are on.
2. The channel's current channel admins, when this feature includes them for that channel.
3. Plan B only: people named on that channel.

On a channel with a membership policy (ABAC), every person in that union must still be a member who is allowed to read the channel. Someone who fails that check is skipped for that channel. The practical test is the channel's existing access check, not a second attribute list. On a channel without a membership policy, System Console reviewers stay eligible the way they are today, including when they are not members.

### When nobody qualifies

The quarantine still succeeds. The reporter gets the same confirmation they get today. The post follows the existing hide-while-reviewed setting.

System admins get a content-free DM from the Data Spillage bot. It names the channel and links to that channel's **Channel Configuration** page in the System Console. It does not include the message, files, author, or reason. If the system admin cannot open that channel, they message a channel admin or a member and ask them to set it up.

A channel display name can identify a program. Confirm with PM whether the DM should use the display name or only the channel ID. **[VERIFY WITH PM]**

### After the recipient set changes

Saving the control that made someone newly eligible sends the normal report for each open quarantine in scope (status Pending or Assigned) to each person who is now eligible and does not already have that report.

### Out of scope for both plans

Attribute-based reviewer selection, routing by flag reason, undo of a reviewer change, an escalation role above the channel admin, a cross-channel flagged-post inbox, and AI flagging before a post is delivered. Direct messages and group messages stay as they are: quarantine is evaluated per team, and those conversations have no team.

---

## Plan A — Server setting only

Drop the per-channel Channel admins switch and the per-channel named list.

### What we build

One new control on **Data Spillage Handling**, in the Content Reviewers section, using the same True / False radios as the rest of that page.

**Channel admins**  
Help: "When true, the current channel admins of a channel receive quarantined message reports for that channel, in addition to the reviewers above. When false, only the reviewers above receive them."

Default: **False**.

There is no control in Channel Settings and no new section on System Console → Channel Configuration. The content-free DM links to the existing Channel Configuration page so a system admin can use **Make Channel Admin**. That action adds a recipient only while Channel admins is true.

### Behavior

| Server setting | Who is added |
| --- | --- |
| False | Nobody beyond the System Console reviewers. |
| True | Every current channel admin of the channel where the post was quarantined. |

The ABAC filter from the shared model applies on top. Turning the setting from False to True sends open reports, across the server, to channel admins who are now eligible and do not already have them. Turning it from True to False stops later reports to channel admins. Reports already delivered stay delivered.

### Empty channel, Plan A

The system admin's fixes are:

- Turn **Channel admins** on for the whole server, or
- While it is already on, make an eligible member a channel admin, or
- Message a channel admin or a member.

There is no way to add one person on one channel, and no way to include channel admins on one channel while leaving them off everywhere else.

### What this plan accepts

- A compartmented server turns the setting on once. Channel admins inside each channel receive that channel's reports. Central reviewers who cannot read an ABAC channel are skipped.
- A collateral server leaves the setting off. The activity security manager path stays the System Console reviewer list.
- A program security officer who is not a channel admin receives reports only after someone makes them a channel admin, and only while the server setting is on.
- One SAP channel on an otherwise collateral server cannot include its admins without including admins on every channel.
- While the setting is on, a channel cannot keep a technical channel admin out of its spills.

---

## Plan B — Server default, per-channel override, named people

Keep both channel controls.

### What we build

**1. System Console → Data Spillage Handling**

The same **Channel admins** True / False control as Plan A. It is the live default, not a one-time apply and not a force.

Help: "When true, channel admins receive quarantined message reports unless a channel turns them off. When false, they receive them only where a channel turns them on. Channels that have not chosen follow this setting."

Default: **False**. Changing it updates every channel that is still following the server. It does not overwrite a channel that has its own On or Off.

**2. The same block in two places**

- Channel Settings → Configuration, with Channel Banner and Join/Leave messages. Shown to people who can administer the channel, when Data Spillage Handling is enabled.
- System Console → Channel Configuration, as its own panel. It shows no post content. A system admin who can open the channel uses it here. A system admin who cannot open the channel messages a channel admin or a member.

**Quarantine reports**

*Channel admins*

- **Follow server setting** (default for every channel)
- **On**
- **Off**

The current server value is stated next to **Follow server setting**, for example "Server setting is off."

*Additional people*

A member picker. People added here receive reports for this channel in addition to the System Console reviewers and, when included, the channel admins. They stay until removed. On an ABAC channel the picker offers only members who are allowed to read the channel. On any other channel the picker offers channel members.

**[OPEN]** The PRFAQ allowed any user on a non-ABAC channel. This plan limits the picker to members so a named reviewer can already see the channel. Confirm before build.

### Behavior

| Server setting | Channel choice | Channel admins included |
| --- | --- | --- |
| False | Follow server setting | No |
| False | On | Yes |
| False | Off | No |
| True | Follow server setting | Yes |
| True | On | Yes |
| True | Off | No |

Named people are included either way. The ABAC filter applies to the whole union.

Saving a channel's Quarantine reports block sends open reports for that channel to people who are now eligible and do not already have them. Saving the server setting does the same for open reports in channels that follow the server.

### Empty channel, Plan B

The content-free DM links to that channel's Channel Configuration page. From there the system admin can turn Channel admins on for that channel, or name a person, without turning channel admins on for the server. If they cannot open the page, they message a channel admin or a member, who uses Channel Settings.

### What this plan accepts

- The compartmented server and the collateral server work the same way as Plan A when every channel follows the server.
- One channel can include its admins while the server is off, or exclude them while the server is on.
- A program security officer who is a member and not a channel admin can be named on that channel.
- The channel UI is a three-way choice plus a picker, in Channel Settings and on the system console channel page.

---

## Side by side

| | Plan A | Plan B |
| --- | --- | --- |
| New system console control | Channel admins, True / False, default False | Same control, as the live default |
| Channel Settings | No change | Quarantine reports: Follow server / On / Off, plus Additional people |
| System console channel page | Existing members list only | Same Quarantine reports panel, no post content |
| Who can be added beyond channel admins | Nobody. Make them a channel admin. | Named channel members |
| One channel diverges from the server | No | Yes |
| Open reports after a save | Server-wide when the server setting turns admins on | That channel when its settings change. Server-wide only for channels following the server. |
| Fix for one ABAC channel with no eligible reviewer | Turn channel admins on for every channel, or make someone a channel admin while the setting is already on | Turn it on for that channel, or name a member |

## Decision still open

Choose Plan A or Plan B. The shared model above is the same either way.
