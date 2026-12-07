import elenaAvatar from '@/assets/avatars/Sofia Bauer.png';
import jonahAvatar from '@/assets/avatars/Ethan Brooks.png';
import type { ComboboxOption } from '@mattermost/compass-ui/components/combobox';

/**
 * Playground portraits stand in for these fictional members.
 * The file names are not their names.
 */
export const ELENA_AVATAR = elenaAvatar;
export const JONAH_AVATAR = jonahAvatar;

export const CHANNEL_ID = 'x7k2';

export const PLAN_A_CHANNEL_ADMINS_HELP =
    'When true, the current channel admins of a channel receive quarantined message reports for that channel, in addition to the reviewers above. When false, only the reviewers above receive them.';

export const PLAN_B_CHANNEL_ADMINS_HELP =
    'When true, channel admins receive quarantined message reports unless a channel turns them off. When false, they receive them only where a channel turns them on. Channels that have not chosen follow this setting.';

export const PLAN_A_SEND_SCOPE =
    'Turning this on sends open reports server-wide. Reports already delivered stay delivered. This cannot be undone.';

export const PLAN_B_SEND_SCOPE =
    'Saving the server setting updates only channels still on Follow server setting. Reports already delivered stay delivered. This cannot be undone.';

export const ABAC_SKIP_ASSUMPTION =
    'Assumption: a person who cannot read the channel is skipped at send time. Research says that skip is the plan, not today\u2019s behavior. This assumption fails if a person who cannot read the channel still receives the report.';

export const ELENA_MEMBER_VALUE = 'elena-vasquez';

export const ELENA_SKIP_LINE =
    'Elena Vasquez is skipped on the next report if she can no longer read the channel.';

export const ADDITIONAL_REVIEWERS_HELP =
    'If enabled, system administrators will be sent quarantined posts for review from every team that they are a part of. Team administrators will only be sent quarantined posts for review from their respective teams.';

export const CONTENT_REVIEWERS_HELP =
    'Define who should review content in your environment.';

export const NOTIFICATION_HELP =
    'Choose who receives notifications from the System bot when content is quarantined and reviewed.';

export const ADDITIONAL_SETTINGS_HELP =
    'Configure how you want the quarantine to behave.';

export const ADDITIONAL_PEOPLE_HELP =
    'They receive reports for this channel in addition to the System Console reviewers and, when included, the channel admins.';

export const ABAC_PICKER_HELP =
    'On an ABAC channel the picker would offer only members allowed to read the channel.';

export const PICKER_OPEN_POINT =
    'Not confirmed: the PRFAQ allowed any user on a non-ABAC channel. This sketch limits the picker to members.';

export const CHANNEL_SAVE_HELP =
    'Saving this block sends each open Pending or Assigned report for this channel to people who are now eligible and do not already have it. Reports already delivered stay delivered. This cannot be undone.';

export const PLAN_A_SAVE_ON =
    'Each open Pending or Assigned report on the server goes to channel admins who are now eligible and do not already have it. Reports already delivered stay delivered. This cannot be undone.';

export const PLAN_A_SAVE_OFF =
    'Channel admins are not added to later reports. Reports already delivered stay delivered.';

export const PLAN_B_SAVE_ON =
    'Channels that have not chosen follow this setting. A channel set to On or Off is left as it is. Each open Pending or Assigned report in a channel that follows the server goes to channel admins who are now eligible and do not already have it. Reports already delivered stay delivered. This cannot be undone.';

export const PLAN_B_SAVE_OFF =
    'Channel admins receive later reports only where a channel is On. A channel set to On or Off is left as it is. Reports already delivered stay delivered.';

export const QUARANTINE_REASONS = [
    'Inappropriate content',
    'Sensitive data',
    'Security concern',
    'Harassment or abuse',
    'Spam or phishing',
] as const;

export type NotificationTarget = {
    id: string;
    label: string;
    checked: boolean;
};

export type NotificationRow = {
    id: string;
    label: string;
    targets: NotificationTarget[];
};

export const NOTIFICATION_ROWS: NotificationRow[] = [
    {
        id: 'quarantined',
        label: 'Notify when content is quarantined',
        targets: [
            { id: 'reviewers', label: 'Reviewer(s)', checked: true },
            { id: 'author', label: 'Author', checked: false },
        ],
    },
    {
        id: 'assigned',
        label: 'Notify when a reviewer is assigned',
        targets: [{ id: 'reviewers', label: 'Reviewer(s)', checked: true }],
    },
    {
        id: 'removed',
        label: 'Notify when content is removed',
        targets: [
            { id: 'reviewers', label: 'Reviewer(s)', checked: true },
            { id: 'author', label: 'Author', checked: true },
            { id: 'reporter', label: 'Reporter', checked: true },
        ],
    },
    {
        id: 'dismissed',
        label: 'Notify when quarantine is dismissed',
        targets: [
            { id: 'reviewers', label: 'Reviewer(s)', checked: true },
            { id: 'author', label: 'Author', checked: false },
            { id: 'reporter', label: 'Reporter', checked: true },
        ],
    },
];

export const CHANNEL_MEMBERS: ComboboxOption[] = [
    {
        value: ELENA_MEMBER_VALUE,
        label: 'Elena Vasquez',
        secondaryLabel: 'Channel member',
        leadingAvatar: {
            src: ELENA_AVATAR,
            alt: 'Elena Vasquez',
        },
    },
    {
        value: 'jonah-hale',
        label: 'Jonah Hale',
        secondaryLabel: 'Channel member',
        leadingAvatar: {
            src: JONAH_AVATAR,
            alt: 'Jonah Hale',
        },
    },
];

export type PermissionRow = {
    label: string;
    help: string;
    guests: boolean | null;
    members: boolean;
};

export const CHANNEL_PERMISSIONS: PermissionRow[] = [
    {
        label: 'Create Posts',
        help: 'The ability for members and guests to create posts in the channel.',
        guests: true,
        members: true,
    },
    {
        label: 'Post Reactions',
        help: 'The ability for members and guests to post reactions.',
        guests: true,
        members: true,
    },
    {
        label: 'Manage Members',
        help: 'The ability for members to add and remove people.',
        guests: null,
        members: true,
    },
    {
        label: 'Channel Mentions',
        help: 'The ability for members and guests to use @all, @here and @channel.',
        guests: true,
        members: true,
    },
    {
        label: 'Manage Bookmarks',
        help: 'The ability for members to add, delete and sort bookmarks.',
        guests: null,
        members: true,
    },
];
