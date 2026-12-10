---
risk_flags:
  - touches_global_chrome
  - permissions_or_security_copy
  - destructive_action
approval_required: designer
---

# Handoff

## Outcome

outcome_headline: [INFERRED] Allow admins to create default sidebar categories and assign channels to them

Recorded users: Customers, every channel member, every user, team admins, and system admins. No customer words were in the source.

Measure: A team admin creates one team-wide category and assigns an existing channel and a new channel to it. A member who did not create the category sees both channels in that category. A system admin can change that category from the channels view. Promoting a personal category, by a team admin or a system admin, makes its channels show in that shared category for every member of those channels.

The team-wide category is the shipped managed category. This pass does not add a second category type, and it does not change Default category or the System Console Channel category sorting toggle.

Decider: Cursor Agent. Lighthouse and verified are still drafts, listed under Needs confirmation.

## Chosen option

Option A, chosen by autopilot. B and C stayed eligible and were not built.

Create and promote open from the category menu that already has Create New Category. Each write is its own dialog, and the dialog lists the channels and the effect before the button can commit. A system admin manages one managed category from a menu on that category's header: Rename Category, Add Channels, and Remove Channels. There is no Delete Category on that header. The category leaves the sidebar when its last visible channel is removed.

A team admin who is not a system admin can create and promote, and does not get the header menu. A channel admin keeps Managed category (optional) on one channel and cannot promote a personal category. A member sees the category and cannot move or favorite a channel out of it. A team admin of another team sees none of the new actions on this team.

## Prototype

Playground route: `/prototypes/mm-62358`. Manifest id: `mm-62358`.

Seventeen scenes, one per state in `design/mm-62358/state-matrix.yaml`. The scene switcher is the way to open them outside the walkthrough. The flag-on, licensed state is the only one drawn.

| Scene                  | Who                | What it shows                                                         |
| ---------------------- | ------------------ | --------------------------------------------------------------------- |
| team-admin-menu        | Team admin         | CHANNELS menu, with Create Managed Category under Create New Category |
| create-managed-empty   | Team admin         | Create Managed Category, Create off                                   |
| create-managed-ready   | Team admin         | Customer launch reviews, three channels, Create on                    |
| create-managed-loading | Team admin         | Create in progress                                                    |
| create-managed-error   | Team admin         | Launch pad named as unchanged                                         |
| new-channel            | Channel admin      | Weekly status, Managed category set to Customer launch reviews        |
| channel-settings       | Channel admin      | Roadmap, same field, unsaved                                          |
| channel-admin-menu     | Channel admin      | Project Orion menu, no Create and no Promote                          |
| promote-menu           | Team admin         | Promote to Managed Category on Project Orion                          |
| promote-confirm        | Team admin         | Moving and Staying in Project Orion                                   |
| system-admin-menu      | System admin       | Customer launch reviews header menu                                   |
| rename-category        | System admin       | Rename to Launch program, channels you can see                        |
| add-channels           | System admin       | Roadmap selected to add                                               |
| remove-channels        | System admin       | Off-Topic checked to remove                                           |
| member-sidebar         | Member             | Customer launch reviews above personal categories, channel menu open  |
| team-admin-header      | Team admin         | Managed header with no options button                                 |
| other-team-admin       | Other team's admin | Project Orion menu with no admin rows                                 |

Strings are in `design/mm-62358/copy.yaml` and `src/pages/prototypes/mm-62358/copy.ts`. Reused strings keep their `en.json` keys. New strings use a `managed_category.*` key and are marked `new`.

Limits in this prototype, from the verify pass. Do not copy them into production:

- Create on the error scene still applies the channels and closes. A failed channel should stay unchanged and the dialog should stay open.
- New channel and Channel Settings accept a managed name shorter than 2 characters, then close. The name should be empty or at least 2 characters before commit.
- Rename onto a name that already belongs to a managed category merges the channels without saying so. Block that name, or say that the channels join the existing category.
- A menu item that closes the menu without opening a dialog does not return focus to the menu button. Escape does.
- When Create, Promote, or Rename is off because the name is under 2 characters, the dialog does not say why.
- A muted channel's menu says Unmute. The shipped string is Unmute Channel.
- New channel and Channel Settings do not show the shipped Default category field beside Managed category.

## Walkthrough

Walkthrough id: `mm-62358`. Registered with `useRegisterWalkthrough` from `src/pages/prototypes/mm-62358/mm62358Walkthrough.ts`.

Open `/prototypes/mm-62358?walkthrough=1&step=overview`. Start walkthrough in the top bar enters at the first step. Jump to, Back, Next, and Exit are the walkthrough chrome. Exit clears the query. Each step opens the scene named below. Focus rings a control, a menu, a field, or a list. None rings the whole sidebar or the whole channel.

