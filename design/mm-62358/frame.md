---
prototype: scenes
risk_flags:
  - touches_global_chrome
  - permissions_or_security_copy
  - destructive_action
approval_required: designer
---

# Frame

## Problem

Channel categories are personal. A member can make a category and drag channels into it, and everyone else still has to do that themselves. Customers want one category on a channel that shows up for every member of that channel, so a set of channels for one project is organized once.

Two shipped mechanisms are close and are not that workflow:

- **Default category** copies a name onto each joining member's own sidebar. It does not stay one shared category. System Console > Users and Teams has **Channel category sorting** for this (`webapp/channels/src/components/admin_console/admin_definition.tsx:3068`). It defaults on (`server/public/model/config.go:2813`).
- **Managed category** does group the same channels together for every member who can see them, but only when `ManagedChannelCategories` is on and the server has an Enterprise license. The flag defaults off (`server/public/model/feature_flags.go:115`, `server/public/model/feature_flags.go:285`, `server/channels/app/channel.go:344`). There is no way to create that category first, assign several channels to it, promote a personal category, or manage the set from the channels view. A channel admin sets a name on one channel at a time.

The proposed solution is the missing admin workflow on top of a category everyone in the channel sees: team admins create team-wide categories, existing and new channels can be added, an existing category can be promoted (who may do that is still open), and system admins manage all of those categories in the channels view.

## Outcome

outcome_headline: [INFERRED] Allow admins to create default sidebar categories and assign channels to them

measure: A team admin creates one team-wide category and assigns an existing channel and a new channel to it. A member who did not create the category sees both channels in that category. A system admin can change that category from the channels view. Promoting a personal category, by the roles named under Open questions, makes its channels show in that shared category for every member of those channels.

## Users

Recorded users: Customers, every channel member, every user, team admins, and system admins.

- **Team admins** are who the source says can create categories for the whole team. The team admin role already includes manage channel roles (`server/public/model/role.go:1089`), which is the permission that sets a managed category on one channel (`server/channels/api4/channel.go:699`).
- **System admins** are who the source says can manage all categories in the channels view. System Console write access to channels also includes manage channel roles (`server/public/model/role.go:128`).
- **Channel admins** can already set **Default category (optional)** and, when the flag is on, **Managed category (optional)** on a channel they administer (`server/public/model/role.go:1005`). The source does not give them the new team-wide create action.
- **Every member of a channel in the category** sees that channel in the shared group and cannot drag it out. **Every user** today builds personal categories by hand. That personal organizing stays.
- **Customers** are named as wanting the shared category. No customer quote was recorded.

The source leaves open who may promote an existing category. That is a choice of actor, not two product plans. What each actor loses:

- If only team admins can promote, a system admin who is not a team admin of that team cannot turn a personal category into the shared one and has to assign channels one by one.
- If only system admins can promote, a team admin who can create a team-wide category still cannot promote one they already have, and has to assign channels one by one or ask a system admin.
- If channel admins can promote, every member of those channels loses their own arrangement, and a channel admin can impose a sidebar from a category that contains channels they do not administer.
- If any member can promote, the same loss applies to whoever shares those channels.

The answer this run uses is in Open questions.

## Ships today

Personal sidebar categories are per user. **Create New Category** opens a modal that only names the category (`webapp/channels/src/components/sidebar/sidebar_category/sidebar_category_menu/create_new_category_menu_item.tsx:26`, `webapp/channels/src/components/edit_category_modal/edit_category_modal.tsx:74`). Help text: "Drag channels into this category to organize your sidebar." The name is at most 22 characters (`webapp/channels/src/components/edit_category_modal/edit_category_modal.tsx:15`). On a custom category the menu is Mark category as read (when unreads are not grouped), Mute Category or Unmute Category, Rename Category, Delete Category, Sort, and Create New Category (`webapp/channels/src/components/sidebar/sidebar_category/sidebar_category_menu/index.tsx:84`). Delete says channels move back to Channels and Direct messages and that you are not removed from any channels (`delete_category_modal.helpText`).

