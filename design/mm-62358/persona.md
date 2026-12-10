# Persona: mm-62358, round 1

## persona.jake-reynolds.md

# Persona

One sample is `rounds/1/persona.jake-reynolds.md`. Findings are synthetic. This is not customer evidence.

persona: jake-reynolds
completed: true
blocker: false

## Attempt

I need one category for a set of mission channels, set once, so every member of those channels sees the same group. I walked that as the team admin, then checked the member, the system admin, and promote.

Team admin, CHANNELS menu. Create Managed Category opens an empty form, and Create stays off until there is a name and at least one channel. I named it Customer launch reviews and added Town Square, Off-Topic, and Launch pad. The note says everyone in those channels will see them here and cannot drag them out. Create is available. While it saves, Create shows a spinner and stays disabled. I can still cancel.

New channel. Create a new channel has Weekly status pointed at Customer launch reviews. Create channel is available, so the new channel goes into that same category. Channel settings does the same for a channel that already exists: Roadmap is set to Customer launch reviews, the bar says there are unsaved changes, and Save is there.

Member. Marco did not create the category. Customer launch reviews is at the top of his sidebar with a folder mark, and Launch pad is in it. Favorite and Move to are off. The row says channels in managed categories cannot be favorited, and they cannot be moved from here. His own Design notes category is still on the sidebar.

System admin. That folder has a menu: Rename Category, Add Channels, Remove Channels. Rename to Launch program lists the channels he can see, and it warns that a channel he has not joined keeps the old name, so a member in both can see two categories. Add can put Roadmap in. Remove can take Off-Topic out. The copy says people are not removed from the channel, and if every channel he can see is removed, the category leaves his sidebar.

Promote. On Project Orion, Promote to Managed Category. Roadmap and Incident room are moving. Budget stays, with "An access policy denies changing this channel." Aiko Tan stays as a direct message. Design sync stays as a group message. Promote is available.

A channel admin, and an admin from another team, do not get Create Managed Category or Promote on that menu. They get the personal category actions only.

I got the category created, an existing channel and a new channel assigned, a member looking at the shared group and unable to pull a channel out, a system admin able to change it from the sidebar, and a promote that leaves the policy-blocked channel and the direct messages behind.

## Friction

Managed is the word on the control. I came looking for a default category for the team. Create New Category sits on the same menu and only rearranges my own sidebar. Easy to stop on that one and think the operators already have it.

After I create the folder, the team-admin header on Customer launch reviews has no menu. The dialog told me a later change is Managed category in Channel Settings. That control is on the channel-settings scene, not on my header. The system admin has Rename, Add, and Remove on the folder. I can finish a correction in that role. I would not want to learn, in the field, that the person who set this cannot take a channel back from the folder itself.

The error says "Launch pad is unchanged. Choose Create to try again." It does not say what failed. Create stays available, so I am not stuck. I still do not know whether to drop Launch pad.

Rename can split one category into two for a member who is in a channel the admin has not joined. The dialog says so, under the list. On a restricted team that is a real way to brief the wrong set. I want that called out before the rename is the obvious next click.

Nothing on these screens shows a certification, an audit line, or that this holds on a slow link. I can still do the task. I am not treating this prototype as an IL4 or Zero Trust claim.

## persona.sam-mitchell.md

# Persona

Synthetic FY26 walkthrough for `sam-mitchell`. This is not a customer record.

persona: sam-mitchell
completed: false
blocker: true

## Attempt

I walked the task as the person who has to account for a sidebar change before I will call it done.

As a team admin I opened the CHANNELS menu. Create Managed Category is there, beside Create New Category. With the name and the channel list empty, Create stays disabled. I named the category Customer launch reviews and assigned Town Square, Off-Topic, and Launch pad. The dialog states that everyone in those channels will see them in this category and cannot drag them out, and that a later change is Managed category in Channel Settings. I can press Create.

The member who did not create the category sees Customer launch reviews with Launch pad, Off-Topic, and Town Square. On Launch pad, Favorite and Move to are unavailable, and the text says why, including the pointer to Channel Settings. Incident room and Budget are absent from that sidebar.

Assigning a new channel is where I stop. Create a new channel has Weekly status, with Managed category set to Customer launch reviews. That form does not state who will see the channel in the category, or that those people cannot drag it out. Channel Settings, which the other dialogs name as the later change, is the same kind of form: Roadmap is set to Customer launch reviews, and the status line is "You have unsaved changes." The member sidebar I was given still shows Launch pad, Off-Topic, and Town Square under Customer launch reviews. Weekly status is only the value on the create-channel form. I will not mark the new channel assigned, and I will not mark the member as seeing both channels.

As a system admin I can change the category from the channels view. The managed header menu is Rename Category, Add Channels, and Remove Channels. Rename lists Launch pad, Off-Topic, and Town Square under Channels you can see, and states that a channel I have not joined keeps its current name, so a member in both can see two categories. Add names Roadmap and states that everyone in that channel will see it in the category and cannot drag it out. Remove has Off-Topic checked and states that everyone in a removed channel sees it leave and return to their own sidebar, that nobody is removed from the channel, and that removing every channel I can see takes the category off my sidebar.

Promote, for a team admin, is on Project Orion. The confirm dialog lists Roadmap and Incident room as Moving. Budget, Aiko Tan, and Design sync stay in Project Orion. Budget reads "An access policy denies changing this channel." Aiko Tan reads Direct message. Design sync reads Group message. The dialog states that everyone in the moving channels will see them in the category and cannot drag them out, and that a name already used by a managed category adds these channels to that category. A channel admin's Project Orion menu, and a team admin of another team on that same menu, offer Create New Category and leave out Promote and Create Managed Category. The team admin's managed header has no manage menu.

## Friction

The new-channel write is the block. Create, Add, Promote, and Remove name who is affected before the button. Create a new channel and Channel Settings do not. The member view shows the three channels from Create. Weekly status never appears there, so the line "an existing channel and a new channel, and the member sees both" stays open.

The failed create says "Launch pad is unchanged. Choose Create to try again." It does not say whether Town Square and Off-Topic were written. Create, Promote, Add, Remove, and Rename show the channels on the dialog and give me no record of who committed the change.

Rename is a change I can make. The dialog limits it to the channels I can see. A member who is also in a channel I have not joined can see two categories. I can rename those visible channels. I cannot attest one category name for every member of the set.

Budget stays on promote, which is the right result for a denial. The row names "an access policy" and does not name the policy.

I confirmed Promote as a team admin. The system admin screen I used opens the managed category menu. Promote on that admin's personal category was not on the screen I had, so the second role named for promote is unverified.