| Step              | Scene                  | Ring                           |
| ----------------- | ---------------------- | ------------------------------ |
| overview          | team-admin-menu        | none                           |
| create-menu       | team-admin-menu        | Create Managed Category        |
| create-empty      | create-managed-empty   | Name and channel fields        |
| create-ready      | create-managed-ready   | Create                         |
| create-saving     | create-managed-loading | Create, busy                   |
| create-error      | create-managed-error   | Launch pad is unchanged        |
| new-channel       | new-channel            | Managed category (optional)    |
| channel-settings  | channel-settings       | Managed category (optional)    |
| channel-admin     | channel-admin-menu     | Personal category menu         |
| promote-menu      | promote-menu           | Promote to Managed Category    |
| promote-confirm   | promote-confirm        | Moving and staying lists       |
| system-admin-menu | system-admin-menu      | Header menu                    |
| rename            | rename-category        | Channels you can see           |
| add-channels      | add-channels           | Channels field                 |
| remove-channels   | remove-channels        | Channel checkboxes             |
| member            | member-sidebar         | Channel menu on Weekly status  |
| team-admin-header | team-admin-header      | Customer launch reviews header |
| other-team        | other-team-admin       | Personal category menu         |

## Production translation

Build this in the webapp, not from `@mattermost/compass-proto`. The playground sidebar, header, and shell are prototypes of the shipped channel sidebar.

| Prototype                           | Production                                                                                                                                                                                                              |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Category sidebar                    | `webapp/channels/src/components/sidebar/`. Keep the folder glyph on a managed header (`sidebar_category_header.tsx`). Members keep no menu, no drag, and no drop.                                                       |
| Category menu                       | The MUI menu in `sidebar_category_menu/`. Add Create Managed Category after Create New Category. Add Promote to Managed Category with Rename Category and Delete Category. Do not use proto `ChannelCategoryMenu`.      |
| Managed header menu                 | New, on the managed header, system admin only. Rows: Rename Category, Add Channels, Remove Channels. Trigger stays `SidebarMenuTrigger`, accessible name `{name} category options`.                                     |
| Dialogs                             | `GenericModal`, which Create New Category already uses. One primary button. Remove uses the destructive style. Cancel stays the other button.                                                                           |
| Category name on Create and Promote | The shipped category selector: creatable, folder glyph, prefix `Create new category: `. At least 2 characters, no 22-character cap.                                                                                     |
| Category name on Rename             | A text field prefilled with the current name. Picking another existing managed name must not silently merge.                                                                                                            |
| Channel picker on Create and Add    | A multi-select of joined channels on this team, excluding direct messages, group messages, channels already in the category, and channels an access policy already denies.                                              |
| Remove                              | A checkbox for each visible channel, none checked until the person checks one. The channels are on screen before Remove.                                                                                                |
| New channel and Channel Settings    | Keep `managed_category.label` and `managed_category.placeholder`. Keep Default category as it ships. Direct and group messages show neither field.                                                                      |
| Member channel menu                 | Keep the shipped disabled Favorite and Move to... strings.                                                                                                                                                              |
| Writes                              | One `managed_category_name` patch per channel (`server/channels/api4/channel.go`). There is no bulk patch. A failure leaves that channel as it was.                                                                     |
| Who sees the action                 | Create and Promote when `isCurrentUserSystemAdmin` or the current team grants `manage_channel_roles`. Header rename, add, and remove when `isCurrentUserSystemAdmin`. A channel admin is not offered Create or Promote. |

Copy keys are the `status: new` rows in `design/mm-62358/copy.yaml`. Add them to `webapp/channels/src/i18n/en.json` only. Do not edit other locale catalogs.

Mobile admin assignment, agents creating categories, a System Console page, and hiding personal categories stay out. Personal categories stay on the sidebar.

## Needs confirmation

- outcome_headline: [INFERRED] Allow admins to create default sidebar categories and assign channels to them. Added by triage.
- lighthouse_name: [AI DRAFT] No lighthouse customer is named in the source.
- verified: [AI DRAFT] Not verified.
- Who can promote an existing personal category to team-wide? The source marks this TBD. Answer this run used: team admins and system admins. Channel admins keep the per-channel field. Members cannot promote.
- Does "team-wide category" mean the shipped managed category, or a new kind? Answer this run used: the shipped managed category.
- What "manage all categories in the channels view" includes. Answer this run used: in the current team, a system admin renames, adds, or removes on each managed category built from channels they can already read. No separate delete. The category leaves when its last visible channel is removed.
- Can a team-wide category exist with no channels? Answer this run used: no.
- Is the Figma file "Default Channels - Team Settings" the spec? Answer this run used: no. It was not opened.
- baseline_images: not compared with shipped screens. No logged-in server was available to capture the managed-category state.
