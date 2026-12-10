# Options

explorer_pick: A

A is the pick. A team admin names one managed category and assigns the channels they can already see from the category menu. A system admin renames, adds, or removes from that category's header in the channels view. B and C are the other interaction models.

The product word is "managed category", which is the field label and the wording in the shipped move and favorite messages. The issue's "team-wide" is the same category. These options do not add a second type, and they do not rename the shipped field.

Shared facts the three options rely on:

- A managed category is the name stored on each channel. The sidebar builds one group per name from channels the viewer has joined (`server/channels/app/channel_category.go:349`). There is no category record to create.
- Setting or clearing the name is one channel patch, `managed_category_name`, and it requires `manage_channel_roles` (`server/channels/api4/channel.go:699`, `server/channels/app/channel_category.go:266`). Several channels means several patches. That missing bulk call is a production gap in every option.
- The client already resolves that permission with `haveIChannelPermission`, including a team-role grant, and returns false when an access policy denies channel management (`webapp/channels/src/packages/mattermost-redux/src/selectors/entities/roles.ts:178`, `roles.ts:245`).
- Create and Promote are shown when `isCurrentUserSystemAdmin` is true, or when `haveITeamPermission` for the current team includes `manage_channel_roles`. A channel admin has that permission on the channel only, so the team check leaves them on the shipped per-channel field.
- Rename, Add Channels, and Remove Channels in the channels view are shown only when `isCurrentUserSystemAdmin` is true. A system manager who can write channels in the System Console and is not a system admin is a named gap: the server would accept the patch, and these menus do not show it.
- The picker and every list are joined channels on this team, excluding direct and group messages. A private channel the viewer has not joined is omitted, with no name and no count. An unjoined public channel is also omitted. A team admin can patch a public channel they have not joined, and joining it first is the existing Browse channels path. This run does not add a channel directory.
- A name follows the shipped selector: trimmed length at least 2, no 22-character cap (`webapp/channels/src/components/category_selector/category_selector.tsx:121`). The personal Create New Category modal keeps its cap of 22 (`webapp/channels/src/components/edit_category_modal/edit_category_modal.tsx:15`). The frame's assumption that managed names share that cap is the one these options contradict, because the selector and the server do not enforce it.
- The folder glyph stays on the header (`webapp/channels/src/components/sidebar/sidebar_category_header.tsx:80`) and in the name field. The header's accessible name stays the category name. The sentences below are what tell a member the category is shared.
- Drag onto a managed category, a sort control, and a member menu stay closed, as already shipped and as declined for this surface. Personal categories stay on the sidebar.

## Option A

Interaction model: On the category. Create and promote are confirms opened from the menu that already sits on a category header. A system admin manages one managed category from a menu on that category's header. Each write is its own modal, and the modal lists the channels and the effect before the button can commit.

### After-flow

Today, assigning three existing channels is three trips through Channel Settings, and there is no promote and no way to change the set from the sidebar. This flow assigns those three in one confirm. The new channel still uses the shipped field, one step, as it does now.

