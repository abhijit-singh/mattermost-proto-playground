# Research

## Prior decisions

The area decisions in `design/standing-rules.md` cover System Console access policies (AP1–AP5) and content review (CR1–CR8). This surface is the channel sidebar and the channel settings that feed it. None of those lines apply, so none are copied.

Decisions that do bind this run, from the shipped product and from closed work on the same epic:

- A team-wide category is the shipped managed category. The server stores a name string on each channel (`server/channels/app/channel_category.go`). The sidebar builds one group per name, for the current team, from channels the viewer has joined (`webapp/channels/src/packages/mattermost-redux/src/selectors/entities/channel_categories.ts`). The group id is `managed_` plus the name. There is no separate category record.
- Those groups sit above the other categories, sort by name, and sort their channels alphabetically. Explicit admin sort order was closed as Won't Do (MM-68038). Dragging a channel into a managed category was closed as Won't Do (MM-68081). The header keeps the folder glyph, drop stays refused, and the category keeps no personal menu for a member.
- Setting or clearing the name requires `manage_channel_roles`, an Enterprise license, and `ManagedChannelCategories` (`server/channels/api4/channel.go`). That permission is on the channel admin role (`server/public/model/role.go`, channel admin), the team admin role (team admin), and System Console write access to channels (the block that includes manage channel roles). Direct messages and group messages are rejected. An empty name clears the assignment.
- Personal categories stay. MM-68040, still open, is the later idea of forcing the sidebar to admin categories only. This run leaves that door open and keeps personal categories on the sidebar.
- The personal create modal caps a name at 22 characters (`webapp/channels/src/components/edit_category_modal/edit_category_modal.tsx`). The managed field does not. It uses the shared category selector, which accepts a new name of at least 2 characters and has no maximum (`webapp/channels/src/components/category_selector/category_selector.tsx`). The server trims the name and rejects only an empty one. A team-wide name follows the selector: at least 2 characters, no 22-character cap.

**Shipped precedent the frame's Starts from column missed.** The managed category header already shows a folder glyph before the name (`webapp/channels/src/components/sidebar/sidebar_category_header.tsx`, rendered when `isManaged` is set from `sidebar_category.tsx`). The same folder glyph sits inside the category selector, on the value and on each option (`category_selector.tsx`). MM-68122 asked for an indicator that these categories cannot be manipulated like personal ones, and that glyph is what shipped. The Starts from cells cite the managed row and the managed field, and the keep table describes placement, sort, and the missing menu. It never names the glyph. Explore and build keep it. The button's accessible name is still only the category name, so the glyph cannot be the only signal that the category is shared. The words that already do that job stay: "Channels in managed categories can't be moved from here. Edit the Channel Settings to change its category." and "Channels in managed categories cannot be favorited."

Prior art is partial. The member row and the per-channel field shipped. Create, promote, and manage-from-the-channels-view still have no shipped screen, and the Figma that drew the team admin interface could not be opened. Novelty stays high. Interaction depth stays high. Size stays large.

## Seeds

`internal-product-knowledge` is not in this workspace. Seeds were not searched.

MM-62358 has no Seed, no parent epic on the issue, and no customer quote in the issue text. Intake stays as recorded.

The later epic MM-67907, Managed Sidebar Categories, records the same problem for Air Mobility Command and 613AOC, and this justification: "In a tactical environment, you cannot leave it to chance that a user has manually organized their sidebar correctly," said Corey, CEO of Mattermost Federal. "This feature ensures that the commander's intent for information hierarchy is reflected on every screen, instantly." That sentence is on the epic. It was not copied into the intake fields. The epic's PRFAQ (a Google doc) was not opened.

## Figma

Two files came up. Neither was opened. The Figma connection needs authentication.

- The issue links "Default Channels - Team Settings", file `geEpaM4d25pEavBI8Gbh3I`, node `901-107225`. It was not opened, so it is still treated as a related design for default channels, which is the personal default-category path. It is not the spec for this run.
- The file that belongs to managed categories is `Q4XMZlvcJTogfICcfkMl8x`. MM-68037 points at node `4387-55234` under the name Admin-Controlled-Channel-Categories, and says the v11.7 delivery excluded the Team Admin Interface and dragging into admin categories. MM-68038 points at node `153-99043` in the same file, under the later name Managed-Channel-Categories. That story is Won't Do. The team admin interface was drawn and then left out of the release. Its layout is unread, so this run follows the shipped category screens. It should reuse their terms, the folder glyph, and the selector, and it should add the admin actions the issue asks for.

No Confluence page matched "Managed Sidebar", "managed category", "Default Channels", or MM-62358.

## Recent releases

The last releases that changed this surface:

