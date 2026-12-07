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
    ADDITIONAL_SETTINGS_HELP,
    CONTENT_REVIEWERS_HELP,
    NOTIFICATION_HELP,
    NOTIFICATION_ROWS,
    PLAN_A_CHANNEL_ADMINS_HELP,
    PLAN_A_SAVE_OFF,
    PLAN_A_SAVE_ON,
    PLAN_A_SEND_SCOPE,
    PLAN_B_CHANNEL_ADMINS_HELP,
    PLAN_B_SAVE_OFF,
    PLAN_B_SAVE_ON,
    PLAN_B_SEND_SCOPE,
    QUARANTINE_REASONS,
} from '../dataSpillageOptionsData';
import settings from '../settings.module.scss';

type Plan = 'a' | 'b';
type BooleanValue = 'true' | 'false';

type DataSpillagePageProps = {
    plan: Plan;
};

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

export default function DataSpillagePage({ plan }: DataSpillagePageProps) {
    const ns = useId();
    const [channelAdmins, setChannelAdmins] = useState<BooleanValue>('false');
    const [saved, setSaved] = useState<BooleanValue>('false');
    const [notice, setNotice] = useState<string | null>(null);
    const [reasons, setReasons] = useState<string[]>([...QUARANTINE_REASONS]);
    const dirty = channelAdmins !== saved;

    const save = () => {
        const turningOn = channelAdmins === 'true';
        if (plan === 'a') {
            setNotice(turningOn ? PLAN_A_SAVE_ON : PLAN_A_SAVE_OFF);
        } else {
            setNotice(turningOn ? PLAN_B_SAVE_ON : PLAN_B_SAVE_OFF);
        }
        setSaved(channelAdmins);
    };

    const cancel = () => {
        setChannelAdmins(saved);
        setNotice(null);
    };

    return (
        <AdminConsoleFrame
            title="Data Spillage Handling"
            activeItem="spillage"
            showFooter
            saveDisabled={!dirty}
            onSave={save}
            onCancel={cancel}
        >
            {notice ? (
                <SectionNotice type="success" title="Saved" description={notice} />
            ) : null}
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
                        defaultValue="true"
                    />
                    <div className={settings['settings__row']}>
                        <div className={settings['settings__label']}>
                            Reviewers
                        </div>
                        <div className={settings['settings__fields']}>
                            <Combobox
                                aria-label="Reviewers"
                                placeholder="Start typing to search for users..."
                                options={[]}
                                emptyMessage="Start typing to search for users..."
                                className={settings['settings__search']}
                            />
                        </div>
                    </div>
                    <div className={settings['settings__row']}>
                        <div className={settings['settings__label']}>
                            Additional reviewers
                        </div>
                        <div className={settings['settings__fields']}>
                            <div className={settings['settings__check-row']}>
                                <Checkbox
                                    name={`${ns}-sysadmin`}
                                    defaultChecked
                                    size="medium"
                                >
                                    System Administrators
                                </Checkbox>
                                <Checkbox
                                    name={`${ns}-teamadmin`}
                                    defaultChecked
                                    size="medium"
                                >
                                    Team Administrators
                                </Checkbox>
                            </div>
                            <p className={settings['settings__help']}>
                                {ADDITIONAL_REVIEWERS_HELP}
                            </p>
                        </div>
                    </div>
                    <TrueFalse
                        name={`${ns}-channel-admins`}
                        label="Channel admins"
                        value={channelAdmins}
                        onChange={setChannelAdmins}
                        help={
                            plan === 'a'
                                ? PLAN_A_CHANNEL_ADMINS_HELP
                                : PLAN_B_CHANNEL_ADMINS_HELP
                        }
                        extra={
                            plan === 'a' ? PLAN_A_SEND_SCOPE : PLAN_B_SEND_SCOPE
                        }
                        focusId={
                            plan === 'a' ? 'plan-a-channel-admins' : undefined
                        }
                    />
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