1. A team admin or system admin opens any category menu that already has Create New Category and chooses Create Managed Category. The item is the next row after Create New Category (`sidebar_category_menu/index.tsx:247`). A member and a channel admin do not see it. A team admin of another team does not see it on this team.
2. The modal title is Create Managed Category. The name field is a creatable combobox of managed names already on channels this person has joined, with the folder glyph and the shipped create prefix "Create new category: ". The channels field is a multi-select of joined channels on this team, excluding direct and group messages and any channel an access policy already denies. The body reads: "Everyone in the channels you add will see those channels in this category. They can't drag them out. To change it later, edit Managed category in Channel Settings." Create stays disabled until the trimmed name is at least 2 characters and at least one channel is selected. Cancel is the other button. Create patches each selected channel. A name that already exists adds the channels to that category.
3. A new channel is added from the new-channel modal's shipped Managed category field, by picking that name. An existing channel that was left out is added from the same field on Channel Settings. Those two fields stay optional, and their help and labels stay as shipped. Direct and group messages still show neither field.
4. A member who belongs to one of those channels sees the category above the other categories, channels in alphabetical order, folder glyph, and no menu. The channel is gone from Channels and from their custom categories. Move to stays disabled: "Channels in managed categories can't be moved from here. Edit the Channel Settings to change its category." Favorite stays disabled: "Channels in managed categories cannot be favorited." Someone who has not joined the channel does not see it.
5. Promote starts from the custom-category menu, as a new row, Promote to Managed Category, placed with Rename Category and Delete Category. Only a team admin of this team or a system admin sees it, and only on a custom category that contains at least one channel that can move. The modal lists those channels. Direct messages, group messages, and any channel the client already knows an access policy denies are listed as staying. The name defaults to the personal category's name and can be edited under the same 2-character rule. The body reads: "Everyone in the channels below will see them in this category. They can't drag them out. Anything listed as staying remains in {category}. To change it later, edit Managed category in Channel Settings." Promote patches the channels in the moving list. The personal category is not deleted. Channels that moved leave it. Channels listed as staying remain in it.
6. A system admin opens the managed header. The menu button uses the shipped name "{name} category options". The menu has Rename Category, Add Channels, and Remove Channels. It does not have Mute, Sort, Delete, or Mark as read. A member, a channel admin, and a team admin who is not a system admin do not get the button. The header still collapses, still shows the folder, and still refuses a drop.
7. Rename Category lists the channels this admin can see in the category. The body reads: "This renames the category on the channels you can see. A channel you have not joined keeps its current category name." Rename stays disabled until the trimmed name is at least 2 characters and different. It patches those channels.
8. Add Channels uses the same multi-select and the same body as Create. Channels already in the category are not offered.
9. Remove Channels lists the visible channels as checkboxes, none checked. The body reads: "Everyone in a channel you remove will see it leave {name} and return to their own sidebar. You're not removing anyone from a channel. If you remove every channel you can see, {name} leaves your sidebar. To put a channel back, set Managed category in Channel Settings." Remove stays disabled until one channel is checked, and it clears the name on those channels. There is no Delete Category control. The category leaves the sidebar when the last visible channel is removed.
10. A patch that fails, including an access-policy denial the client did not already know, leaves that channel where it was. The modal stays open and names that channel as unchanged. It names a channel only when the channel was already on screen.

Base screens this changes, and why:

- The category menu gains Create Managed Category. Row 1 starts from Create New Category, and the personal item and its modal stay as shipped.
- The custom-category menu gains Promote to Managed Category. Row 3 starts from that menu, which has no promote item today.
- The managed header gains a menu for system admins. Row 4 starts from a row with no menu, and the nearest pattern on this screen is the category menu. Members keep the shipped row with no menu.
- The new-channel modal and Channel Settings keep the Managed category field. Row 2 starts from that field, and one channel is still added there.
- The member sidebar keeps the shipped managed row. Row 5 starts from that row.

### Assumptions this tests

- One managed row, the shipped kind. The member scene shows the channel only in that row. A channel that also remains in a personal category, or a second category type, counts against the assumption that this is the shipped managed category.
- Default category, Channel category sorting, and Channel Actions. None of these scenes add or relabel them. A changed Default category field, or a new Channel Actions control, counts against the assumption that those stay as they are.
- Flag on and license present. No scene draws the off or unlicensed state. A scene that explains the flag or the license counts against the assumption that this run does not design that state.
- Name length. Create, Promote, and Rename accept a 23-character name. Create New Category still rejects it. A managed name of 23 characters being rejected counts against the research correction. A personal name of 23 characters being accepted counts against keeping the shipped modal.
- Direct and group messages. They are absent from the picker, and Promote lists them as staying. One of them moving into the managed category counts against the assumption.
- Personal categories stay, and a moved channel leaves them. The member scene still has Favorites, Channels, Direct messages, and any custom category that holds other channels. Personal categories disappearing, or the moved channel showing twice, counts against the assumption.
- This team only. The picker and the header contain this team's joined channels. Another team's channel or category counts against the assumption.
- No empty category. Create with no channel stays disabled. A category header with no channel counts against the assumption.
- Membership bounds the list. No scene names a private channel the viewer has not joined, and none shows a count of hidden channels. Either of those counts against the control.
- Role bounds the action. The member scene and a channel-admin scene have no Create, Promote, Rename, Add, or Remove. A team-admin scene has Create and Promote and no header menu. A system-admin scene has the header menu. A control showing for the wrong role counts against the control.
- Scope before the write. Promote, Rename, Add, and Remove show the channels and the effect sentence with the commit button disabled until that content is on screen. A write from the menu click itself counts against the control.