**Default category (optional)** is on the new-channel modal and on Channel Settings > Channel Info when channel category sorting is on and the channel is not a direct or group message (`webapp/channels/src/components/new_channel_modal/new_channel_modal.tsx:599`, `webapp/channels/src/components/channel_settings_modal/channel_settings_info_tab.tsx:601`). Help: "Sets the default sidebar category for users when they join the channel." The field can pick an existing custom or managed name or type a new one (`default_category.create_new_prefix`, `webapp/channels/src/components/category_selector/category_selector.tsx:110`). On join, the server finds or creates that user's custom category and moves the channel into it (`server/channels/app/channel.go:5099`).

**Managed category (optional)** is a second field on those same two screens when the feature flag is on (`webapp/channels/src/components/new_channel_modal/new_channel_modal.tsx:610`, `webapp/channels/src/components/channel_settings_modal/channel_settings_info_tab.tsx:612`). On an existing channel it is disabled without manage channel roles (`channel_settings_info_tab.tsx:126`, `channel_settings_info_tab.tsx:620`). The client builds one sidebar group per name from the channels the user is a member of (`webapp/channels/src/packages/mattermost-redux/src/selectors/entities/channel_categories.ts:563`). Those groups render above the other categories (`webapp/channels/src/components/sidebar/sidebar_list/sidebar_list.tsx:524`). They have no category menu (`webapp/channels/src/components/sidebar/sidebar_category/sidebar_category.tsx:339`). Channels in them are not draggable, cannot be dropped in, cannot be moved with **Move to...**, and cannot be favorited (`sidebar_category.tsx:129`, `sidebar_category.tsx:185`, `webapp/channels/src/components/channel_move_to_sub_menu/index.tsx:185`, `channelHeader.managedCategoryFavoriteDisabled`). Collapse is local to the session (`sidebar_category.tsx:147`). Sort is alphabetical. Direct and group messages cannot take a managed category (`server/channels/app/channel_category.go:277`).

The public docs, followed from the issue link to the current create-channels page, describe the same default-category behavior and a separate Channel Actions item in the channel-name menu. That action can add the channel to a category in the joining user's own sidebar, and it requires collaborative playbooks. That UI is not in this webapp checkout.

## Baseline map

Entry today is the channel sidebar, the new-channel modal, and Channel Settings > Channel Info.

1. A member opens the team and sees Favorites, custom categories, Channels, and Direct messages. With the managed-category flag on, managed groups sit above those, built only from channels that member has joined.
2. Anyone with the category menu chooses **Create New Category**, types a name, and later drags channels in. That category exists only on their sidebar.
3. A channel admin with sorting enabled sets **Default category (optional)** while creating or editing a channel. People who join later get their own copy of that category.
4. A person with manage channel roles, flag on, Enterprise license, sets **Managed category (optional)** on one channel. Every member of that channel then sees it in the shared group and cannot move it.
5. There is no screen where a team admin creates a team-wide category and assigns many channels, no **Promote** action, and no system-admin management of the whole set in the channels view.

## Baseline images

No image was captured. The managed-category state needs the feature flag and an Enterprise license, and this run has no logged-in server. The Compass sidebar specimen is a different screen, so it is not used as a stand-in.

| Screen | Image | Source |
| ------ | ----- | ------ |
| Channel sidebar with a managed category | none | `webapp/channels/src/components/sidebar/sidebar_category/sidebar_category.tsx:349` |
| Custom category options menu | none | `webapp/channels/src/components/sidebar/sidebar_category/sidebar_category_menu/index.tsx:234` |
| Create New Category modal | none | `webapp/channels/src/components/edit_category_modal/edit_category_modal.tsx:138` |
| New channel modal, managed category field | none | `webapp/channels/src/components/new_channel_modal/new_channel_modal.tsx:610` |
| Channel settings Info tab, managed category field | none | `webapp/channels/src/components/channel_settings_modal/channel_settings_info_tab.tsx:612` |

## Shipped behavior to keep

Interactions and strings on the touched screens that the change keeps.

