import { useState } from 'react';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import AdminConsoleFrame from '../components/AdminConsoleFrame';
import PermissionsTree from '../components/PermissionsTree';
import SketchNote from '../components/SketchNote';
import type { ReviewerSettings } from '../dataSpillageOptionsData';
import {
    CHANNEL_ADMIN_PERMISSIONS,
    TEAM_ADMIN_PERMISSIONS,
} from '../permissionsData';
import permissions from '../permissions.module.scss';
import shell from '../shell.module.scss';

type PermissionsSceneProps = {
    settings: ReviewerSettings;
    onTogglePerChannel: () => void;
};

const NOTE_ON =
    'Allow reviewers to be set per channel is True, so Manage Content Reviewers is listed under Manage Public Channels and Manage Private Channels, checked for Channel Administrators and Team Administrators. Team Override Schemes get the same rows.';

const NOTE_OFF =
    'Allow reviewers to be set per channel is False, so this page is unchanged. Manage Content Reviewers is not listed anywhere.';

/** Sections whose rows this sketch does not change stay collapsed. */
function CollapsedPanel({ title, subtitle }: { title: string; subtitle: string }) {
    return (
        <AdminPanel
            title={title}
            subtitle={subtitle}
            expandable
            expandedState="collapsed"
        />
    );
}

export default function PermissionsScene({
    settings,
    onTogglePerChannel,
}: PermissionsSceneProps) {
    const [dirty, setDirty] = useState(false);
    // Remount the trees when the setting flips so the new rows start checked.
    const treeKey = settings.perChannel ? 'on' : 'off';

    return (
        <div className={shell.shell}>
            <SketchNote
                description={settings.perChannel ? NOTE_ON : NOTE_OFF}
                actionLabel={
                    settings.perChannel
                        ? 'Show with the setting False'
                        : 'Show with the setting True'
                }
                onAction={onTogglePerChannel}
            />
            <div className={shell['shell__product']}>
                <AdminConsoleFrame
                    title="System Scheme"
                    activeItem="permissions"
                    showBack
                    showFooter
                    saveDisabled={!dirty}
                    onSave={() => setDirty(false)}
                    onCancel={() => setDirty(false)}
                >
                    <div className={permissions['permissions__intro']}>
                        Configure the default permissions for Team Admins,
                        Channel Admins and other members. This scheme is
                        inherited by all teams unless a{' '}
                        <a
                            href="#team-override-scheme"
                            className={permissions['permissions__link']}
                            onClick={(event) => event.preventDefault()}
                        >
                            Team Override Scheme
                        </a>{' '}
                        is applied in specific teams.
                    </div>
                    <CollapsedPanel
                        title="Guests"
                        subtitle="Permissions granted to guest users."
                    />
                    <CollapsedPanel
                        title="All Members"
                        subtitle="Permissions granted to all members, including administrators and newly created users."
                    />
                    <AdminPanel
                        title="Channel Administrators"
                        subtitle="Permissions granted to channel creators and any users promoted to Channel Administrator."
                        expandable
                        defaultExpandedState="expanded"
                    >
                        <PermissionsTree
                            key={`channel-${treeKey}`}
                            nodes={CHANNEL_ADMIN_PERMISSIONS}
                            perChannel={settings.perChannel}
                            onChange={() => setDirty(true)}
                        />
                    </AdminPanel>
                    <CollapsedPanel
                        title="Playbook Administrators"
                        subtitle="Permissions granted to administrators of a playbook."
                    />
                    <AdminPanel
                        title="Team Administrators"
                        subtitle="Permissions granted to team creators and any users promoted to Team Administrator."
                        expandable
                        defaultExpandedState="collapsed"
                    >
                        <PermissionsTree
                            key={`team-${treeKey}`}
                            nodes={TEAM_ADMIN_PERMISSIONS}
                            perChannel={settings.perChannel}
                            onChange={() => setDirty(true)}
                        />
                    </AdminPanel>
                </AdminConsoleFrame>
            </div>
        </div>
    );
}
