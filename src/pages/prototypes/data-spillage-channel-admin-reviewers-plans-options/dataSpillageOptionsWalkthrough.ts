import type { WalkthroughDocument } from '@/walkthrough';

export const dataSpillageOptionsWalkthrough: WalkthroughDocument = {
    prototypeId: 'data-spillage-channel-admin-reviewers-plans-options',
    title: 'Channel admin reviewers',
    intent:
        'Compare a server-only Channel admins switch with a per-channel override, and the notice sent when nobody can read the channel.',
    sections: [
        { id: 'plan-a', label: 'Plan A' },
        { id: 'plan-b', label: 'Plan B' },
        { id: 'review', label: 'Review card' },
    ],
    steps: [
        {
            id: 'plan-a-console',
            section: 'plan-a',
            title: 'Channel admins on the server',
            lead: 'Plan A adds one True/False row on Data Spillage Handling. It starts on False. Save stays off until that row changes.',
            lookFor: ['Channel admins', 'True and False', 'Save'],
            bullets: [
                'True sends reports to the current channel admins of that channel, in addition to the reviewers above.',
                'False leaves reports with those reviewers only.',
                'The sentence beside Channel admins is visible before Save: turning it on sends open reports server-wide.',
                'There is no Channel Settings control in this plan.',
            ],
            scene: 'plan-a-handling',
            focus: {
                id: 'plan-a-channel-admins',
                emphasis: 'ring',
                note: {
                    title: 'One new row',
                    points: [
                        'The rest of the page is the captured settings.',
                        'Save enables only after Channel admins changes.',
                    ],
                },
            },
        },
        {
            id: 'plan-a-empty',
            section: 'plan-a',
            title: 'When nobody qualifies',
            lead: 'The Data Spillage bot sends a notice that names the channel by id and links to Plan A — Channel Configuration. It does not include the message.',
            lookFor: ['channel id x7k2', 'Channel Configuration'],
            bullets: [
                'The display name, team, message, files, author, and reason are left out.',
                'The link opens Plan A — Channel Configuration, which has no Quarantine reports card.',
                'This assumption fails if a person who cannot read the channel still receives the report.',
            ],
            scene: 'plan-a-empty',
            focus: {
                id: 'plan-a-empty-notice',
                emphasis: 'ring',
                note: {
                    title: 'No message in this notice',
                    points: [
                        'No files, author, reason, team, or display name.',
                        'The quarantine itself still succeeds.',
                    ],
                },
            },
        },
        {
            id: 'plan-a-configuration',
            section: 'plan-a',
            title: 'Channel Configuration in Plan A',
            lead: 'The notice opens the captured channel page. There is no Quarantine reports card. Make channel admin is on Elena Vasquez.',
            lookFor: [
                'Elena Vasquez',
                'Make channel admin',
                'Plan A — Data Spillage Handling',
            ],
            bullets: [
                'Make channel admin adds a recipient only while the server Channel admins control is on.',
                'The other fix is that server control, on Plan A — Data Spillage Handling.',
            ],
            scene: 'plan-a-configuration',
            focus: {
                id: 'plan-a-make-admin',
                emphasis: 'ring',
                note: {
                    title: 'No quarantine card',
                    points: [
                        'Elena Vasquez is a fictional member.',
                        'The server control is the other fix.',
                    ],
                },
            },
        },
        {
            id: 'plan-b-settings',
            section: 'plan-b',
            title: 'A channel can choose',
            lead: 'Plan B keeps Channel Banner and Join/Leave messages, and adds Quarantine reports on the Configuration tab.',
            lookFor: [
                'Follow server setting',
                'Server setting is off.',
                'Elena Vasquez',
            ],
            bullets: [
                'Follow server setting is the default. On and Off are the other choices.',
                'Additional people includes Elena Vasquez. That is the selected member, not only a caption.',
                'A second line says she is skipped on the next report if she can no longer read the channel.',
                'This assumption fails if a person who cannot read the channel still receives the report.',
                'The member limit is not confirmed. The PRFAQ allowed any user on a channel without a membership policy.',
            ],
            scene: 'plan-b-settings',
            focus: {
                id: 'plan-b-quarantine-settings',
                emphasis: 'ring',
                notePlacement: 'above',
                note: {
                    title: 'Per channel',
                    points: [
                        'Saving this block sends open reports for this channel only.',
                        'It does not turn the server setting on.',
                    ],
                },
            },
        },
        {
            id: 'plan-b-configuration',
            section: 'plan-b',
            title: 'Same choice in the System Console',
            lead: 'Channel Configuration keeps the captured cards and adds the same Quarantine reports choice. It shows no post content.',
            lookFor: [
                'Quarantine reports',
                'Elena Vasquez',
                'Make channel admin',
            ],
            bullets: [
                'Additional people includes Elena Vasquez. A second line says she is skipped on the next report if she can no longer read the channel.',
                'This assumption fails if a person who cannot read the channel still receives the report.',
                'Make channel admin is the sample of Plan A’s only per-channel fix. It is not how this page names a reviewer.',
                'A system admin who cannot open the channel asks a channel admin or a member to use Channel Settings.',
            ],
            scene: 'plan-b-configuration',
            focus: {
                id: 'plan-b-quarantine-config',
                emphasis: 'ring',
                note: {
                    title: 'No message on this card',
                    points: [
                        'The same three choices and the same member picker.',
                        'Named people are in addition to the reviewers and, when included, the channel admins.',
                    ],
                },
            },
        },
        {
            id: 'review-card',
            section: 'review',
            title: 'The review card stays',
            lead: 'The short card and the open thread are the captured report. Neither plan adds a channel-admin control here.',
            lookFor: [
                'Pending',
                'View details',
                'Remove message',
                'Keep message',
            ],
            bullets: [
                'The bot label on this card is content-review, which is what the capture showed.',
                'The message, reason, author, channel, and team stay on this card. They are not on the empty-channel notice.',
            ],
            scene: 'review-card',
            focus: {
                id: 'review-short-card',
                emphasis: 'ring',
                notePlacement: 'right',
                note: {
                    title: 'Unchanged report',
                    points: [
                        'Status, reason, preview, reviewer, and View details.',
                        'The thread beside it has the rest of the captured fields.',
                    ],
                },
            },
        },
    ],
};