| Screen | Interaction or string | Where |
| ------ | --------------------- | ----- |
| Channel sidebar | Category header collapses. Custom categories can be dragged and sorted. Channels can be dragged between categories that are not managed. | `sidebar_category.tsx:144`, `sidebar_list.tsx:543` |
| Channel sidebar | Managed categories stay above other categories, show the stored name, sort alphabetically, and do not offer a category menu, drag, or drop. | `sidebar_list.tsx:542`, `channel_categories.ts:582`, `sidebar_category.tsx:339` |
| Channel sidebar | A channel in a managed category is taken out of the member's other categories. | `channel_categories.ts:531` |
| Channel sidebar | Header labels stay CHANNELS, DIRECT MESSAGES, and Favorites. Custom and managed names stay the typed name. | `sidebar.types.channels`, `sidebar.types.direct_messages`, `sidebar.types.favorites` |
| Category menu | Create New Category, Rename Category, Delete Category, Mute Category, Unmute Category, Mark category as read, Sort (Manually, Alphabetically, Recent activity). | `sidebar_left.sidebar_category_menu.*`, `sidebar.sortedManually` |
| Create category modal | Title Create New Category, button Create, placeholder Name your category, 22-character limit, help text about dragging channels. | `create_category_modal.createCategory`, `edit_category_modal.helpText`, `edit_category_modal.tsx:15` |
| Delete category modal | Title Delete this category?, button Delete, body that channels return to Channels and Direct messages and membership is unchanged. | `delete_category_modal.deleteCategory`, `delete_category_modal.helpText` |
| Channel menu | Move to... lists the member's categories and New Category. For a managed category the item is disabled with "Channels in managed categories can't be moved from here. Edit the Channel Settings to change its category." | `sidebar_left.sidebar_channel_menu.moveTo`, `sidebar_left.sidebar_channel_menu.moveTo.disabled` |
| Channel menu | Favorite is disabled for a managed category with "Channels in managed categories cannot be favorited." | `channelHeader.managedCategoryFavoriteDisabled` |
| New channel and channel settings | Default category (optional) and its help text stay. Managed category (optional) stays a separate field. Direct and group messages show neither. | `default_category.label`, `default_category.help_text`, `managed_category.label` |
| Category selector | Placeholder Choose a default category (optional), focused placeholder Select category or type a new one, create row "Create new category: ". | `default_category.placeholder`, `default_category.placeholder_focused`, `default_category.create_new_prefix` |
| System Console | Channel category sorting and its help text stay as they are. | `admin.team.enableChannelCategorySortingTitle` |
| Member sidebar | A member does not see a channel they have not joined, including inside a managed category. | `server/channels/app/channel_category.go:347` |

## Change manifest

One row for each thing the run will change. Build and explore draw nothing else.

| ID | Surface | Element | Change | Required by | Ground | Starts from |
| --- | ------- | ------- | ------ | ----------- | ------ | ----------- |
| 1 | Channel sidebar, team admin | Create team-wide category | A team admin can create a category that is available team-wide, not only on their own sidebar. | Allow team admins to create categories that are available team-wide for better organization | source | Create New Category, `webapp/channels/src/components/sidebar/sidebar_category/sidebar_category_menu/index.tsx:247` |
| 2 | New channel modal and channel settings | Add channel | An existing channel and a new channel can be added to a team-wide category. | Allow existing and new channels to be added to team-wide categories | source | Managed category field, `webapp/channels/src/components/channel_settings_modal/channel_settings_info_tab.tsx:612` and `webapp/channels/src/components/new_channel_modal/new_channel_modal.tsx:610` |
| 3 | Custom category menu | Promote | An existing personal category can be promoted to a team-wide category. | Allow existing categories to be promoted as team-wide categories (TBD who should be able to do this) | source | Custom-category menu, `webapp/channels/src/components/sidebar/sidebar_category/sidebar_category_menu/index.tsx:84`. No promote item on this screen. |
| 4 | Channels view, system admin | Manage categories | A system admin can manage all team-wide categories while in the channels view. | Allow system admins to manage all categories in the channels view | source | Managed rows have no menu, `webapp/channels/src/components/sidebar/sidebar_category/sidebar_category.tsx:339`. Nearest pattern on this screen is the custom category menu, `sidebar_category_menu/index.tsx:234`. |
| 5 | Channel sidebar, member | Shared category | Every member of a channel in the category sees that channel in the shared category. | Customers would like the ability to set a channel category for a channel and have that populate globally for every member in that channel. | source | Managed category row, `webapp/channels/src/components/sidebar/sidebar_category/sidebar_category.tsx:349` |

Not drawn, and not rows: the System Console sorting toggle, the Default category field, Channel Actions, mobile, a second category type beside managed categories, and a list of private channels the viewer has not joined.

## Compass components

