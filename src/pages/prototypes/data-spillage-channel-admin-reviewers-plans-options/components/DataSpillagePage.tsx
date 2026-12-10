import { useId, useState } from 'react';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Checkbox } from '@mattermost/compass-ui/components/checkbox';
import { Chip } from '@mattermost/compass-ui/components/chip';
import { Combobox } from '@mattermost/compass-ui/components/combobox';
import { Radio } from '@mattermost/compass-ui/components/radio';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import AdminConsoleFrame from './AdminConsoleFrame';
import {
    ADDITIONAL_REVIEWERS_HELP,
    ADDITIONAL_REVIEWERS_OPEN_REPORTS,
    ADDITIONAL_SETTINGS_HELP,
    BACKUP_OPTIONS,
    CONTENT_REVIEWERS_HELP,
    GLOBAL_REVIEWERS_LABEL,
    GLOBAL_REVIEWER_OPTIONS,
    NO_GLOBAL_REVIEWERS_ERROR,
    NOTIFICATION_HELP,
    NOTIFICATION_ROWS,
    PER_CHANNEL_HELP,
    PER_CHANNEL_LABEL,
    QUARANTINE_REASONS,
    backupHelp,
    backupLabel,
    channelsWithoutReviewersCount,
    noEligibleReviewersDescription,
    noEligibleReviewersTitle,
    type BackupValue,
    type ReviewerSettings,
} from '../dataSpillageOptionsData';
import settings from '../settings.module.scss';

type BooleanValue = 'true' | 'false';

type DataSpillagePageProps = {
    saved: ReviewerSettings;
    onSave: (next: ReviewerSettings) => void;
    /** Shows the separate backup-reviewer option (not in the initial scope). */
    showBackupOption?: boolean;
};

const toBool = (value: BooleanValue) => value === 'true';
const toValue = (value: boolean): BooleanValue => (value ? 'true' : 'false');

function TrueFalse({
    name,
    label,
    help,
    extra,
    value,
    onChange,
    defaultValue,
    describedBy,
    focusId,
}: {
    name: string;
    label: string;
    help?: string;
    extra?: string;
    value?: BooleanValue;
    onChange?: (value: BooleanValue) => void;
    defaultValue?: BooleanValue;
    describedBy?: string;
    focusId?: string;
}) {
    const labelId = useId();
    const helpId = useId();
    const controlled = value !== undefined && onChange !== undefined;
    return (
        <div
            className={settings['settings__row']}
            {...(focusId ? { 'data-wt-focus': focusId } : {})}
        >
            <div id={labelId} className={settings['settings__label']}>
                {label}
            </div>
            <div className={settings['settings__fields']}>
                <div
                    role="radiogroup"
                    aria-labelledby={labelId}
                    aria-describedby={describedBy ?? (help ? helpId : undefined)}
                    className={settings['settings__radio-row']}
                >
                    <Radio
                        name={name}
                        value="true"
                        size="medium"
                        checked={controlled ? value === 'true' : undefined}
                        defaultChecked={
                            controlled ? undefined : defaultValue === 'true'
                        }
                        onChange={
                            controlled
                                ? () => onChange('true')
                                : undefined
                        }
                    >
                        True
                    </Radio>
                    <Radio
                        name={name}
                        value="false"
                        size="medium"
                        checked={controlled ? value === 'false' : undefined}
                        defaultChecked={
                            controlled ? undefined : defaultValue !== 'true'
                        }
                        onChange={
                            controlled
                                ? () => onChange('false')
                                : undefined
                        }
                    >
                        False
                    </Radio>
                </div>
                {help ? (
                    <p id={helpId} className={settings['settings__help']}>
                        {help}
                    </p>
                ) : null}
                {extra ? (
                    <p className={settings['settings__help']}>{extra}</p>
                ) : null}
            </div>
        </div>
    );
}