Precedent or novelty: The menu, the one-field create modal, and the per-channel managed field are the shipped Mattermost flows (`sidebar_category_menu/index.tsx`, `edit_category_modal.tsx`, `channel_settings_info_tab.tsx:612`, `new_channel_modal.tsx:610`). Research records that the member row and that field shipped in v11.7, and that the team-admin interface was drawn and then left out of the release. The header menu is the new part. The row has no menu today (`sidebar_category.tsx:339`). The frame's nearest pattern is the custom category menu, cut down to Rename, Add, and Remove, and shown only to a system admin. Discord's shared categories are the outside precedent research names, and the drag Discord allows stays declined.

Compass component map:

- Sidebar shell and category header. Step 1, Compass export: `ChannelsSidebar` and `ChannelsSidebarCategory` from `@mattermost/compass-proto`, folder glyph in `leadingIcon`. Production keeps the webapp sidebar and `icon-folder-outline`. The prototype does not invent a sidebar.
- Channel row. Step 1: `ChannelSidebarItem` from `@mattermost/compass-ui/components/channel-sidebar-item`.
- Menus. Step 1: `PopoverMenu` and `MenuItem`. The host portals the menu and sets the trigger `active` while it is open. Proto `ChannelCategoryMenu` fails because its rows include Browse channels and Create new channel, which the shipped menu does not have. Production keeps the MUI menu in `components/menu`, which this screen already uses.
- Menu button. Step 1: `IconButton` with `icon={<Icon glyph={<DotsVerticalIcon />} />}`, wrapped in proto `WithTooltip`, accessible name from `sidebar_left.sidebar_category_menu.editCategory`. Production keeps `SidebarMenuTrigger`.
- Modals. Step 1: `Modal`, `ModalHeader`, `ModalFooter`, and `ModalOverlay`. One `emphasis="primary"` button (Remove uses `destructive` as well). Cancel is `emphasis="tertiary"`. Production uses `GenericModal`, which the personal create modal already uses. The webapp does not take Compass Modal.
- Name on Create and Promote. Step 1: `Combobox` with `creatable`, `leadingIcon` folder, and `formatCreateLabel` using `default_category.create_new_prefix`. `Select` fails because the list is long and the person can type a new name. A plain `TextInput` fails on Create because an existing managed name has to be choosable so channels join it.
- Name on Rename. Step 1: `TextInput`, prefilled with the current name. A creatable `Combobox` fails here because picking a different existing name would merge categories instead of renaming the one on screen.
- Writes. One `managed_category_name` patch per channel (`server/channels/api4/channel.go:699`). The bulk gap, the unjoined-public gap, and the system-manager gap in the shared facts apply. No Compass request.
- Channels. Step 1: `Combobox` with `multiple`. Chips are the channels about to be written. `Select` fails because the list needs typeahead and more than one value.
- Remove. Step 1: `Checkbox` for each visible channel. `Combobox` fails here because the control table requires the channels on screen before the write, and a closed combobox hides them.
- Scope sentence. Modal body copy, inside the Modal from step 1. `SectionNotice` fails because it is a page-region alert with its own actions, and this sentence is the effect of the button already in the modal. `Toast` fails because it would arrive after the write.

Roadmap doors:

- Leaves open a channel admin moving one channel with Move to. The item stays disabled with the shipped sentence. Cost of leaving it open: a channel admin still changes one channel from Channel Settings.
- Leaves open hiding personal categories. They stay on the sidebar. Cost of leaving it open: members can still arrange the channels that are not managed.
- Leaves open agents creating these categories, and mobile admin assignment. No scene for either. Cost of leaving them open: this run does not show how an agent or a phone would assign the same name.
- Leaves open the per-channel Managed category field for anyone with `manage_channel_roles` on that channel, including a channel admin. Cost of leaving it open: one channel can still be assigned or cleared without the new menus.
- Closes a single list of every managed category. A system admin reaches each one from its header, and the sidebar is the list. Cost: comparing or editing several categories means opening several headers, and a later list would be a second way to make the same edits.
- Closes a menu on the managed header for anyone who is not a system admin, and closes Delete Category for the managed row. Cost: a team admin who is not a system admin renames or removes only through Channel Settings, one channel at a time, after the create or promote confirm. Clearing the last visible channel is how the category leaves, which is the shipped disappearance.

## Option B

Interaction model: One list. Create, promote, rename, add, and remove all happen in one editor opened from the category menu. The managed header stays without a menu for every role. A section shows the pending edit and the effect sentence, and Save on that section is the commit. There is no second confirm modal.

### After-flow

The same three existing channels are assigned in one section instead of three Channel Settings trips. Opening the editor is the extra step A does not have. The new channel still uses the shipped field.

1. A team admin or system admin opens a category menu that already has Create New Category and chooses Managed Categories. A member and a channel admin do not see the item. A team admin of another team does not see it here.
2. The editor lists every managed category built from channels this person has joined on this team. Each category is a section: the name, the visible channels, and the folder glyph beside the name. Categories are in the same order as the sidebar. One section is open at a time. The footer holds that section's sentence and its Save. Switching sections while a draft is pending does nothing until Save or Cancel.
3. The editor opens with a blank create section already open. The name is a creatable combobox of managed names, with the folder glyph and the prefix "Create new category: ". The channels are a multi-select of joined channels on this team, excluding direct and group messages and channels an access policy already denies. Above Save, the footer reads: "Everyone in the channels you add will see those channels in this category. They can't drag them out. To change it later, edit Managed category in Channel Settings." Save stays disabled until the trimmed name is at least 2 characters and one channel is chosen. Save patches those channels. A matching name joins the existing category.
4. The new channel and an existing channel left out of Save still use the shipped Managed category field, unchanged.
5. The member result is the same shipped managed row as in A: above the other categories, alphabetical, folder glyph, no menu, channel removed from other categories, Move to and Favorite disabled with the shipped sentences.
6. Promote to Managed Category on a custom category opens this same editor, with that category's section open and named from the personal category. The moving channels are listed. Direct messages, group messages, and channels an access policy already denies are listed as staying. The footer reads: "Everyone in the channels below will see them in this category. They can't drag them out. Anything listed as staying remains in {category}. To change it later, edit Managed category in Channel Settings." The name can be edited under the 2-character rule. Save writes the patches for the moving channels. Dismissing the editor writes nothing. The personal category is not deleted.
7. On an existing section, a system admin edits the name in a text field, adds channels with the multi-select, and checks channels to remove. The footer shows the sentence for each pending edit, directly above Save. Rename: "This renames the category on the channels you can see. A channel you have not joined keeps its current category name." Remove: "Everyone in a channel you remove will see it leave {name} and return to their own sidebar. You're not removing anyone from a channel. If you remove every channel you can see, {name} leaves your sidebar. To put a channel back, set Managed category in Channel Settings." Add uses the create sentence. Save stays disabled until there is a pending edit and the trimmed name is at least 2 characters. Save patches that section. A team admin who is not a system admin sees every section and the create section, and an existing section has no name field, no add field, and no remove check.
8. The managed header has no menu for the system admin, the team admin, or the member. Collapse, the folder, and the refused drop stay as shipped.
9. A failed patch leaves that channel unchanged and names it in the section when it was already listed.

Base screens this changes, and why:

- The category menu gains Managed Categories, and the custom-category menu gains Promote to Managed Category, which opens the editor. Rows 1, 3, and 4 start from those menus. The managed header does not gain a menu, so the shipped row stays the same for every role.
- The new-channel modal, Channel Settings, and the member row stay as in A, for rows 2 and 5.

### Assumptions this tests

