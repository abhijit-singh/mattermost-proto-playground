# Option sketches — channel admins as reviewers

Explore sketches for two plans. Nothing is selected.

Redraw the captured Data Spillage Handling page, Channel Settings Configuration tab, System Console Channel Configuration cards, and the quarantine review card. Do not redesign cards that already exist. Add only the control each plan adds.

Sample people: admin, Elena Vasquez, and Jonah Hale. Use avatars from `src/assets/avatars/` when a component takes a photo. Do not copy member names from a test server.

## Plan A

1. Data Spillage Handling, plus a Channel admins True/False row under Additional reviewers. Default False. Help: "When true, the current channel admins of a channel receive quarantined message reports for that channel, in addition to the reviewers above. When false, only the reviewers above receive them." The radio works. Leave the captured values in place. Save stays disabled until the new radio changes. No Channel Settings scene.

2. A content-free direct message from the Data Spillage bot. It names the channel by id only (channel id x7k2) and links to that channel's Channel Configuration page. It does not include the message, files, author, reason, team, or display name. A line on the scene says the display name is not used because PM has not confirmed it.

## Plan B

1. The same Data Spillage Handling page. Channel admins help: "When true, channel admins receive quarantined message reports unless a channel turns them off. When false, they receive them only where a channel turns them on. Channels that have not chosen follow this setting." Default False. A line under the help says channels that have not chosen follow this setting, and saving it does not overwrite a channel that has its own On or Off.

2. Channel Settings, Configuration tab, with Channel Banner and Join/Leave System Messages still there. Add Quarantine reports: Channel admins is Follow server setting (default), On, or Off. Next to Follow server setting, "Server setting is off." Additional people is a member picker of Elena Vasquez and Jonah Hale. Help says they receive reports for this channel in addition to the System Console reviewers and, when included, the channel admins. On an ABAC channel the picker would offer only members allowed to read the channel. A caption states that the PRFAQ allowed any user on a non-ABAC channel, this sketch limits the picker to members, and that is not confirmed.

3. System Console Channel Configuration, with the captured cards, plus the same Quarantine reports card. No post content. Do not draw the members table with real people. A sample role control labeled Make channel admin shows Plan A's only per-channel fix, and on this page it is not the way to add a named reviewer.

4. The same content-free direct message. The scene says the system admin can turn Channel admins on for this channel, or name a member, from Channel Configuration, without turning the server setting on.

## Review card

The captured short card and the full thread card stay as they are. Bot label on this card: content-review. Do not add channel-admin controls to this card.

Skipping a reviewer who cannot read an ABAC channel is the planned rule, not today's behavior. Today the direct message is still sent and the details call returns 403. Do not draw that error screen.
