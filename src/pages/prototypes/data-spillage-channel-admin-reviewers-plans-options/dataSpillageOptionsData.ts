import alexAvatar from '@/assets/avatars/Darius Cole.png';
import elenaAvatar from '@/assets/avatars/Sofia Bauer.png';
import jonahAvatar from '@/assets/avatars/Ethan Brooks.png';
import marcusAvatar from '@/assets/avatars/Marco Rinaldi.png';
import priyaAvatar from '@/assets/avatars/Leila Haddad.png';
import samAvatar from '@/assets/avatars/Isabella Cruz.png';
import type { ComboboxOption } from '@mattermost/compass-ui/components/combobox';

/**
 * Playground portraits stand in for these fictional members.
 * The file names are not their names.
 */
export const ELENA_AVATAR = elenaAvatar;
export const JONAH_AVATAR = jonahAvatar;

export const TEAM_NAME = 'Acme Co.';

export type ReviewerSource =
    | 'global'
    | 'system-admin'
    | 'team-admin'
    | 'channel-admin'
    | 'added';

export type ReviewerPerson = {
    id: string;
    name: string;
    avatar: string;
    source: ReviewerSource;
};

/** Reviewers set on Data Spillage Handling. Which of them can read depends on the channel. */
export const SERVER_REVIEWERS: ReviewerPerson[] = [
    { id: 'alex-kim', name: 'Alex Kim', avatar: alexAvatar, source: 'global' },
    { id: 'priya-shah', name: 'Priya Shah', avatar: priyaAvatar, source: 'global' },
    { id: 'admin', name: 'admin', avatar: '', source: 'system-admin' },
    { id: 'marcus-lee', name: 'Marcus Lee', avatar: marcusAvatar, source: 'team-admin' },
];

export const CHANNEL_ADMINS: ReviewerPerson[] = [
    { id: 'elena-vasquez', name: 'Elena Vasquez', avatar: elenaAvatar, source: 'channel-admin' },
];

/** Channel members who can read the channel and can be added as reviewers. */
export const ADDABLE_MEMBERS: ReviewerPerson[] = [
    { id: 'jonah-hale', name: 'Jonah Hale', avatar: jonahAvatar, source: 'added' },
    { id: 'sam-ortiz', name: 'Sam Ortiz', avatar: samAvatar, source: 'added' },
];

/** Sample channels a reviewer can switch between, outside the product frame. */
export type ChannelSample = 'restricted' | 'no-admin' | 'readable';

export type ChannelProfile = {
    label: string;
    name: string;
    /** Membership policy (attribute-based access) on. */
    abac: boolean;
    /** Ids of reviewers from System Console who pass the channel's read check. */
    readers: string[];
    admins: ReviewerPerson[];
};

export const CHANNEL_SAMPLES: Record<ChannelSample, ChannelProfile> = {
    restricted: {
        label: 'No global reviewer can read',
        name: 'Program Alpha',
        abac: true,
        readers: [],
        admins: CHANNEL_ADMINS,
    },
    'no-admin': {
        label: 'No global reviewer, no channel admin',
        name: 'Program Bravo',
        abac: true,
        readers: [],
        admins: [],
    },
    readable: {
        label: 'Global reviewers can read',
        name: 'Logistics Planning',
        abac: false,
        // Private channel: the team admin isn't a member, so can't read it.
        readers: ['alex-kim', 'priya-shah', 'admin'],
        admins: CHANNEL_ADMINS,
    },
};

/** Channel-level reviewer choices, shared by both options. */
export type ChannelReviewerState = {
    /** Effective value. Starts from the server's Channel Administrators checkbox. */
    channelAdmins: boolean;
    added: string[];
};

export function channelReviewers(
    state: ChannelReviewerState,
    channel: ChannelProfile,
): ReviewerPerson[] {
    return [
        ...SERVER_REVIEWERS.filter((person) => channel.readers.includes(person.id)),
        ...(state.channelAdmins ? channel.admins : []),
        ...ADDABLE_MEMBERS.filter((person) => state.added.includes(person.id)),
    ];
}

export const OTHER_REVIEWERS_LABEL = 'Other reviewers';

export const CHANNEL_ADMINS_HELP =
    'Channel administrators review quarantined messages from this channel.';

export const CHANNEL_ADMINS_NONE = 'This channel has no channel administrators';

/**
 * One line in place of the System Console roles. Counts only
 * reviewers who can read the channel, since only they are sent its reports.
 * "Global reviewers" becomes "team reviewers" when Same reviewers for all teams
 * is False.
 */
export function serverReviewersSummary(channel: ChannelProfile): string | null {
    const count = channel.readers.length;
    if (count === 0) {
        return null; // Nothing to say: only the controls below apply.
    }
    return `${count} global ${count === 1 ? 'reviewer' : 'reviewers'} will be sent quarantined messages from this channel for review.`;
}

export const NO_REVIEWER_TITLE = 'No one can review quarantined messages from this channel';

export const NO_REVIEWER_DESCRIPTION =
    'Add a reviewer who can read this channel. Until then, Quarantine for Review is hidden in this channel.';