- The member scene shows one shipped managed row, and the channel is absent from their other categories. A second category type, or the channel shown twice, counts against the assumption that this is the shipped managed category.
- Default category, Channel category sorting, and Channel Actions are unchanged and absent from the editor. Relabeling Default category, or adding Channel Actions, counts against that assumption.
- No scene draws the flag-off or unlicensed state. A scene that explains either counts against the assumption that this run does not design that state.
- Save accepts a 23-character managed name. Create New Category still rejects 23 characters. Rejection of the managed name counts against the research correction. Acceptance on the personal modal counts against keeping that modal.
- Direct and group messages are absent from the multi-select and listed as staying on promote. One of them joining the managed category counts against the assumption.
- The member sidebar still has personal categories. Their disappearing counts against the assumption.
- The editor lists this team's joined channels only. Another team's channel counts against the assumption.
- Save on create stays disabled with no channel. A header with no channel counts against the assumption.
- A private channel the viewer has not joined is never named, and no count of hidden channels appears. Either counts against the membership control.
- A member and a channel admin have no Managed Categories item and no Promote item. A team admin sees the create section and no edit controls on an existing section. A system admin sees those edit controls. A menu on the managed header counts against this option.
- The footer shows the channels' sentence before Save enables. A write from a control that has not shown that sentence counts against the scope control.

Precedent or novelty: The section contents follow the shipped managed field and the delete-category confirm, which tells the person the channels move and that membership is unchanged (`delete_category_modal.helpText`). Research names Discord as the outside precedent for one person editing a structure everyone sees, and records that Discord's drag was declined. The editor itself is new. v11.7 left the team-admin interface out of the release, and the file that drew it was not opened, so this list is not a reconstruction of that file. The reason for a new surface is that putting a menu on the managed header would change a row research says ships with none.

Compass component map:

- Sidebar, channel row, menu, and menu button are the step-1 components named in A. The managed header uses `ChannelsSidebarCategory` with the folder `leadingIcon` and no menu button.
- The editor is one `Modal` with `ModalHeader` and `ModalFooter`, step 1. The footer has one `emphasis="primary"` Save and a `emphasis="tertiary"` Cancel. Save belongs to the open section.
- Create and promote names are a creatable `Combobox`, step 1, with the folder `leadingIcon`. An existing section's name is a `TextInput`, step 1, because the admin is editing the current name. A creatable combobox fails there: picking another name would look like a second category rather than a rename.
- Adding channels is a `Combobox` with `multiple`, step 1. Remove is a `Checkbox` per visible channel, step 1, so the channels stay on screen. A second confirm modal fails this model.
- The scope sentence is footer copy inside the Modal. `SectionNotice` fails because it brings its own actions beside Save. `Toast` fails because it would show up after the write.
- Production keeps `GenericModal` and the MUI menu. Writes are the per-channel patch in the shared facts. The bulk gap, the unjoined-public gap, and the system-manager gap apply here too. No Compass request.

Roadmap doors:

- Leaves open the same four later paths as A: Move to for a channel admin, hiding personal categories, agents, and mobile assignment. Costs are the same. The per-channel field stays open with the same cost.
- Closes a menu on the managed header for every role, including system admins. Cost: a system admin cannot change the category they are looking at without opening the editor, and any later per-category action has to be added to a section instead of the header.
- Closes a one-step create that never shows the other categories. Cost: creating the first category and editing the twentieth start in the same editor, so the short path is longer than A by the time it takes to see the list.
- Closes Delete Category on the managed row, with the same cost as A.

## Option C

Interaction model: Create and promote stay local, and ongoing management is the list. A team admin or system admin creates and promotes with A's modals. A system admin renames, adds, and removes in B's editor, and that editor has no create section and no promote section. The managed header has no menu for any role.

### After-flow

Assigning three existing channels is A's create modal, one confirm, shorter than three Channel Settings trips. Changing that category later is B's editor, one extra open, and only a system admin does it. The new channel still uses the shipped field.

