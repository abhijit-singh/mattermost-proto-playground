import { useId, useState } from 'react';
import ArchiveOutlineIcon from '@mattermost/compass-icons/components/archive-outline';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Button } from '@mattermost/compass-ui/components/button';
import { Checkbox } from '@mattermost/compass-ui/components/checkbox';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Select } from '@mattermost/compass-ui/components/select';
import { Switch } from '@mattermost/compass-ui/components/switch';
import AdminConsoleFrame from '../components/AdminConsoleFrame';
import QuarantineReportsFields, {
    type ChannelAdminChoice,
} from '../components/QuarantineReportsFields';
import {
    CHANNEL_PERMISSIONS,
    ELENA_MEMBER_VALUE,
} from '../dataSpillageOptionsData';
import channel from '../channel.module.scss';
import shell from '../shell.module.scss';

const ROLE_OPTIONS = [
    { value: 'member', label: 'Member' },
    { value: 'channel-admin', label: 'Make channel admin' },
];

export default function PlanBChannelConfigurationScene() {
    const roleId = useId();
    const [syncGroups, setSyncGroups] = useState(false);
    const [choice, setChoice] = useState<ChannelAdminChoice>('follow');
    const [people, setPeople] = useState<string[]>([ELENA_MEMBER_VALUE]);

    return (
        <div className={shell.shell}>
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
                            <Switch
                                size="medium"
                                checked={syncGroups}
                                onChange={(event) =>
                                    setSyncGroups(event.target.checked)
                                }
                            >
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
                    <AdminPanel title="Groups" subtitle="Groups synced to this channel.">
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
                        title="Quarantine reports"
                        subtitle="Who receives quarantine reports for this channel. No post content is shown here."
                        data-wt-focus="plan-b-quarantine-config"
                    >
                        <QuarantineReportsFields
                            choice={choice}
                            onChoice={setChoice}
                            people={people}
                            onPeople={setPeople}
                        />
                    </AdminPanel>
                    <AdminPanel
                        title="Members"
                        subtitle="Member rows are not listed. This control is a sample of Make channel admin."
                    >
                        <div className={channel['channel__role']}>
                            <Select
                                id={roleId}
                                label="Make channel admin"
                                size="medium"
                                defaultValue="member"
                                options={ROLE_OPTIONS}
                            />
                            <p className={channel['channel__help']}>
                                Make channel admin is Plan A&apos;s only
                                per-channel fix, and it adds a recipient only
                                while Channel admins is true. On this Plan B
                                page it is not the way to add a named reviewer.
                            </p>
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