export default function DataSpillagePage({
    saved,
    onSave,
    showBackupOption = false,
}: DataSpillagePageProps) {
    const ns = useId();
    const backupLabelId = useId();
    const backupHelpId = useId();
    const [channelAdmins, setChannelAdmins] = useState(saved.channelAdmins);
    const initialGlobal = GLOBAL_REVIEWER_OPTIONS.map((option) => option.value);
    const [globalReviewers, setGlobalReviewers] = useState<string[]>(initialGlobal);
    const [savedGlobal, setSavedGlobal] = useState<string[]>(initialGlobal);
    const [globalInput, setGlobalInput] = useState('');
    const [sysAdmins, setSysAdmins] = useState(true);
    const [savedSysAdmins, setSavedSysAdmins] = useState(true);
    const [teamAdmins, setTeamAdmins] = useState(true);
    const [savedTeamAdmins, setSavedTeamAdmins] = useState(true);
    const [saveAttempted, setSaveAttempted] = useState(false);
    const [perChannel, setPerChannel] = useState<BooleanValue>(
        toValue(saved.perChannel),
    );
    const [sameForAllTeams, setSameForAllTeams] = useState<BooleanValue>('true');
    const [savedSame, setSavedSame] = useState<BooleanValue>('true');
    const [backup, setBackup] = useState<BackupValue>('always');
    const [savedBackup, setSavedBackup] = useState<BackupValue>('always');
    const [reasons, setReasons] = useState<string[]>([...QUARANTINE_REASONS]);

    const dirty =
        channelAdmins !== saved.channelAdmins ||
        toBool(perChannel) !== saved.perChannel ||
        sameForAllTeams !== savedSame ||
        backup !== savedBackup ||
        sysAdmins !== savedSysAdmins ||
        teamAdmins !== savedTeamAdmins ||
        globalReviewers.join() !== savedGlobal.join();

    // Shipped rule: with one set of reviewers for all teams, someone must review.
    const noReviewers =
        toBool(sameForAllTeams) &&
        globalReviewers.length === 0 &&
        !sysAdmins &&
        !teamAdmins &&
        !channelAdmins;
    const showError = saveAttempted && noReviewers;

    const save = () => {
        if (noReviewers) {
            setSaveAttempted(true);
            return;
        }
        setSaveAttempted(false);
        onSave({ channelAdmins, perChannel: toBool(perChannel) });
        setSavedSame(sameForAllTeams);
        setSavedBackup(backup);
        setSavedGlobal(globalReviewers);
        setSavedSysAdmins(sysAdmins);
        setSavedTeamAdmins(teamAdmins);
    };

    const cancel = () => {
        setChannelAdmins(saved.channelAdmins);
        setPerChannel(toValue(saved.perChannel));
        setSameForAllTeams(savedSame);
        setBackup(savedBackup);
        setGlobalReviewers(savedGlobal);
        setSysAdmins(savedSysAdmins);
        setTeamAdmins(savedTeamAdmins);
        setSaveAttempted(false);
    };

    return (
        <AdminConsoleFrame
            title="Data Spillage Handling"
            activeItem="spillage"
            showFooter
            saveDisabled={!dirty}
            onSave={save}
            onCancel={cancel}
            footerStatus={showError ? 'error' : 'none'}
        >
            <TrueFalse
                name={`${ns}-enable`}
                label="Enable Data Spillage Handling"
                defaultValue="true"
            />
            <AdminPanel
                title="Content Reviewers"
                subtitle={CONTENT_REVIEWERS_HELP}
            >
                <div className={settings.settings}>
                    <TrueFalse
                        name={`${ns}-same`}
                        label="Same reviewers for all teams"
                        value={sameForAllTeams}
                        onChange={setSameForAllTeams}
                    />
                    {toBool(sameForAllTeams) ? (
                        <div
                            className={settings['settings__row']}
                            data-wt-focus="global-reviewers"
                        >
                            <div className={settings['settings__label']}>
                                {GLOBAL_REVIEWERS_LABEL}
                            </div>
                            <div className={settings['settings__fields']}>
                                <Combobox
                                    multiple
                                    aria-label={GLOBAL_REVIEWERS_LABEL}
                                    placeholder="Start typing to search for users..."
                                    options={GLOBAL_REVIEWER_OPTIONS}
                                    value={globalReviewers}
                                    onChange={(next) =>
                                        setGlobalReviewers(Array.isArray(next) ? next : [])
                                    }
                                    inputValue={globalInput}
                                    onInputChange={setGlobalInput}
                                    emptyMessage="No matching users"
                                    className={settings['settings__search']}
                                    invalid={showError}
                                    message={showError ? NO_GLOBAL_REVIEWERS_ERROR : undefined}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className={settings['settings__row']}>
                            <div className={settings['settings__label']}>
                                Configure data spillage handling per team
                            </div>
                            <div className={settings['settings__fields']}>
                                <Combobox
                                    label="Acme Co."
                                    placeholder="Start typing to search for users..."
                                    options={[]}
                                    emptyMessage="Start typing to search for users..."
                                    className={settings['settings__search']}
                                />
                            </div>
                        </div>
                    )}
                    <div
                        className={settings['settings__row']}
                        data-wt-focus="additional-reviewers"
                    >
                        <div className={settings['settings__label']}>
                            Additional reviewers
                        </div>
                        <div className={settings['settings__fields']}>
                            <div className={settings['settings__check-row']}>
                                <Checkbox
                                    name={`${ns}-sysadmin`}
                                    checked={sysAdmins}
                                    onChange={(event) => setSysAdmins(event.target.checked)}
                                    size="medium"
                                >
                                    System Administrators
                                </Checkbox>
                                <Checkbox
                                    name={`${ns}-teamadmin`}
                                    checked={teamAdmins}
                                    onChange={(event) => setTeamAdmins(event.target.checked)}
                                    size="medium"
                                >
                                    Team Administrators
                                </Checkbox>
                                <Checkbox
                                    name={`${ns}-channeladmin`}
                                    checked={channelAdmins}
                                    onChange={(event) =>
                                        setChannelAdmins(event.target.checked)
                                    }
                                    size="medium"
                                >
                                    Channel Administrators
                                </Checkbox>
                            </div>
                            <p className={settings['settings__help']}>
                                {ADDITIONAL_REVIEWERS_HELP}
                            </p>
                            <p className={settings['settings__help']}>
                                {ADDITIONAL_REVIEWERS_OPEN_REPORTS}
                            </p>
                        </div>
                    </div>
                    {channelsWithoutReviewersCount(channelAdmins) > 0 ? (
                        <div data-wt-focus="no-reviewer-error">
                            <SectionNotice
                                type="warning"
                                title={noEligibleReviewersTitle(
                                    channelsWithoutReviewersCount(channelAdmins),
                                )}
                                description={noEligibleReviewersDescription(channelAdmins)}
                            />
                        </div>
                    ) : null}
                    <TrueFalse
                        name={`${ns}-per-channel`}
                        label={PER_CHANNEL_LABEL}
                        value={perChannel}
                        onChange={setPerChannel}
                        help={PER_CHANNEL_HELP}
                        focusId="per-channel-setting"
                    />
                    {showBackupOption ? (
                        <div
                            className={settings['settings__row']}
                            data-wt-focus="backup-setting"
                        >
                            <div
                                id={backupLabelId}
                                className={settings['settings__label']}
                            >
                                {backupLabel(toBool(sameForAllTeams))}
                            </div>
                            <div className={settings['settings__fields']}>
                                <div
                                    role="radiogroup"
                                    aria-labelledby={backupLabelId}
                                    aria-describedby={backupHelpId}
                                    className={settings['settings__radio-stack']}
                                >
                                    {BACKUP_OPTIONS.map((option) => (
                                        <Radio
                                            key={option.value}
                                            name={`${ns}-backup`}
                                            value={option.value}
                                            size="medium"
                                            checked={backup === option.value}
                                            onChange={() =>
                                                setBackup(option.value)
                                            }
                                        >
                                            {option.label}
                                        </Radio>
                                    ))}
                                </div>
                                <p
                                    id={backupHelpId}
                                    className={settings['settings__help']}
                                >
                                    {backupHelp(toBool(sameForAllTeams))}
                                </p>
                            </div>
                        </div>
                    ) : null}
                </div>
            </AdminPanel>
            <AdminPanel title="Notification Settings" subtitle={NOTIFICATION_HELP}>
                <div className={settings.settings}>
                    {NOTIFICATION_ROWS.map((row) => (
                        <div key={row.id} className={settings['settings__row']}>
                            <div className={settings['settings__label']}>
                                {row.label}
                            </div>
                            <div
                                className={settings['settings__check-row']}
                                role="group"
                                aria-label={row.label}
                            >
                                {row.targets.map((target) => (
                                    <Checkbox
                                        key={target.id}
                                        name={`${ns}-${row.id}-${target.id}`}
                                        defaultChecked={target.checked}
                                        size="medium"
                                    >
                                        {target.label}
                                    </Checkbox>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </AdminPanel>
            <AdminPanel
                title="Additional Settings"
                subtitle={ADDITIONAL_SETTINGS_HELP}
            >
                <div className={settings.settings}>
                    <div className={settings['settings__row']}>
                        <div className={settings['settings__label']}>
                            Reasons for quarantine
                        </div>
                        <div
                            className={settings['settings__chips']}
                            aria-label="Reasons for quarantine"
                        >
                            {reasons.map((reason) => (
                                <Chip
                                    key={reason}
                                    size="small"
                                    onRemove={() =>
                                        setReasons((current) =>
                                            current.filter(
                                                (item) => item !== reason,
                                            ),
                                        )
                                    }
                                >
                                    {reason}
                                </Chip>
                            ))}
                        </div>
                    </div>
                    <TrueFalse
                        name={`${ns}-reporter-comment`}
                        label="Require reporters to add comment"
                        defaultValue="true"
                    />
                    <TrueFalse
                        name={`${ns}-reviewer-comment`}
                        label="Require reviewers to add comment"
                        defaultValue="true"
                    />
                    <TrueFalse
                        name={`${ns}-hide`}
                        label="Hide message from channel while it is being reviewed"
                        defaultValue="true"
                    />
                </div>
            </AdminPanel>
        </AdminConsoleFrame>
    );
}