- `ChannelsSidebar` and `ChannelsSidebarCategory` in `@mattermost/compass-proto` for the sidebar shell. Guideline: `src/guidelines/patterns/channel-sidebar/channel-sidebar.guideline.mdx`.
- `ChannelSidebarItem` from `@mattermost/compass-ui` for channel rows.
- `PopoverMenu` and `MenuItem` from `@mattermost/compass-ui` for the category menu. Proto `ChannelCategoryMenu` is a recipe only. Its rows include Browse channels and Create new channel, which the shipped menu does not. Use the shipped strings in Shipped behavior to keep.
- `Modal`, `ModalHeader`, and `ModalFooter` from `@mattermost/compass-ui` for create and promote. The shipped create modal is `GenericModal` with one text field.
- `Combobox` from `@mattermost/compass-ui` if a new category picker is needed. The shipped picker is a creatable select in `category_selector.tsx`.
- `Button` from `@mattermost/compass-ui`. One primary button per view.

## Assumptions

- Team-wide categories are the shipped managed categories. The new work is create, assign, promote, and system-admin manage. It does not add another category type.
- Default category, Channel category sorting, and Channel Actions stay as they are. They put a channel in each user's own sidebar. They are not the shared category.
- The prototype shows the flag on and the license present. It does not design the off or unlicensed state.
- A team-wide category name uses the same 22-character limit as a personal category.
- Direct messages and group messages stay out of team-wide categories.
- Members still have personal categories. A channel that is in a team-wide category leaves their other categories in the sidebar, as managed categories do now.
- The channels view is one team at a time. "All categories" means the team-wide categories on the team the admin is looking at.
- Size stays large. The keyword pass had no size phrase and would have said small. The code contradicts that: the change crosses the sidebar, the category menu, the create modal, the new-channel modal, and channel settings, and the management surface does not exist. Novelty is high because those admin workflows have no shipped screen. Interaction depth is high because each workflow is more than one step. Prior art stays unknown for research.

## Risk

- `touches_global_chrome` (2). The category is in the channel sidebar for every member.
- `permissions_or_security_copy` (2). The UI has to show who can create, assign, promote, and manage. A member must not see a channel they cannot read. Compliance stays on for that reason. The intake keyword was "labels", which matched the sidebar, not classification labels.
- `destructive_action` (1). Taking a channel out of a team-wide category, or promoting a personal category, changes the sidebar for every member of those channels, and members cannot move the channel back.

Score 5. Approval: designer.

## Missing inputs

- Productboard feature 18601069. The page loads a Productboard sign-in shell. Used the issue text instead.
- Hub thread `u37n4wfkefyttc3yyanzxjz9so`. The page loads the Mattermost login shell. Used the issue text instead.
- Figma file "Default Channels - Team Settings", node `901-107225`. Figma is not authenticated here. Not used.
- Jira attachment `image-20241220-183900.png` (Eric Sethna, 2024-12-20), filed under Channel actions. The attachment URL was not opened. Not used.
- A running server signed in as a team admin, with managed categories on, so the five screens above could be captured in that state. Used the code citations instead.
- The collaborative-playbooks Channel Actions screen. The docs page describes it. The control is not in this webapp checkout, so its layout was not read from code.

## Open questions

- Who can promote an existing personal category to team-wide? The source marks this TBD. Answer: Team admins and system admins. Channel admins keep the shipped per-channel Managed category field and cannot promote a whole personal category. Members cannot promote.
- Does "team-wide category" mean the shipped managed category, or a new kind of category? Answer: The shipped managed category. This run does not add a second type, and it does not change Default category or the System Console Channel category sorting toggle.
- What does "manage all categories in the channels view" include? Answer: In the current team's channel sidebar, a system admin sees every team-wide category built from channels they can already read, and can rename it, add a channel, or remove a channel. They do not see private channels they have not joined. There is no separate delete-category control. The category leaves the sidebar when its last visible channel is removed, which is how managed categories already disappear.
- Can a team-wide category exist with no channels? Answer: No. Create names the category and assigns at least one channel. The sidebar shows the category only when a visible channel is in it.
- Is the unread Figma file "Default Channels - Team Settings" the spec? Answer: No. The issue lists it as a related design. This run follows the issue's proposed solution and the shipped category screens. A team-settings page for default channels is out of scope unless research opens that file and it is this same feature.
