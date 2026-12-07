import type { ReactNode } from 'react';
import { MessageSeparator } from '@mattermost/compass-ui/components/message-separator';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import {
    ChannelHeader,
    ChannelShell,
    Message,
    MessageInput,
    layoutStyles,
    type ChannelsSidebarModel,
} from '@mattermost/compass-proto';
import shell from '../shell.module.scss';

const TEAMS = [{ id: 'acme', name: 'Acme Co.', initials: 'AC' }];

function sidebar(botName: string): ChannelsSidebarModel {
    // The installed model type marks unused row fields as required. The
    // sidebar only reads the fields set here.
    return {
        topGroupItems: [
            { name: 'Threads', leadingVisual: 'threads' },
        ],
        groups: [
            {
                key: 'channels',
                category: { label: 'Channels', showChevron: true },
                items: [{ name: 'Town Square', leadingVisual: 'public' }],
            },
            {
                key: 'dms',
                category: { label: 'Direct Messages', showChevron: true },
                items: [
                    {
                        name: botName,
                        leadingVisual: 'direct-message',
                        active: true,
                    },
                ],
            },
        ],
    } as ChannelsSidebarModel;
}

type DirectMessageShellProps = {
    botName: string;
    composerPlaceholder: string;
    children: ReactNode;
    trailing?: ReactNode;
};

export default function DirectMessageShell({
    botName,
    composerPlaceholder,
    children,
    trailing,
}: DirectMessageShellProps) {
    return (
        <div className={shell['shell__product']} data-wt-shell>
            <ChannelShell
                teamName="Acme Co."
                activeTeamId="acme"
                teams={TEAMS}
                userAvatarAlt="admin"
                channelsSidebarModel={sidebar(botName)}
                channelHeader={
                    <ChannelHeader type="bot" name={botName} />
                }
                trailing={trailing}
            >
                <div className={layoutStyles['channel-shell__messages']}>
                    <Scrollbar>
                        <div
                            className={
                                layoutStyles['channel-shell__messages-list']
                            }
                        >
                            <MessageSeparator type="date" label="Today" />
                            <Message
                                avatarAlt={botName}
                                username={botName}
                                timestamp="9:41 AM"
                                isBot
                                botLabel="BOT"
                            >
                                {children}
                            </Message>
                        </div>
                    </Scrollbar>
                </div>
                <div className={layoutStyles['channel-shell__message-input']}>
                    <MessageInput placeholder={composerPlaceholder} />
                </div>
            </ChannelShell>
        </div>
    );
}
