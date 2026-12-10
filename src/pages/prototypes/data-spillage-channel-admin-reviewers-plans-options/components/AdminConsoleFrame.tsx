import type { ReactNode } from 'react';
import {
    AdminConsoleFooter,
    type AdminConsoleFooterStatus,
} from '@mattermost/compass-ui/components/admin-console-footer';
import { AdminConsoleHeader } from '@mattermost/compass-ui/components/admin-console-header';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import {
    AdminConsoleSidebar,
    type AdminConsoleSidebarGroupModel,
} from '@mattermost/compass-proto';
import shell from '../shell.module.scss';

type ActiveItem = 'spillage' | 'channels' | 'permissions';

/**
 * Sidebar sections and items as the current System Console shows them.
 * The sidebar kit has no About or System Attributes glyph, so those two
 * categories reuse the nearest available icons.
 */
const SIDEBAR_GROUPS: AdminConsoleSidebarGroupModel[] = [
    {
        key: 'about',
        categoryLabel: 'About',
        categoryIconKey: 'compliance',
        stickyCategory: true,
        items: [{ name: 'Edition and License' }],
    },
    {
        key: 'reporting',
        categoryLabel: 'Reporting',
        categoryIconKey: 'reporting',
        items: [
            { name: 'Workspace Optimization' },
            { name: 'System Statistics' },
            { name: 'Team Statistics' },
            { name: 'Server Logs' },
        ],
    },
    {
        key: 'users',
        categoryLabel: 'User Management',
        categoryIconKey: 'users',
        items: [
            { name: 'Users' },
            { name: 'Groups' },
            { name: 'Teams' },
            { name: 'Channels' },
            { name: 'Permissions' },
            { name: 'Delegated Granular Administration' },
        ],
    },
    {
        key: 'attributes',
        categoryLabel: 'System Attributes',
        categoryIconKey: 'site',
        items: [
            { name: 'Attribute Management' },
            { name: 'Session Attributes' },
            { name: 'Attribute-Based Access' },
            { name: 'Membership Policies' },
            { name: 'Permission Policies' },
        ],
    },
    {
        key: 'environment',
        categoryLabel: 'Environment',
        categoryIconKey: 'environment',
        items: [
            { name: 'Web Server' },
            { name: 'Database' },
            { name: 'Elasticsearch' },
            { name: 'File Storage' },
            { name: 'Image Proxy' },
            { name: 'SMTP' },
            { name: 'Push Notification Server' },
            { name: 'High Availability' },
            { name: 'Cache Settings' },
            { name: 'Rate Limiting' },
            { name: 'Logging' },
            { name: 'Session Lengths' },
            { name: 'Performance Monitoring' },
            { name: 'Developer' },
            { name: 'Mobile Security' },
        ],
    },
    {
        key: 'site',
        categoryLabel: 'Site Configuration',
        categoryIconKey: 'site',
        items: [
            { name: 'Customization' },
            { name: 'Localization' },
            { name: 'Users and Teams' },
            { name: 'Notifications' },
            { name: 'Classification Markings' },
            { name: 'System-wide Notifications' },
            { name: 'Emoji' },
            { name: 'Posts' },
            { name: 'Data Spillage Handling' },
            { name: 'File Sharing and Downloads' },
            { name: 'Public Links' },
            { name: 'Notices' },
        ],
    },
    {
        key: 'authentication',
        categoryLabel: 'Authentication',
        categoryIconKey: 'authentication',
        items: [
            { name: 'Signup' },
            { name: 'Email' },
            { name: 'Password' },
            { name: 'MFA' },
            { name: 'AD/LDAP' },
            { name: 'SAML 2.0' },
            { name: 'OpenID Connect' },
            { name: 'Guest Access' },
        ],
    },
    {
        key: 'plugins',
        categoryLabel: 'Plugins',
        categoryIconKey: 'plugins',
        items: [
            { name: 'Plugin Management' },
            { name: 'Agents' },
            { name: 'Calls' },
        ],
    },
    {
        key: 'integrations',
        categoryLabel: 'Integrations',
        categoryIconKey: 'integrations',
        items: [
            { name: 'Integration Management' },
            { name: 'Bot Accounts' },
            { name: 'GIF' },
            { name: 'CORS' },
            { name: 'Embedding' },
        ],
    },
    {
        key: 'compliance',
        categoryLabel: 'Compliance',
        categoryIconKey: 'compliance',
        items: [
            { name: 'Data Retention Policies' },
            { name: 'Compliance Export' },
            { name: 'Compliance Monitoring' },
            { name: 'Audit Logging' },
            { name: 'Custom Terms of Service' },
        ],
    },
    {
        key: 'experimental',
        categoryLabel: 'Experimental',
        categoryIconKey: 'experimental',
        items: [{ name: 'Features' }],
    },
];

const ACTIVE_NAMES: Record<ActiveItem, string> = {
    spillage: 'Data Spillage Handling',
    channels: 'Channels',
    permissions: 'Permissions',
};

function groupsFor(activeItem: ActiveItem) {
    const activeName = ACTIVE_NAMES[activeItem];
    return SIDEBAR_GROUPS.map((group) => ({
        ...group,
        items: group.items.map((item) => ({
            ...item,
            active: item.name === activeName,
        })),
    }));
}

type AdminConsoleFrameProps = {
    title: string;
    activeItem: ActiveItem;
    showBack?: boolean;
    onBack?: () => void;
    showFooter?: boolean;
    saveDisabled?: boolean;
    onSave?: () => void;
    onCancel?: () => void;
    /** Validation summary beside Save. */
    footerStatus?: AdminConsoleFooterStatus;
    children: ReactNode;
};

export default function AdminConsoleFrame({
    title,
    activeItem,
    showBack = false,
    onBack,
    showFooter = false,
    saveDisabled = true,
    onSave,
    onCancel,
    footerStatus = 'none',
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
                        status={footerStatus}
                    />
                ) : null}
            </div>
        </div>
    );
}
