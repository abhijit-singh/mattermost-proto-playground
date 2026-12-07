import { useId } from 'react';
import ArchiveOutlineIcon from '@mattermost/compass-icons/components/archive-outline';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Button } from '@mattermost/compass-ui/components/button';
import { Checkbox } from '@mattermost/compass-ui/components/checkbox';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Select } from '@mattermost/compass-ui/components/select';
import { Switch } from '@mattermost/compass-ui/components/switch';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import AdminConsoleFrame from '../components/AdminConsoleFrame';
import SketchNote from '../components/SketchNote';
import { CHANNEL_PERMISSIONS, ELENA_AVATAR } from '../dataSpillageOptionsData';
import channel from '../channel.module.scss';
import shell from '../shell.module.scss';

const ROLE_OPTIONS = [
    { value: 'member', label: 'Member' },
    { value: 'channel-admin', label: 'Make channel admin' },
];

const NOTE =
    'This page is the captured Channel Configuration. It has no Quarantine reports card. Make channel admin is on Elena Vasquez, a fictional member. It adds a recipient only while the server Channel admins control is on. The other fix is that server control, on Plan A — Data Spillage Handling.';

type PlanAChannelConfigurationSceneProps = {
    onOpenHandling: () => void;
};

export default function PlanAChannelConfigurationScene({
    onOpenHandling,
}: PlanAChannelConfigurationSceneProps) {
    const roleId = useId();

    return (
        <div className={shell.shell}>
            <SketchNote description={NOTE} />
            <div className={shell['shell__product']}>
                <AdminConsoleFrame
                    title="Channel Configuration"
                    activeItem="channels"
                    showBack
                >
                    <AdminPanel
                        title="Channel Profile"
                        subtitle="Summary of the channel, including the channel name."
                    >
                        <div className={channel['channel__profile']}>
                            <div className={channel['channel__profile-row']}>
                                <div className={channel['channel__profile-key']}>
                                    Name
                                </div>
                                <div className={channel['channel__profile-value']}>
                                    Town Square
                                </div>
                            </div>
                            <div className={channel['channel__profile-row']}>
                                <div className={channel['channel__profile-key']}>
                                    Team
                                </div>
                                <div className={channel['channel__profile-value']}>
                                    Acme Co.
                                </div>
                            </div>
                            <Button
                                type="button"
                                emphasis="tertiary"
                                destructive
                                leadingIcon={
                                    <Icon glyph={<ArchiveOutlineIcon />} />
                                }
                            >
                                Archive Channel
                            </Button>
                        </div>
                    </AdminPanel>
                    <AdminPanel
                        title="Advanced Access Control"
                        subtitle="Manage the actions available to channel members and guests."
                    >
                        <div className={channel['channel__grid']}>
                            <span />
                            <span className={channel['channel__col']}>
                                Guests
                            </span>
                            <span className={channel['channel__col']}>
                                Members
                            </span>
                            {CHANNEL_PERMISSIONS.map((row) => (
                                <PermissionRow key={row.label} row={row} />
                            ))}
                        </div>
                    </AdminPanel>
                    <AdminPanel
                        title="Channel Management"
                        subtitle="Choose between inviting members manually or syncing members automatically from groups."
                    >
                        <div className={channel['channel__block']}>
                            <Switch size="medium" defaultChecked={false}>
                                Sync Group Members
                            </Switch>
                            <p className={channel['channel__help']}>
                                When enabled, adding and removing users from
                                groups adds and removes them from this channel.
                                The only way of inviting members is by adding
                                the groups they belong to.
                            </p>
                            <Switch size="medium" defaultChecked disabled>
                                Public
                            </Switch>
                            <p className={channel['channel__help']}>
                                Public channel or private channel. This default
                                channel cannot be converted to a private
                                channel.
                            </p>
                            <Switch size="medium" disabled>
                                Enable attribute based channel access
                            </Switch>
                            <p className={channel['channel__help']}>
                                Town Square is the default channel, so this
                                stays off.
                            </p>
                        </div>
                    </AdminPanel>
                    <AdminPanel
                        title="Groups"
                        subtitle="Groups synced to this channel."
                    >
                        <Button
                            type="button"
                            emphasis="tertiary"
                            size="small"
                            leadingIcon={<Icon glyph={<PlusIcon />} />}
                        >
                            Add Group
                        </Button>
                    </AdminPanel>
                    <AdminPanel
                        title="Members"
                        subtitle="Elena Vasquez is a sample member. Make channel admin is the only per-channel fix on this page."
                    >
                        <div className={channel['channel__block']}>
                            <div
                                className={channel['channel__member']}
                                data-wt-focus="plan-a-make-admin"
                            >
                                <UserAvatar
                                    src={ELENA_AVATAR}
                                    alt="Elena Vasquez"
                                    name="Elena Vasquez"
                                    size="32"
                                />
                                <div className={channel['channel__member-id']}>
                                    <div
                                        className={
                                            channel['channel__member-name']
                                        }
                                    >
                                        Elena Vasquez
                                    </div>
                                    <p className={channel['channel__help']}>
                                        Channel member
                                    </p>
                                </div>
                                <Select
                                    id={roleId}
                                    label="Make channel admin"
                                    size="medium"
                                    defaultValue="member"
                                    options={ROLE_OPTIONS}
                                />
                            </div>
                            <p className={channel['channel__help']}>
                                Make channel admin on Elena Vasquez adds a
                                recipient only while the server Channel admins
                                control is on. The other fix is that server
                                control, on Plan A — Data Spillage Handling.
                            </p>
                            <Button
                                type="button"
                                emphasis="tertiary"
                                onClick={onOpenHandling}
                            >
                                Plan A — Data Spillage Handling
                            </Button>
                        </div>
                    </AdminPanel>
                </AdminConsoleFrame>
            </div>
        </div>
    );
}

function PermissionRow({
    row,
}: {
    row: (typeof CHANNEL_PERMISSIONS)[number];
}) {
    return (
        <>
            <div className={channel['channel__perm-label']}>
                <div className={channel['channel__perm-name']}>{row.label}</div>
                <p className={channel['channel__perm-help']}>{row.help}</p>
            </div>
            <div className={channel['channel__check']}>
                {row.guests == null ? null : (
                    <Checkbox
                        size="medium"
                        defaultChecked={row.guests}
                        aria-label={`${row.label} for guests`}
                    />
                )}
            </div>
            <div className={channel['channel__check']}>
                <Checkbox
                    size="medium"
                    defaultChecked={row.members}
                    aria-label={`${row.label} for members`}
                />
            </div>
        </>
    );
}
