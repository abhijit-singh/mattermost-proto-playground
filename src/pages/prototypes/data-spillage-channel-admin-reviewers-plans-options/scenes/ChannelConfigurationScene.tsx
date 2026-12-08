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
import ChannelReviewers from '../components/ChannelReviewers';
import SketchNote from '../components/SketchNote';
import ZeroReviewersConfirm from '../components/ZeroReviewersConfirm';
import {
    CHANNEL_PERMISSIONS,
    CHANNEL_SAMPLES,
    TEAM_NAME,
    channelReviewers,
    type ChannelProfile,
    type ChannelReviewerState,
    type ChannelSample,
    type ReviewerSettings,
} from '../dataSpillageOptionsData';
import channel from '../channel.module.scss';
import shell from '../shell.module.scss';

const ROLE_OPTIONS = [
    { value: 'member', label: 'Member' },
    { value: 'channel-admin', label: 'Make channel admin' },
];

type ChannelConfigurationSceneProps = {
    settings: ReviewerSettings;
    onTogglePerChannel: () => void;
};

const NOTE =
    'The channel’s System Console page gets the same Content Reviewers section as Channel Settings, so a system administrator can fix a channel without opening it. Uncheck Include channel administrators, then Save, to see the confirmation. Switch the sample channel to see a channel with no channel admin, or one global reviewers can read.';

const NOTE_OFF =
    'Allow reviewers to be set per channel is False, so this page has no Content Reviewers panel. The fix for one channel is Make Channel Admin in Members, which adds a reviewer only while Channel Administrators is checked on Data Spillage Handling.';

const SAMPLES: ChannelSample[] = ['restricted', 'no-admin', 'readable'];

export default function ChannelConfigurationScene({
    settings,
    onTogglePerChannel,
}: ChannelConfigurationSceneProps) {
    const [sample, setSample] = useState<ChannelSample>('restricted');
    return (
        <div className={shell.shell}>
            <SketchNote
                description={settings.perChannel ? NOTE : NOTE_OFF}
                actionLabel={
                    settings.perChannel
                        ? 'Show with the setting False'
                        : 'Show with the setting True'
                }
                onAction={onTogglePerChannel}
                samples={settings.perChannel ? SAMPLES : undefined}
                sample={sample}
                onSample={setSample}
            />
            <ChannelConfigurationProduct
                key={sample}
                settings={settings}
                channel={CHANNEL_SAMPLES[sample]}
            />
        </div>
    );
}

function ChannelConfigurationProduct({
    settings,
    channel: profile,
}: {
    settings: ReviewerSettings;
    channel: ChannelProfile;
}) {
    const roleId = useId();
    const [syncGroups, setSyncGroups] = useState(false);
    const initialReviewers: ChannelReviewerState = {
        channelAdmins: settings.channelAdmins,
        added: [],
    };
    const [container, setContainer] = useState<HTMLDivElement | null>(null);
    const [savedReviewers, setSavedReviewers] = useState(initialReviewers);
    const [reviewers, setReviewers] = useState(initialReviewers);
    const [confirming, setConfirming] = useState(false);
    const dirty = JSON.stringify(reviewers) !== JSON.stringify(savedReviewers);

    // Confirm only when this change takes the channel from some reviewers to none.
    const save = () => {
        const before = channelReviewers(savedReviewers, profile).length;
        const after = channelReviewers(reviewers, profile).length;
        if (before > 0 && after === 0) {
            setConfirming(true);
            return;
        }
        setSavedReviewers(reviewers);
    };

    return (
        <div className={shell['shell__product']} ref={setContainer}>
            <AdminConsoleFrame
                title="Channel Configuration"
                activeItem="channels"
                showBack
                showFooter
                saveDisabled={!dirty}
                onSave={save}
                onCancel={() => setReviewers(savedReviewers)}
            >
                <AdminPanel
                    title="Channel Profile"
                    subtitle="Summary of the channel, including the channel name."
                >
                    <div className={channel['channel__profile']}>
                        <div className={channel['channel__profile-row']}>
                            <div className={channel['channel__profile-key']}>Name</div>
                            <div className={channel['channel__profile-value']}>{profile.name}</div>
                        </div>
                        <div className={channel['channel__profile-row']}>
                            <div className={channel['channel__profile-key']}>Team</div>
                            <div className={channel['channel__profile-value']}>{TEAM_NAME}</div>
                        </div>
                        <Button
                            type="button"
                            emphasis="tertiary"
                            destructive
                            leadingIcon={<Icon glyph={<ArchiveOutlineIcon />} />}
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
                        <span className={channel['channel__col']}>Guests</span>
                        <span className={channel['channel__col']}>Members</span>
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
                            onChange={(event) => setSyncGroups(event.target.checked)}
                        >
                            Sync Group Members
                        </Switch>
                        <p className={channel['channel__help']}>
                            When enabled, adding and removing users from groups adds and removes
                            them from this channel. The only way of inviting members is by adding
                            the groups they belong to.
                        </p>
                        <Switch size="medium" disabled>
                            Public
                        </Switch>
                        <p className={channel['channel__help']}>
                            Public channel or private channel. Private channels cannot be converted
                            to public.
                        </p>
                        <Switch size="medium" defaultChecked={profile.abac}>
                            Enable attribute based channel access
                        </Switch>
                        <p className={channel['channel__help']}>
                            Only users whose attributes match the channel&apos;s membership policy
                            can join and stay in this channel.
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
                {settings.perChannel ? (
                    <AdminPanel
                        title="Content Reviewers"
                        subtitle="People who review messages quarantined in this channel."
                        data-wt-focus="quarantine-config"
                    >
                        <ChannelReviewers
                            channel={profile}
                            value={reviewers}
                            onChange={setReviewers}
                        />
                    </AdminPanel>
                ) : null}
                <AdminPanel
                    title="Members"
                    subtitle="A list of users who are currently in the channel right now"
                >
                    <div className={channel['channel__role']}>
                        <Select
                            id={roleId}
                            label="Make channel admin"
                            size="medium"
                            defaultValue="member"
                            options={ROLE_OPTIONS}
                        />
                    </div>
                </AdminPanel>
            </AdminConsoleFrame>
            {container ? (
                <ZeroReviewersConfirm
                    open={confirming}
                    container={container}
                    onCancel={() => setConfirming(false)}
                    onConfirm={() => {
                        setConfirming(false);
                        setSavedReviewers(reviewers);
                    }}
                />
            ) : null}
        </div>
    );
}

function PermissionRow({ row }: { row: (typeof CHANNEL_PERMISSIONS)[number] }) {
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
