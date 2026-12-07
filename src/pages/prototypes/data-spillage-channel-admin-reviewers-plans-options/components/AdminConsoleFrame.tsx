import type { ReactNode } from 'react';
import { AdminConsoleFooter } from '@mattermost/compass-ui/components/admin-console-footer';
import { AdminConsoleHeader } from '@mattermost/compass-ui/components/admin-console-header';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import {
    AdminConsoleSidebar,
    defaultAdminConsoleSidebarGroups,
} from '@mattermost/compass-proto';
import shell from '../shell.module.scss';

type ActiveItem = 'spillage' | 'channels';

type AdminConsoleFrameProps = {
    title: string;
    activeItem: ActiveItem;
    showBack?: boolean;
    onBack?: () => void;
    showFooter?: boolean;
    saveDisabled?: boolean;
    onSave?: () => void;
    onCancel?: () => void;
    children: ReactNode;
};

function groupsFor(activeItem: ActiveItem) {
    return defaultAdminConsoleSidebarGroups.map((group) => {
        const items = group.items.map((item) => ({
            ...item,
            active: activeItem === 'channels' && item.name === 'channels',
        }));
        if (activeItem === 'spillage' && group.key === 'site') {
            return {
                ...group,
                items: [
                    ...items,
                    { name: 'Data Spillage Handling', active: true },
                ],
            };
        }
        return { ...group, items };
    });
}

export default function AdminConsoleFrame({
    title,
    activeItem,
    showBack = false,
    onBack,
    showFooter = false,
    saveDisabled = true,
    onSave,
    onCancel,
    children,
}: AdminConsoleFrameProps) {
    return (
        <div className={shell['shell__console']} data-wt-shell>
            <div className={shell['shell__sidebar']}>
                <AdminConsoleSidebar
                    consoleTitle="System Console"
                    userHandle="@admin"
                    userDisplayName="admin"
                    avatarSrc=""
                    avatarAlt="admin"
                    groups={groupsFor(activeItem)}
                />
            </div>
            <div className={shell['shell__main']}>
                <AdminConsoleHeader
                    title={title}
                    showBack={showBack}
                    onBackClick={onBack}
                    ariaLabelBack="Back"
                />
                <div className={shell['shell__scroll']}>
                    <Scrollbar className={shell['shell__scroll-bar']}>
                        <div className={shell['shell__panels']}>{children}</div>
                    </Scrollbar>
                </div>
                {showFooter ? (
                    <AdminConsoleFooter
                        saveDisabled={saveDisabled}
                        onSave={onSave}
                        onCancel={onCancel}
                    />
                ) : null}
            </div>
        </div>
    );
}
