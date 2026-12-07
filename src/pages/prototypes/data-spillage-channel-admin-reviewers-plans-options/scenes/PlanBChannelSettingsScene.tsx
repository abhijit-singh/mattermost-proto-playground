import { useId, useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { Divider } from '@mattermost/compass-ui/components/divider';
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
import QuarantineReportsFields, {
    type ChannelAdminChoice,
} from '../components/QuarantineReportsFields';
import { ELENA_MEMBER_VALUE } from '../dataSpillageOptionsData';
import channel from '../channel.module.scss';
import shell from '../shell.module.scss';

const TEAMS = [{ id: 'acme', name: 'Acme Co.', initials: 'AC' }];

type SettingsTab = 'info' | 'configuration';

export default function PlanBChannelSettingsScene() {
    const bannerTextId = useId();
    const bannerColorId = useId();
    const [container, setContainer] = useState<HTMLDivElement | null>(null);
    const [open, setOpen] = useState(true);
    const [tab, setTab] = useState<SettingsTab>('configuration');
    const [bannerOn, setBannerOn] = useState(true);
    const [joinLeaveOn, setJoinLeaveOn] = useState(true);
    const [bannerText, setBannerText] = useState('**SECRET**');
    const [bannerColor, setBannerColor] = useState('#c8102e');
    const [choice, setChoice] = useState<ChannelAdminChoice>('follow');
    const [people, setPeople] = useState<string[]>([ELENA_MEMBER_VALUE]);

    return (
        <div className={shell.shell}>
            <div
                className={shell['shell__product']}
                data-wt-shell
                ref={setContainer}
            >
                <ChannelShell
                    teamName="Acme Co."
                    activeTeamId="acme"
                    teams={TEAMS}
                    userAvatarAlt="admin"
                    channelHeader={
                        <ChannelHeader type="channel" name="Town Square" />
                    }
                >
                    <div className={layoutStyles['channel-shell__messages']}>
                        <Message
                            avatarAlt="admin"
                            username="admin"
                            timestamp="9:12 AM"
                        >
                            <p className={layoutStyles['channel-shell__post-text']}>
                                Welcome to Town Square.
                            </p>
                        </Message>
                        {!open ? (
                            <div className={shell['shell__reopen']}>
                                <Button
                                    type="button"
                                    emphasis="primary"
                                    onClick={() => setOpen(true)}
                                >
                                    Open Channel Settings
                                </Button>
                            </div>
                        ) : null}
                    </div>
                    <div className={layoutStyles['channel-shell__message-input']}>
                        <MessageInput placeholder="Write to Town Square" />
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
                        >
                            <div className={channel['channel__body']}>
                                <div
                                    className={channel['channel__nav']}
                                    role="tablist"
                                    aria-label="Channel Settings"
                                >
                                    <Button
                                        type="button"
                                        emphasis="quaternary"
                                        size="small"
                                        role="tab"
                                        aria-selected={tab === 'info'}
                                        className={
                                            tab === 'info'
                                                ? channel[
                                                      'channel__nav-button--current'
                                                  ]
                                                : channel['channel__nav-button']
                                        }
                                        onClick={() => setTab('info')}
                                    >
                                        Info
                                    </Button>
                                    <Button
                                        type="button"
                                        emphasis="quaternary"
                                        size="small"
                                        role="tab"
                                        aria-selected={tab === 'configuration'}
                                        className={
                                            tab === 'configuration'
                                                ? channel[
                                                      'channel__nav-button--current'
                                                  ]
                                                : channel['channel__nav-button']
                                        }
                                        onClick={() => setTab('configuration')}
                                    >
                                        Configuration
                                    </Button>
                                </div>
                                <div
                                    className={channel['channel__main']}
                                    role="tabpanel"
                                >
                                    {tab === 'info' ? (
                                        <p className={channel['channel__help']}>
                                            Town Square. Info is unchanged.
                                            This sketch stays on Configuration.
                                        </p>
                                    ) : (
                                        <ConfigurationTab
                                            bannerOn={bannerOn}
                                            onBanner={setBannerOn}
                                            joinLeaveOn={joinLeaveOn}
                                            onJoinLeave={setJoinLeaveOn}
                                            bannerText={bannerText}
                                            onBannerText={setBannerText}
                                            bannerColor={bannerColor}
                                            onBannerColor={setBannerColor}
                                            bannerTextId={bannerTextId}
                                            bannerColorId={bannerColorId}
                                            choice={choice}
                                            onChoice={setChoice}
                                            people={people}
                                            onPeople={setPeople}
                                        />
                                    )}
                                </div>
                            </div>
                        </Modal>
                    </ModalOverlay>
                ) : null}
            </div>
        </div>
    );
}