1. Create Managed Category is the menu item and the modal from A, including the disabled Create, the sentences, and the patch. Team admins and system admins see it. Members and channel admins do not.
2. The new channel and a leftover existing channel use the shipped Managed category field.
3. The member result is the same shipped managed row as in A.
4. Promote to Managed Category is A's confirm modal, not the editor. The personal category is not deleted.
5. A system admin opens Managed Categories from the same category menu. The editor lists existing categories only. Each section works as in B: pending name, add, and remove checks, the matching sentences, and one Save for that section's diff. There is no blank create section. Promote does not open this editor.
6. A team admin who is not a system admin does not see Managed Categories. After create or promote, they change a channel from Channel Settings.
7. The managed header has no menu for anyone.
8. A failed patch is reported in the modal or the section that issued it, and only for a channel already listed.

Base screens this changes, and why:

- The category menu gains Create Managed Category and, for a system admin, Managed Categories. The custom-category menu gains Promote to Managed Category. Rows 1, 3, and 4. The header stays without a menu so the shipped managed row is the same for every role.
- Rows 2 and 5 stay on the shipped field and the shipped member row.

### Assumptions this tests

- The member scene shows one shipped managed row, and the channel is absent from their other categories. A second category type, or the channel shown twice, counts against the assumption.
- Default category, Channel category sorting, and Channel Actions stay off these scenes. Relabeling Default category, or adding Channel Actions, counts against that assumption.
- No scene draws the flag-off or unlicensed state. A scene that explains either counts against the assumption.
- Create, Promote, and the editor's rename accept a 23-character name. Create New Category still rejects 23 characters. Rejection of the managed name counts against the research correction. Acceptance on the personal modal counts against keeping that modal.
- Direct and group messages stay out of the picker and are listed as staying on promote. One of them moving counts against the assumption.
- Personal categories remain on the member sidebar. Their disappearing counts against the assumption.
- Lists contain this team's joined channels only. Another team's channel counts against the assumption.
- Create stays disabled with no channel. A header with no channel counts against the assumption.
- No scene names a private channel the viewer has not joined, and none shows a count of hidden channels. Either counts against the membership control.
- A team admin sees Create and Promote and does not see Managed Categories or a header menu. A system admin sees Create, Promote, and Managed Categories, and does not see a header menu. A channel admin sees the shipped field only. A header menu, or a create section inside the editor, counts against this split.
- Create and Promote show the channels and the sentence before the commit button enables. Rename, add, and remove show them in the editor footer before Save enables. A write that skips that content counts against the scope control.

Precedent or novelty: Create and promote use the shipped menu-and-modal precedent cited for A. The editor uses the same novelty reason as B, limited to the edits a system admin makes after the category exists. The split follows the control table: create and promote are team-admin and system-admin actions, and channels-view rename, add, and remove are system-admin actions. One surface whose edit controls are absent for a team admin would be B. This option keeps the team-admin path on the menu instead.

Compass component map:

- Create and promote use A's map: `Modal`, creatable `Combobox`, multi `Combobox`, body copy, `Button`.
- The system-admin editor uses B's map: one `Modal`, `TextInput` for a rename (the name already exists, so a creatable combobox is the wrong picker), multi `Combobox` to add, `Checkbox` to remove, one primary Save in the footer for the pending section.
- `TextInput` is step 1. `Combobox` fails for the rename because the admin is editing the current name, not choosing a different category. `SectionNotice` and `Toast` fail for the same reasons as in A and B.
- Menus, shell, and channel rows are the step-1 components from A. Production translation is `GenericModal` and the MUI menu. Writes are one `managed_category_name` patch per channel (`server/channels/api4/channel.go:699`). The bulk gap, the unjoined-public gap, and the system-manager gap in the shared facts apply. No Compass request.

Roadmap doors:

- Leaves open Move to for a channel admin, hiding personal categories, agents, mobile assignment, and the per-channel field. Costs match A.
- Closes a menu on the managed header, with B's cost: the system admin opens the editor to change the category on screen.
- Closes putting create and promote inside that editor. Cost: the effect sentences live in two places, the modals and the sections, and a later edit has to change both so they do not drift.
- Closes Delete Category on the managed row, with the same cost as A.

## Compared options

None. This is the first explore round.
