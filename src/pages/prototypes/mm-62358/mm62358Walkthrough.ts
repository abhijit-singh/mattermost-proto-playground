import type { WalkthroughDocument } from '@/walkthrough';

/** Guided handoff for managed categories (MM-62358, option A). */
export const managedCategoriesWalkthrough: WalkthroughDocument = {
  prototypeId: 'mm-62358',
  title: 'Managed categories',
  intent:
    'A team admin creates one managed category, assigns channels, and every member of those channels sees them there.',
  sections: [
    { id: 'overview', label: 'Overview' },
    { id: 'create', label: 'Create' },
    { id: 'assign', label: 'Add a channel' },
    { id: 'promote', label: 'Promote' },
    { id: 'manage', label: 'System admin' },
    { id: 'members', label: 'Who sees what' },
  ],
  steps: [
    {
      id: 'overview',
      section: 'overview',
      title: 'One category for every member',
      lead: 'A managed category groups the same channels for every member who has joined them. Today each person builds that group by hand.',
      lookFor: ['Contributors sidebar', 'Category menu on CHANNELS'],
      bullets: [
        'Create and promote are for a team admin or a system admin on this team.',
        'Rename, add, and remove from the sidebar are for a system admin.',
        'A member sees the category and cannot drag a channel out of it.',
      ],
      scene: 'team-admin-menu',
    },
    {
      id: 'create-menu',
      section: 'create',
      title: 'Create from the category menu',
      lead: 'Create Managed Category sits under Create New Category. The personal item stays.',
      lookFor: ['Create Managed Category'],
      bullets: [
        'A team admin and a system admin see this row.',
        'A member, a channel admin, and a team admin of another team do not.',
      ],
      scene: 'team-admin-menu',
      focus: {
        id: 'create-managed-item',
        emphasis: 'ring',
        notePlacement: 'right',
        note: {
          title: 'Same menu as today',
          points: [
            'Create New Category still makes a personal category.',
            'Create Managed Category is the shared one.',
          ],
        },
      },
    },
    {
      id: 'create-empty',
      section: 'create',
      title: 'Name it and pick a channel',
      lead: 'Create stays off until the name is at least 2 characters and one channel is selected.',
      lookFor: ['Category name', 'Channels', 'Create'],
      bullets: [
        'The name can be a new one, or a managed category already on a channel this person has joined.',
        'Direct messages, group messages, and a channel an access policy denies are not in the list.',
        'A category with no channel is not created.',
      ],
      scene: 'create-managed-empty',
      focus: {
        id: 'create-fields',
        emphasis: 'ring',
      },
    },
    {
      id: 'create-ready',
      section: 'create',
      title: 'Ready to create',
      lead: 'Customer launch reviews is named, and Town Square, Off-Topic, and Launch pad are selected. Create can run.',
      lookFor: ['Customer launch reviews', 'Create'],
      bullets: [
        'The sentence under the fields says members cannot drag those channels out.',
        'Later changes go through Managed category in Channel Settings.',
      ],
      scene: 'create-managed-ready',
      focus: {
        id: 'commit-button',
        emphasis: 'ring',
        note: {
          title: 'Create is on',
          points: [
            'One confirm writes the category onto each selected channel.',
            'Cancel writes nothing.',
          ],
        },
      },
    },
    {
      id: 'create-saving',
      section: 'create',
      title: 'Saving',
      lead: 'Create shows that the channels are being updated. The dialog stays up.',
      lookFor: ['Create, busy'],
      bullets: ['Cancel is still there until the save finishes.'],
      scene: 'create-managed-loading',
      focus: {
        id: 'commit-button',
        emphasis: 'ring',
        note: {
          title: 'Still in the dialog',
          points: ['The button shows the save in progress.'],
        },
      },
    },
    {
      id: 'create-error',
      section: 'create',
      title: 'A channel that did not change',
      lead: 'If a channel cannot be updated, the dialog stays open and names that channel.',
      lookFor: ['Launch pad is unchanged'],
      bullets: [
        'Only a channel that was already on screen is named.',
        'Choose Create to try again.',
      ],
      scene: 'create-managed-error',
      focus: {
        id: 'create-error',
        emphasis: 'ring',
      },
    },
    {
      id: 'new-channel',
      section: 'assign',
      title: 'A new channel',
      lead: 'Creating a channel still uses Managed category (optional). Weekly status is set to Customer launch reviews.',
      lookFor: ['Managed category (optional)', 'Weekly status'],
      bullets: [
        'The field stays optional.',
        'Direct messages and group messages do not show it.',
      ],
      scene: 'new-channel',
      focus: {
        id: 'managed-field',
        emphasis: 'ring',
      },
    },
    {
      id: 'channel-settings',
      section: 'assign',
      title: 'An existing channel',
      lead: 'Channel Settings keeps the same Managed category field. Roadmap is being added to Customer launch reviews.',
      lookFor: ['Info', 'Managed category (optional)', 'Save'],
      bullets: [
        'A channel admin can set this on a channel they administer.',
        'Save is available because the field changed.',
      ],
      scene: 'channel-settings',
      focus: {
        id: 'managed-field',
        emphasis: 'ring',
      },
    },
    {
      id: 'channel-admin',
      section: 'promote',
      title: 'A channel admin cannot promote',
      lead: 'On Project Orion, a channel admin gets the personal category menu. Promote to Managed Category is not there, and neither is Create Managed Category.',
      lookFor: ['Project Orion category options', 'Create New Category'],
      bullets: [
        'They still set Managed category on one channel from Channel Settings.',
        'They cannot turn the whole personal category into a managed one.',
      ],
      scene: 'channel-admin-menu',
      focus: {
        id: 'personal-menu',
        emphasis: 'ring',
        notePlacement: 'right',
        note: {
          title: 'Personal menu only',
          points: [
            'Rename, delete, and sort stay personal.',
            'No Promote row.',
          ],
        },
      },
    },
    {
      id: 'promote-menu',
      section: 'promote',
      title: 'Promote a personal category',
      lead: 'A team admin on this team sees Promote to Managed Category on a personal category that has a channel that can move.',
      lookFor: ['Promote to Managed Category', 'Project Orion'],
      bullets: [
        'It sits with Rename Category and Delete Category.',
        'A member does not see it.',
      ],
      scene: 'promote-menu',
      focus: {
        id: 'promote-item',
        emphasis: 'ring',
        notePlacement: 'right',
        note: {
          title: 'Whole category',
          points: [
            'This opens a confirm. It does not promote on the click.',
            'The personal category is not deleted.',
          ],
        },
      },
    },
    {
      id: 'promote-confirm',
      section: 'promote',
      title: 'What moves, and what stays',
      lead: 'Moving lists the channels that will join the managed category. Staying in Project Orion lists the ones that will not.',
      lookFor: ['Moving', 'Staying in Project Orion', 'Promote'],
      bullets: [
        'Roadmap can move. Aiko Tan is a direct message, Design sync is a group message, and Budget is denied by an access policy.',
        'The name starts as Project Orion and can be edited.',
        'Promote stays off until the name is at least 2 characters.',
      ],
      scene: 'promote-confirm',
      focus: {
        id: 'promote-lists',
        emphasis: 'ring',
      },
    },
    {
      id: 'system-admin-menu',
      section: 'manage',
      title: 'Manage from the category header',
      lead: 'A system admin opens Customer launch reviews category options. The menu is Rename Category, Add Channels, and Remove Channels.',
      lookFor: [
        'Customer launch reviews',
        'Rename Category',
        'Add Channels',
        'Remove Channels',
      ],
      bullets: [
        'There is no Mute, Sort, Delete, or Mark as read.',
        'A team admin who is not a system admin does not get this button.',
        'The folder stays, and the header still collapses.',
      ],
      scene: 'system-admin-menu',
      focus: {
        id: 'managed-menu',
        emphasis: 'ring',
        notePlacement: 'right',
        note: {
          title: 'This category only',
          points: [
            'Each managed category is managed from its own header.',
            'There is no separate list of every category.',
          ],
        },
      },
    },
    {
      id: 'rename',
      section: 'manage',
      title: 'Rename the channels you can see',
      lead: 'Rename lists Town Square, Off-Topic, and Launch pad. A channel this admin has not joined keeps its current name.',
      lookFor: ['Channels you can see', 'Launch program'],
      bullets: [
        'The field starts as the current name. Rename stays off until it changes and is at least 2 characters.',
        'A member who is in a renamed channel and a channel this admin has not joined can see two categories.',
      ],
      scene: 'rename-category',
      focus: {
        id: 'rename-channels',
        emphasis: 'ring',
      },
    },
    {
      id: 'add-channels',
      section: 'manage',
      title: 'Add a channel',
      lead: 'Add Channels to Category uses the same channel picker as Create. Roadmap is selected. Channels already in the category are not offered.',
      lookFor: ['Channels', 'Roadmap'],
      bullets: [
        'Add stays off until one channel is selected.',
        'The sentence matches Create: members cannot drag the channel out.',
      ],
      scene: 'add-channels',
      focus: {
        id: 'add-field',
        emphasis: 'ring',
      },
    },
    {
      id: 'remove-channels',
      section: 'manage',
      title: 'Remove a channel',
      lead: 'Remove Channels lists the channels in the category as checkboxes. Off-Topic is checked. Remove stays off until one is checked.',
      lookFor: ['Off-Topic', 'Remove'],
      bullets: [
        'Removing a channel does not remove anyone from it.',
        'If every visible channel is removed, the category leaves this sidebar.',
        'There is no Delete Category control.',
      ],
      scene: 'remove-channels',
      focus: {
        id: 'remove-checks',
        emphasis: 'ring',
      },
    },
    {
      id: 'member',
      section: 'members',
      title: 'What a member sees',
      lead: 'Marco did not create Customer launch reviews. It sits above his other categories, with Weekly status in it. The channel menu is open.',
      lookFor: [
        'Customer launch reviews',
        'Weekly status',
        'Favorite',
        'Move to...',
      ],
      bullets: [
        'The channel is not also in Channels or in a personal category.',
        'Favorite and Move to... are unavailable, with the shipped explanations.',
        'Favorites, Design notes, Channels, and Direct messages are still his.',
      ],
      scene: 'member-sidebar',
      focus: {
        id: 'channel-menu',
        emphasis: 'ring',
        notePlacement: 'right',
        note: {
          title: 'Cannot move it out',
          points: [
            'Favorite and Move to... stay disabled.',
            'Channel Settings is where the category changes.',
          ],
        },
      },
    },
    {
      id: 'team-admin-header',
      section: 'members',
      title: 'A team admin does not get the header menu',
      lead: 'Leonard can create and promote. On Customer launch reviews he gets the folder and the collapse control, and no category options button.',
      lookFor: ['Customer launch reviews', 'Folder'],
      bullets: [
        'Rename, add, and remove from the header are system admin only.',
        'He can still change one channel from Channel Settings.',
      ],
      scene: 'team-admin-header',
      focus: {
        id: 'managed-header',
        emphasis: 'ring',
        notePlacement: 'right',
        note: {
          title: 'No options button',
          points: [
            'The header collapses, and the folder stays.',
            'There is no menu on this row.',
          ],
        },
      },
    },
    {
      id: 'other-team',
      section: 'members',
      title: 'Another team’s admin',
      lead: 'Arjun administers a different team. On Contributors, Project Orion’s menu has no Create Managed Category and no Promote.',
      lookFor: ['Project Orion category options', 'Create New Category'],
      bullets: [
        'The actions follow the role on the team he is looking at.',
        'He still has the personal category menu.',
      ],
      scene: 'other-team-admin',
      focus: {
        id: 'personal-menu',
        emphasis: 'ring',
        notePlacement: 'right',
        note: {
          title: 'This team only',
          points: [
            'Being a team admin elsewhere does not show the admin rows here.',
          ],
        },
      },
    },
  ],
};