function ConfigurationTab({
    bannerOn,
    onBanner,
    joinLeaveOn,
    onJoinLeave,
    bannerText,
    onBannerText,
    bannerColor,
    onBannerColor,
    bannerTextId,
    bannerColorId,
    choice,
    onChoice,
    people,
    onPeople,
}: {
    bannerOn: boolean;
    onBanner: (on: boolean) => void;
    joinLeaveOn: boolean;
    onJoinLeave: (on: boolean) => void;
    bannerText: string;
    onBannerText: (value: string) => void;
    bannerColor: string;
    onBannerColor: (value: string) => void;
    bannerTextId: string;
    bannerColorId: string;
    choice: ChannelAdminChoice;
    onChoice: (choice: ChannelAdminChoice) => void;
    people: string[];
    onPeople: (people: string[]) => void;
}) {
    return (
        <>
            <section className={channel['channel__block']}>
                <Switch
                    size="medium"
                    checked={bannerOn}
                    onChange={(event) => onBanner(event.target.checked)}
                >
                    Channel Banner
                </Switch>
                <p className={channel['channel__help']}>
                    When enabled, a customized banner will display at the top
                    of the channel.
                </p>
                {bannerOn ? (
                    <div className={channel['channel__fields']}>
                        <TextInput
                            id={bannerTextId}
                            type="text"
                            label="Banner text"
                            value={bannerText}
                            onChange={(event) =>
                                onBannerText(event.target.value)
                            }
                            autoComplete="off"
                        />
                        <p className={channel['channel__help']}>
                            Any single- or double-character symbols between
                            attributes (such as {'{ }'} /) will be removed if
                            those attribute values are not set. Empty attributes
                            will not appear in the banner or elsewhere in the
                            channel. The banner is hidden if there is no text
                            available.
                        </p>
                        <Button type="button" emphasis="tertiary" size="small">
                            + Attributes
                        </Button>
                        <div className={channel['channel__color']}>
                            <TextInput
                                id={bannerColorId}
                                type="text"
                                label="Banner color"
                                value={bannerColor}
                                onChange={(event) =>
                                    onBannerColor(event.target.value)
                                }
                                autoComplete="off"
                            />
                            <span
                                className={channel['channel__swatch']}
                                aria-hidden
                            />
                        </div>
                        <div>
                            <div className={channel['channel__title']}>
                                Preview
                            </div>
                            <div className={channel['channel__preview']}>
                                SECRET
                            </div>
                        </div>
                    </div>
                ) : null}
            </section>
            <Divider />
            <section className={channel['channel__block']}>
                <Switch
                    size="medium"
                    checked={joinLeaveOn}
                    onChange={(event) => onJoinLeave(event.target.checked)}
                >
                    Join/Leave System Messages
                </Switch>
                <p className={channel['channel__help']}>
                    When enabled, join and leave system messages are shown in
                    this channel for all users. When disabled, they are hidden
                    regardless of account-wide Advanced settings. Stored
                    messages reappear if you turn this back on.
                </p>
            </section>
            <Divider />
            <section
                className={channel['channel__block']}
                data-wt-focus="plan-b-quarantine-settings"
            >
                <h2 className={channel['channel__title']}>Quarantine reports</h2>
                <QuarantineReportsFields
                    choice={choice}
                    onChoice={onChoice}
                    people={people}
                    onPeople={onPeople}
                />
            </section>
        </>
    );
}
