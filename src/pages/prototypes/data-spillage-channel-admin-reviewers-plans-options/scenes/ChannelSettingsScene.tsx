import { useId, useState, type ReactNode } from 'react';
import AlertCircleOutlineIcon from '@mattermost/compass-icons/components/alert-circle-outline';
import ArchiveOutlineIcon from '@mattermost/compass-icons/components/archive-outline';
import CogOutlineIcon from '@mattermost/compass-icons/components/cog-outline';
import InformationOutlineIcon from '@mattermost/compass-icons/components/information-outline';
import KeyVariantIcon from '@mattermost/compass-icons/components/key-variant';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import ShieldOutlineIcon from '@mattermost/compass-icons/components/shield-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Divider } from '@mattermost/compass-ui/components/divider';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { Switch } from '@mattermost/compass-ui/components/switch';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import {
    ChannelHeader,
    ChannelShell,
    Message,
    MessageInput,
    layoutStyles,
} from '@mattermost/compass-proto';
import ChannelReviewers from '../components/ChannelReviewers';
import SketchNote from '../components/SketchNote';
import ZeroReviewersConfirm from '../components/ZeroReviewersConfirm';
import {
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

const TEAMS = [{ id: 'acme', name: TEAM_NAME, initials: 'AC' }];

const NAV: { id: string; label: string; glyph: ReactNode }[] = [
    { id: 'info', label: 'Info', glyph: <InformationOutlineIcon /> },
    {
        id: 'membership',
        label: 'Membership Policy',
        glyph: <ShieldOutlineIcon />,
    },
    { id: 'permissions', label: 'Permissions Policy', glyph: <KeyVariantIcon /> },
    { id: 'configuration', label: 'Configuration', glyph: <CogOutlineIcon /> },
    { id: 'archive', label: 'Archive Channel', glyph: <ArchiveOutlineIcon /> },
];

const NOTE =
    'The Content Reviewers section (Option 1b). When global reviewers can read this channel, one line says how many. Uncheck Include channel administrators, then Save, to see the confirmation. Switch the sample channel to see a channel global reviewers can read.';

const NOTE_OFF =
    'Allow reviewers to be set per channel is False, so this tab has no Content Reviewers section.';

type FormState = {
    bannerOn: boolean;
    bannerText: string;
    bannerColor: string;
    joinLeaveOn: boolean;
    reviewers: ChannelReviewerState;
};

type ChannelSettingsSceneProps = {
    settings: ReviewerSettings;
    onTogglePerChannel: () => void;
};

// The viewer is a channel admin here, so the no-admin sample doesn't apply.
const SAMPLES: ChannelSample[] = ['restricted', 'readable'];

export default function ChannelSettingsScene({
    settings,
    onTogglePerChannel,
}: ChannelSettingsSceneProps) {
    const [sample, setSample] = useState<ChannelSample>('restricted');
    return (
        <div className={shell.shell}>
            <SketchNote
                description={settings.perChannel ? NOTE : NOTE_OFF}
                actionLabel={
                    settings.perChannel
                        ? 'Show with per-channel reviewers off'
                        : 'Show with per-channel reviewers on'
                }
                onAction={onTogglePerChannel}
                samples={settings.perChannel ? SAMPLES : undefined}
                sample={sample}
                onSample={setSample}
            />
            <ChannelSettingsProduct
                key={sample}
                settings={settings}
                channel={CHANNEL_SAMPLES[sample]}
            />
        </div>
    );
}

function ChannelSettingsProduct({
    settings,
    channel: profile,
}: {
    settings: ReviewerSettings;
    channel: ChannelProfile;
}) {
    const initial: FormState = {
        bannerOn: true,
        bannerText: 'Confidential',
        bannerColor: '#DDDDDD',
        joinLeaveOn: true,
        reviewers: { channelAdmins: settings.channelAdmins, added: [] },
    };
    const [container, setContainer] = useState<HTMLDivElement | null>(null);
    const [open, setOpen] = useState(true);
    const [saved, setSaved] = useState<FormState>(initial);
    const [form, setForm] = useState<FormState>(initial);
    const [confirming, setConfirming] = useState(false);
    const dirty = JSON.stringify(form) !== JSON.stringify(saved);

    // Confirm only when this change takes the channel from some reviewers to none.
    const save = () => {
        const before = channelReviewers(saved.reviewers, profile).length;
        const after = channelReviewers(form.reviewers, profile).length;
        if (settings.perChannel && before > 0 && after === 0) {
            setConfirming(true);
            return;
        }
        setSaved(form);
    };

    return (
        <div className={shell['shell__product']} data-wt-shell ref={setContainer}>
            <ChannelShell
                teamName={TEAM_NAME}
                activeTeamId="acme"
                teams={TEAMS}
                userAvatarAlt="Elena Vasquez"
                channelHeader={<ChannelHeader type="channel" name={profile.name} />}
            >
                <div className={layoutStyles['channel-shell__messages']}>
                    <Message avatarAlt="Elena Vasquez" username="elena.vasquez" timestamp="9:12 AM">
                        <p className={layoutStyles['channel-shell__post-text']}>
                            Weekly sync notes are pinned.
                        </p>
                    </Message>
                    {!open ? (
                        <div className={shell['shell__reopen']}>
                            <Button type="button" emphasis="primary" onClick={() => setOpen(true)}>
                                Open Channel Settings
                            </Button>
                        </div>
                    ) : null}
                </div>
                <div className={layoutStyles['channel-shell__message-input']}>
                    <MessageInput placeholder={`Write to ${profile.name}`} />
                </div>
            </ChannelShell>
            {container ? (
                <ModalOverlay
                    open={open}
                    onClose={() => setOpen(false)}
                    container={container}
                    lockScroll={false}
                    className={channel['channel__scrim']}
                >
                    <Modal
                        open={open}
                        onClose={() => setOpen(false)}
                        title="Channel Settings"
                        size="large"
                        bodyPadding="none"
                        headerDivider
                        className={channel['channel__modal']}
                    >
                        <div className={channel['channel__body']}>
                            <nav className={channel['channel__nav']} aria-label="Channel Settings">
                                {NAV.map((item) => {
                                    const current = item.id === 'configuration';
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            className={
                                                current
                                                    ? `${channel['channel__nav-item']} ${channel['channel__nav-item--current']}`
                                                    : channel['channel__nav-item']
                                            }
                                            aria-current={current ? 'page' : undefined}
                                        >
                                            <Icon size="20" glyph={item.glyph} />
                                            {item.label}
                                        </button>
                                    );
                                })}
                            </nav>
                            <div className={channel['channel__main']}>
                                <ConfigurationTab
                                    channel={profile}
                                    settings={settings}
                                    form={form}
                                    onForm={setForm}
                                />
                                {dirty ? (
                                    <div className={channel['channel__save']} role="status">
                                        <Icon size="20" glyph={<AlertCircleOutlineIcon />} />
                                        <span className={channel['channel__save-text']}>
                                            You have unsaved changes
                                        </span>
                                        <Button
                                            type="button"
                                            emphasis="tertiary"
                                            onClick={() => setForm(saved)}
                                        >
                                            Reset
                                        </Button>
                                        <Button
                                            type="button"
                                            emphasis="primary"
                                            onClick={save}
                                        >
                                            Save
                                        </Button>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </Modal>
                </ModalOverlay>
            ) : null}
            {container ? (
                <ZeroReviewersConfirm
                    open={confirming}
                    container={container}
                    onCancel={() => setConfirming(false)}
                    onConfirm={() => {
                        setConfirming(false);
                        setSaved(form);
                    }}
                />
            ) : null}
        </div>
    );
}

function ConfigurationTab({
    channel: profile,
    settings,
    form,
    onForm,
}: {
    channel: ChannelProfile;
    settings: ReviewerSettings;
    form: FormState;
    onForm: (next: FormState) => void;
}) {
    const textId = useId();
    const colorId = useId();
    return (
        <>
            <section className={channel['channel__section']}>
                <SectionHeader
                    title="Channel Banner"
                    checked={form.bannerOn}
                    onChange={(bannerOn) => onForm({ ...form, bannerOn })}
                />
                <p className={channel['channel__help']}>
                    When enabled, a customized banner will display at the top of the channel.
                </p>
                {form.bannerOn ? (
                    <div className={channel['channel__form']}>
                        <label className={channel['channel__label']} htmlFor={textId}>
                            Banner text
                        </label>
                        <div className={channel['channel__field']}>
                            <TextInput
                                id={textId}
                                type="text"
                                value={form.bannerText}
                                onChange={(event) =>
                                    onForm({ ...form, bannerText: event.target.value })
                                }
                                autoComplete="off"
                                trailingIcon={
                                    <span className={channel['channel__attributes']}>
                                        <Button
                                            type="button"
                                            emphasis="quaternary"
                                            size="small"
                                            leadingIcon={<Icon glyph={<PlusIcon />} />}
                                        >
                                            Attributes
                                        </Button>
                                    </span>
                                }
                            />
                            <p className={channel['channel__help']}>
                                Any single- or double-character symbols between attributes (such as
                                · . / ?) will be removed if those attribute values are not set.
                                Empty attributes will not appear in the banner or elsewhere in the
                                channel. The banner is hidden if there is no text available.
                            </p>
                        </div>
                        <label className={channel['channel__label']} htmlFor={colorId}>
                            Banner color
                        </label>
                        <div className={channel['channel__field']}>
                            <TextInput
                                id={colorId}
                                type="text"
                                value={form.bannerColor}
                                onChange={(event) =>
                                    onForm({ ...form, bannerColor: event.target.value })
                                }
                                autoComplete="off"
                                className={channel['channel__color']}
                                trailingIcon={
                                    <span className={channel['channel__swatch']} aria-hidden />
                                }
                            />
                        </div>
                        <span className={channel['channel__label']}>Preview</span>
                        <div className={channel['channel__field']}>
                            <div className={channel['channel__preview']}>{form.bannerText}</div>
                        </div>
                    </div>
                ) : null}
            </section>
            <Divider />
            <section className={channel['channel__section']}>
                <SectionHeader
                    title="Join/Leave System Messages"
                    checked={form.joinLeaveOn}
                    onChange={(joinLeaveOn) => onForm({ ...form, joinLeaveOn })}
                />
                <p className={channel['channel__help']}>
                    When enabled, join and leave system messages are shown in this channel for all
                    users. When disabled, they are hidden regardless of account-wide Advanced
                    settings. Stored messages reappear if you turn this back on.
                </p>
            </section>
            {settings.perChannel ? (
                <>
                    <Divider />
                    <section
                        className={channel['channel__section']}
                        data-wt-focus="quarantine-settings"
                    >
                        <h3 className={channel['channel__section-title']}>Content Reviewers</h3>
                        <p className={channel['channel__help']}>
                            People who review messages quarantined in this channel.
                        </p>
                        <ChannelReviewers
                            channel={profile}
                            value={form.reviewers}
                            onChange={(reviewers) => onForm({ ...form, reviewers })}
                        />
                    </section>
                </>
            ) : null}
        </>
    );
}

function SectionHeader({
    title,
    checked,
    onChange,
}: {
    title: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <div className={channel['channel__section-head']}>
            <h3 className={channel['channel__section-title']}>{title}</h3>
            <Switch
                size="large"
                aria-label={title}
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
            />
        </div>
    );
}