- **v11.7 (16 May 2026).** MM-68037 shipped the data model, the sidebar merge, and the channel admin field: a channel admin creates or picks a managed category for one channel, members of that channel see it at the top of the sidebar and lose it from their personal categories, and they cannot drag it, reorder it, or open a category menu. Removing the mapping returns the channel to the member's personal category. MM-68608 put the feature behind `ManagedChannelCategories`, default off, Enterprise only. The same release's design scope excluded the team admin interface.
- **v11.8 (16 June 2026).** MM-68496 kept the model as a category name plus the feature flag. The epic MM-67907 is in Experimental Release, with fix versions v11.8 and mobile v2.41 (both released 16 June 2026). Mobile v2.40 (16 May 2026) taught the mobile client to display managed categories (MM-68255). Mobile admin assignment is still open (MM-68039) and stays out of scope, as the frame says.
- **v12.2 (16 December 2026), in this tree.** MM-71093 fixed managed categories vanishing after the first restart of a fresh install. The bug was found on 11.11.0: the property group was bumped to an invalid version, the fields request returned 404, and the webapp never loaded the mappings. This checkout's version list starts at 12.3.0, and the fresh-install path now stores the migration version `v2` (`server/channels/app/migrations.go`). The prototype can assume the category appears after a reload when the flag and the license are on. It does not design the flag-off or unlicensed state.

## Sibling work

This playground has no other prototype on this surface.

Sibling stories on MM-67907, and what they mean for the options:

- Shipped and in the keep list: per-channel assign by someone with manage channel roles (MM-68037), the folder indicator (MM-68122), alphabetical order, no member drag, no member category menu.
- Closed Won't Do: team admin explicit sort (MM-68038), channel admin drag between managed categories (MM-68081). Options do not add a sort control or a drop target on a team-wide category.
- Still open, and left as doors: channel admins moving one channel with Move to... (MM-68124), system admins hiding personal categories (MM-68040), agents creating and editing these categories (MM-68042), mobile admin assignment (MM-68039). This run's promote action is for team admins and system admins, on a whole personal category. It does not give channel admins that action, and it does not build the Move to... story.
- MM-68117, plugin methods `CreateManagedCategory` and `MapChannelToManagedCategory`, is Closed as Invalid. Those methods are not in this server checkout. A plugin can set `ManagedCategoryName` when it creates a channel (`server/channels/app/plugin_api_test.go`). There is no plugin screen to draw.

The Compass channel sidebar guideline describes a menu and drag on category headers. It does not describe managed categories. The product exception is the one to follow: a member's team-wide header has the folder glyph, collapses, and has no menu and no drag. Proto `ChannelCategoryMenu` adds Browse channels and Create new channel, which the shipped category menu does not have. Use the shipped menu strings, and add only the admin actions this issue names.

The public docs page linked from the issue, channel actions that add a channel to a category on join, is the collaborative-playbooks action. It writes the joining user's own sidebar. It is the same family as Default category, and it is a different mechanism from the shared category.

## Outside precedent

Discord server categories are the close match. Someone with Manage Channels creates a category, assigns channels, and every member sees that structure. A private channel stays hidden from people who cannot view it. Discord also lets those people drag channels between categories. Mattermost already declined that drag for managed categories, so the Discord lesson to keep is the shared structure and the hidden private channel. The drag model stays declined.

Slack sidebar sections are personal, which is the model Mattermost already ships for custom categories and for Default category. Slack does not push one section to every member. Microsoft Teams custom sections are personal in the same way. Neither is a pattern to copy for the shared category.

## Control table

ACP 240 and NATO STANAG 4774/4778 were checked and do not apply. They bind confidentiality metadata to an information object. A sidebar category name is not a security marking, and this run does not add classification labels. The intake word "labels" matched the sidebar, as the frame says.

The property field stores the name with member-level read on the value (`server/channels/app/migrations.go`). The mapping query only includes channels the user has already joined (`GetVisibleManagedCategoryMappings`). An audit screen is adjacent, on the existing server attribution of that write, and is not a new scene.

| Control | Source | What the UI must show |
| ------- | ------ | --------------------- |
| Membership bounds the list | NIST SP 800-53 Rev. 5, AC-3 | A channel appears in a team-wide category only for a person who already belongs to that channel. Pickers and sidebars omit a private channel the viewer has not joined, including its name and any count of hidden channels. |
| Role bounds the action | NIST SP 800-53 Rev. 5, AC-6 | Create and promote are offered to team admins and system admins. Rename, add, and remove on the channels view are offered to system admins. A member sees the shared category and none of those actions. A channel admin keeps the per-channel Managed category field and does not see Promote. |
| The decision is for this team | NIST SP 800-162 | The actions follow the viewer's role on the team they are looking at, and membership in each channel. Being a team admin on another team shows no management actions here. |
| A change covers only visible channels | NIST SP 800-207 | Add, remove, rename, and promote include only channels that admin can already read. Opening the channels view does not grant management of a channel they cannot see. |
| Scope is visible before the change | DoD Zero Trust Reference Architecture, data pillar | Before promote, and before a channel is removed from a team-wide category, the person sees which channels will move, and that every member of those channels will see the new place and cannot drag the channel back. A rename says it renames the channels this person can see. |
| The shared category is stated in words | NIST SP 800-53 Rev. 5, AC-6 | The folder glyph stays on the header and in the selector. The category is still identifiable as shared from text. Where a member tries to move or favorite a channel, the shipped sentences stay, including the pointer to Channel Settings. |

Size stays large. The frame is valid. The team-wide category is the shipped managed category, the team admin interface was excluded from v11.7 rather than replaced by another model, and the Default Channels file was not opened.