export const ADDED_REVIEWERS_HELP =
    'Channel members who can read this channel. People you add also get its open reports.';

/**
 * How many channels have no reviewer who can read them, given the draft value
 * of the Channel Administrators checkbox. Program Alpha's only eligible
 * reviewer is its channel admin; Program Bravo has no channel admin.
 */
export function channelsWithoutReviewersCount(channelAdmins: boolean): number {
    return channelAdmins ? 1 : 2;
}

// System Console warning. Gives a count and names no channel: the admin
// reading it may not be allowed to see which channels are affected.
export function noEligibleReviewersTitle(count: number): string {
    return count === 1
        ? '1 channel has no eligible content reviewer'
        : `${count} channels have no eligible content reviewer`;
}

export function noEligibleReviewersDescription(channelAdmins: boolean): string {
    const base =
        'Membership rules can keep the reviewers above out of a channel. Quarantine for Review is hidden in those channels until someone who can read them is a reviewer.';
    return channelAdmins
        ? base
        : `${base} Checking Channel Administrators lets each channel’s admins review it.`;
}

/** Confirmation when a save leaves the channel with no eligible reviewer. */
export const ZERO_REVIEWERS_CONFIRM_TITLE = 'Save with no reviewers?';

export const ZERO_REVIEWERS_CONFIRM_BODY =
    'No one who can read this channel will review its quarantined messages. Quarantine for Review will be hidden in this channel until a reviewer is added.';

/** Saved Data Spillage Handling values that other scenes read. */
export type ReviewerSettings = {
    channelAdmins: boolean;
    perChannel: boolean;
};

export const DEFAULT_REVIEWER_SETTINGS: ReviewerSettings = {
    channelAdmins: false,
    perChannel: false,
};

// Shipped help text, extended by one sentence for Channel Administrators.
export const ADDITIONAL_REVIEWERS_HELP =
    'If enabled, system administrators will be sent quarantined posts for review from every team that they are a part of. Team administrators will only be sent quarantined posts for review from their respective teams. Channel administrators will only be sent quarantined posts for review from their respective channels.';

export const ADDITIONAL_REVIEWERS_OPEN_REPORTS =
    'Reviewers you add here also receive reports that are still open.';

export const PER_CHANNEL_LABEL = 'Allow reviewers to be set per channel';

export const PER_CHANNEL_HELP =
    'When true, reviewers can be changed for each channel in Channel Settings and on the channel’s page in System Console. This also adds the Manage Content Reviewers permission to System Console > Permissions, granted to Channel Administrators by default.';

export const CONTENT_REVIEWERS_HELP =
    'Define who should review content in your environment.';

export const NOTIFICATION_HELP =
    'Choose who receives notifications from the System bot when content is quarantined and reviewed.';

export const ADDITIONAL_SETTINGS_HELP =
    'Configure how you want the quarantine to behave.';




/** Backup-reviewer option (separate, not in the initial scope). */
export const BACKUP_OPTIONS = [
    { value: 'always', label: 'For every channel' },
    {
        value: 'fallback',
        label: 'Only for channels with no channel reviewer who can read them',
    },
] as const;

export type BackupValue = (typeof BACKUP_OPTIONS)[number]['value'];

export function centralReviewersName(sameForAllTeams: boolean) {
    return sameForAllTeams ? 'global reviewers' : 'team reviewers';
}

export function backupLabel(sameForAllTeams: boolean) {
    return `Send reports to ${centralReviewersName(sameForAllTeams)}`;
}

export function backupHelp(sameForAllTeams: boolean) {
    const who = sameForAllTeams
        ? 'Global reviewers are the people selected above'
        : 'Team reviewers are the people selected for each team above';
    return `${who}, plus System Administrators and Team Administrators when checked. Channel reviewers are a channel’s administrators, when Channel Administrators is checked, and anyone added in the channel’s settings. A reviewer who can’t read a channel never receives its reports.`;
}

/** Global reviewers picked on Data Spillage Handling. */
export const GLOBAL_REVIEWER_OPTIONS: ComboboxOption[] = SERVER_REVIEWERS.filter(
    (person) => person.source === 'global',
).map((person) => ({
    value: person.id,
    label: person.name,
    leadingAvatar: { src: person.avatar, alt: person.name },
}));

export const GLOBAL_REVIEWERS_LABEL = 'Global reviewers';

/**
 * Shown on Save when Same reviewers for all teams is True and no one would
 * review. Replaces the shipped "Common reviewers or additional reviewers must
 * be set when "Same reviewers for all teams" is enabled."
 */
export const NO_GLOBAL_REVIEWERS_ERROR =
    'Add a global reviewer, or check System Administrators, Team Administrators or Channel Administrators.';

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

export const ADDABLE_OPTIONS: ComboboxOption[] = ADDABLE_MEMBERS.map(
    (person) => ({
        value: person.id,
        label: person.name,
        secondaryLabel: 'Channel member',
        leadingAvatar: { src: person.avatar, alt: person.name },
    }),
);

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
