import type { WalkthroughDocument } from '@/walkthrough';

export const dataSpillageOptionsWalkthrough: WalkthroughDocument = {
    prototypeId: 'data-spillage-channel-admin-reviewers-plans-options',
    title: 'Channel admin reviewers',
    intent:
        'Let channel administrators review quarantined messages from their channels, and let a system administrator decide whether reviewers can be changed per channel.',
    sections: [
        { id: 'server', label: 'Server settings' },
        { id: 'channel', label: 'Per channel' },
        { id: 'option', label: 'Separate option' },
    ],
    steps: [
        {
            id: 'channel-admins-checkbox',
            section: 'server',
            title: 'Channel Administrators as a reviewer',
            lead: 'Channel Administrators is a third checkbox in Additional reviewers, next to System Administrators and Team Administrators. It starts unchecked.',
            lookFor: ['Additional reviewers', 'Channel Administrators'],
            bullets: [
                'Checked: each channel’s current channel administrators receive quarantined messages from that channel.',
                'The help text adds one sentence for channel administrators.',
                'Reviewers added here also receive reports that are still open.',
            ],
            scene: 'handling',
            focus: {
                id: 'additional-reviewers',
                emphasis: 'ring',
                note: {
                    title: 'Same group as the other roles',
                    points: [
                        'Server-wide, like the other two checkboxes.',
                        'Save enables after a change.',
                    ],
                },
            },
        },
        {
            id: 'global-reviewers',
            section: 'server',
            title: 'Global reviewers',
            lead: 'The shipped Reviewers field is now Global reviewers, the name the channel pages use for reviewers set in System Console. Save is blocked when no one would review.',
            lookFor: ['Global reviewers'],
            bullets: [
                'With Same reviewers for all teams True, Save needs a global reviewer or a checked box in Additional reviewers.',
                'Otherwise the field shows “Add a global reviewer, or check System Administrators, Team Administrators or Channel Administrators.” The footer shows “There are errors in the form above.”',
                'This replaces the shipped “Common reviewers or additional reviewers must be set when "Same reviewers for all teams" is enabled.”',
            ],
            scene: 'handling',
            focus: {
                id: 'global-reviewers',
                emphasis: 'ring',
                note: {
                    title: 'Try it',
                    points: ['Remove both people, uncheck all three boxes, then Save.'],
                },
            },
        },
        {
            id: 'per-channel-setting',
            section: 'server',
            title: 'Allow reviewers to be set per channel',
            lead: 'A new True/False row, False by default. While False, no channel can change its reviewers and nothing new appears anywhere else.',
            lookFor: ['Allow reviewers to be set per channel'],
            bullets: [
                'True adds a Content Reviewers section to Channel Settings and to the channel’s page in System Console.',
                'True also adds the Manage Content Reviewers permission to System Console > Permissions.',
            ],
            scene: 'handling',
            focus: {
                id: 'per-channel-setting',
                emphasis: 'ring',
                note: {
                    title: 'One switch for the whole feature',
                    points: ['False keeps reviewers server-only.'],
                },
            },
        },
        {
            id: 'no-reviewer-error',
            section: 'server',
            title: 'Channels with no eligible reviewer',
            lead: 'A warning under Additional reviewers counts the channels with no eligible content reviewer. Quarantine for Review is hidden in those channels until someone who can read them is a reviewer.',
            lookFor: ['no eligible content reviewer'],
            bullets: [
                'It gives a count and names no channel. A system administrator who can’t read a channel shouldn’t learn its name from here.',
                'It explains that membership rules cause it, and that checking Channel Administrators lets each channel’s admins review it.',
                'It follows unsaved changes: checking Channel Administrators lowers the count. No message is sent to system administrators.',
            ],
            scene: 'handling',
            focus: {
                id: 'no-reviewer-error',
                emphasis: 'ring',
                note: {
                    title: 'Generic on purpose',
                    points: ['Save stays enabled. Channels can also lose reviewers later.'],
                },
            },
        },
        {
            id: 'permission',
            section: 'channel',
            title: 'Manage Content Reviewers permission',
            lead: 'With the setting True, the System Scheme lists Manage Content Reviewers under Manage Public Channels and Manage Private Channels, checked for Channel Administrators.',
            lookFor: ['Manage Content Reviewers', 'Channel Administrators'],
            bullets: [
                'Unchecking it stops channel administrators from changing their channels’ reviewers.',
                'Team Override Schemes get the same rows, so one team can differ.',
            ],
            scene: 'permissions',
            focus: {
                id: 'quarantine-permission-ca-public-quarantine',
                emphasis: 'ring',
                note: {
                    title: 'Listed only when the setting is True',
                    points: ['Checked by default.'],
                },
            },
        },
        {
            id: 'channel-settings',
            section: 'channel',
            title: 'Channel Settings',
            lead: 'The Configuration tab adds Content Reviewers for channel administrators who hold the permission.',
            lookFor: ['Content Reviewers', 'Include channel administrators', 'Other reviewers'],
            bullets: [
                'When global reviewers can read this channel, one line says how many will be sent its quarantined messages. When none can, the line is left out.',
                'Include channel administrators starts from the System Console setting and can be turned off for this channel. A help line under it says what it does.',
                'Other reviewers lists only channel members who can read the channel.',
                'When no one can review, an error shows below the controls. Saving that state asks for confirmation first.',
            ],
            scene: 'channel-settings',
            focus: {
                id: 'quarantine-settings',
                emphasis: 'ring',
                note: {
                    title: 'Hidden without the permission',
                    points: ['Same as Channel Banner.'],
                },
            },
        },
        {
            id: 'channel-configuration',
            section: 'channel',
            title: 'Channel Configuration',
            lead: 'A system administrator gets the same section on the channel’s page in System Console, so a channel can be fixed without opening it.',
            lookFor: ['Content Reviewers'],
            bullets: [
                'On a channel with no channel administrators, the help line under Include channel administrators says so in red.',
                'The page has the standard Save and Cancel footer.',
                'With the setting False, the panel is gone. Make a member a channel admin in Members to add a reviewer for one channel.',
            ],
            scene: 'channel-configuration',
            focus: {
                id: 'quarantine-config',
                emphasis: 'ring',
                note: {
                    title: 'Same controls as Channel Settings',
                    points: ['Saving with no reviewers asks for confirmation.'],
                },
            },
        },
        {
            id: 'option-backup',
            section: 'option',
            title: 'Option: backup reviewers',
            lead: 'Not in the initial scope. One more row decides whether the reviewers on this page get reports from every channel, or only from channels with no channel reviewer who can read them.',
            lookFor: ['Send reports to global reviewers'],
            bullets: [
                'The row says team reviewers when Same reviewers for all teams is False.',
                'Its help text defines global reviewers and channel reviewers, and says a reviewer who can’t read a channel never receives its reports.',
                'Later triggers, such as no action after a set time or an escalation, would be more choices in this row.',
            ],
            scene: 'option-backup',
            focus: {
                id: 'backup-setting',
                emphasis: 'ring',
                note: {
                    title: 'Separate from the main design',
                    points: ['Default is For every channel, today’s behavior.'],
                },
            },
        },
    ],
};
