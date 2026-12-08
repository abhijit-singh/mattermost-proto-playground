/**
 * System Scheme permission rows as the current System Console shows them,
 * plus the new Manage Content Reviewers rows (`perChannelOnly`), which
 * appear only while Allow reviewers to be set per channel is True.
 */
export type PermissionNode = {
    id: string;
    label: string;
    description?: string;
    /** Value comes from All Members; the checkbox is read-only. */
    inherited?: boolean;
    checked?: boolean;
    perChannelOnly?: boolean;
    children?: PermissionNode[];
};

const inherited = (id: string, label: string): PermissionNode => ({
    id,
    label,
    inherited: true,
});

const quarantineReviewers = (
    id: string,
    scope: 'public' | 'private',
): PermissionNode => ({
    id,
    label: 'Manage Content Reviewers',
    description: `Choose who reviews quarantined messages in ${scope} channels.`,
    checked: true,
    perChannelOnly: true,
});

export const CHANNEL_ADMIN_PERMISSIONS: PermissionNode[] = [
    {
        id: 'ca-public',
        label: 'Manage Public Channels',
        description:
            'Join, create and archive channels, manage settings and members.',
        children: [
            inherited('ca-public-settings', 'Manage Channel Settings'),
            inherited('ca-public-members', 'Manage Channel Members'),
            inherited('ca-public-archive', 'Archive Channels'),
            {
                id: 'ca-public-convert',
                label: 'Convert to private',
                description: 'Convert public channels to private',
                checked: false,
            },
            inherited('ca-public-bookmarks', 'Manage Bookmarks'),
            {
                id: 'ca-public-banner',
                label: 'Manage Channel Banner',
                description: 'Enable, disable and edit channel banner.',
                checked: true,
            },
            {
                id: 'ca-public-translation',
                label: 'Manage Channel Auto Translation',
                description:
                    'Enable or disable auto translations for public channels.',
                checked: true,
            },
            quarantineReviewers('ca-public-quarantine', 'public'),
        ],
    },
    {
        id: 'ca-private',
        label: 'Manage Private Channels',
        description: 'Create and archive channels, manage settings and members.',
        children: [
            inherited('ca-private-settings', 'Manage Channel Settings'),
            inherited('ca-private-members', 'Manage Channel Members'),
            inherited('ca-private-archive', 'Archive Channels'),
            inherited('ca-private-bookmarks', 'Manage Bookmarks'),
            {
                id: 'ca-private-banner',
                label: 'Manage Channel Banner',
                description: 'Enable, disable and edit channel banner.',
                checked: true,
            },
            {
                id: 'ca-private-translation',
                label: 'Manage Channel Auto Translation',
                description:
                    'Enable or disable auto translations for private channels.',
                checked: true,
            },
            {
                id: 'ca-private-access',
                label: 'Manage Channel Access Control Policy',
                description:
                    'Configure attribute-based access control policy for channels.',
                checked: true,
            },
            quarantineReviewers('ca-private-quarantine', 'private'),
        ],
    },
    {
        id: 'ca-posts',
        label: 'Manage Posts',
        description: 'Write, edit and delete posts.',
        children: [
            {
                id: 'ca-posts-edit',
                label: 'Edit Posts',
                description: "Edit own and others' posts.",
                children: [
                    inherited('ca-posts-edit-own', 'Edit Own Posts'),
                    {
                        id: 'ca-posts-edit-others',
                        label: "Edit Others' Posts",
                        description: "Allow users to edit others' posts.",
                        checked: false,
                    },
                ],
            },
            inherited('ca-posts-attachments', 'Edit Attachments'),
            {
                id: 'ca-posts-delete',
                label: 'Delete Posts',
                description: "Delete own and others' posts.",
                children: [
                    inherited('ca-posts-delete-own', 'Delete Own Posts'),
                    {
                        id: 'ca-posts-delete-others',
                        label: "Delete Others' Posts",
                        description: 'Posts made by other users can be deleted.',
                        checked: false,
                    },
                ],
            },
            inherited('ca-posts-reactions', 'Post Reactions'),
            inherited('ca-posts-channel-mentions', 'Channel Mentions'),
            inherited('ca-posts-group-mentions', 'Group Mentions'),
            inherited('ca-posts-create', 'Create Posts'),
        ],
    },
];

export const TEAM_ADMIN_PERMISSIONS: PermissionNode[] = [
    {
        id: 'ta-teams',
        label: 'Teams',
        description: 'Manage team members.',
        children: [
            {
                id: 'ta-teams-add',
                label: 'Add Team Members',
                description:
                    'Add team members, send email invites and share team invite link.',
                checked: false,
            },
            inherited('ta-teams-guests', 'Invite guests'),
            {
                id: 'ta-teams-membership',
                label: 'Manage channel membership policies',
                description:
                    'Manage attribute based membership policies for channels in the team.',
                checked: true,
            },
        ],
    },
    {
        id: 'ta-public',
        label: 'Manage Public Channels',
        description:
            'Join, create and archive channels, manage settings and members.',
        children: [
            inherited('ta-public-create', 'Create Channels'),
            inherited('ta-public-settings', 'Manage Channel Settings'),
            inherited('ta-public-members', 'Manage Channel Members'),
            inherited('ta-public-archive', 'Archive Channels'),
            {
                id: 'ta-public-convert',
                label: 'Convert to private',
                description: 'Convert public channels to private',
                checked: true,
            },
            inherited('ta-public-bookmarks', 'Manage Bookmarks'),
            {
                id: 'ta-public-banner',
                label: 'Manage Channel Banner',
                description: 'Enable, disable and edit channel banner.',
                checked: true,
            },
            {
                id: 'ta-public-translation',
                label: 'Manage Channel Auto Translation',
                description:
                    'Enable or disable auto translations for public channels.',
                checked: false,
            },
            quarantineReviewers('ta-public-quarantine', 'public'),
        ],
    },
    {
        id: 'ta-private',
        label: 'Manage Private Channels',
        description: 'Create and archive channels, manage settings and members.',
        children: [
            inherited('ta-private-create', 'Create Channels'),
            inherited('ta-private-settings', 'Manage Channel Settings'),
            inherited('ta-private-members', 'Manage Channel Members'),
            inherited('ta-private-archive', 'Archive Channels'),
            {
                id: 'ta-private-convert',
                label: 'Convert to public',
                description: 'Convert private channels to public',
                checked: true,
            },
            inherited('ta-private-bookmarks', 'Manage Bookmarks'),
            {
                id: 'ta-private-banner',
                label: 'Manage Channel Banner',
                description: 'Enable, disable and edit channel banner.',
                checked: true,
            },
            {
                id: 'ta-private-translation',
                label: 'Manage Channel Auto Translation',
                description:
                    'Enable or disable auto translations for private channels.',
                checked: false,
            },
            {
                id: 'ta-private-access',
                label: 'Manage Channel Access Control Policy',
                description:
                    'Configure attribute-based access control policy for channels.',
                checked: true,
            },
            quarantineReviewers('ta-private-quarantine', 'private'),
        ],
    },
];
