import { useId, useState } from 'react';
import { Combobox } from '@mattermost/compass-ui/components/combobox';
import { Radio } from '@mattermost/compass-ui/components/radio';
import {
    ABAC_PICKER_HELP,
    ADDITIONAL_PEOPLE_HELP,
    CHANNEL_MEMBERS,
    CHANNEL_SAVE_HELP,
    PICKER_OPEN_POINT,
} from '../dataSpillageOptionsData';
import styles from '../quarantine.module.scss';

export type ChannelAdminChoice = 'follow' | 'on' | 'off';

type QuarantineReportsFieldsProps = {
    choice: ChannelAdminChoice;
    onChoice: (choice: ChannelAdminChoice) => void;
    people: string[];
    onPeople: (people: string[]) => void;
};

export default function QuarantineReportsFields({
    choice,
    onChoice,
    people,
    onPeople,
}: QuarantineReportsFieldsProps) {
    const groupId = useId();
    const helpId = useId();
    const name = useId();
    const [inputValue, setInputValue] = useState('');

    return (
        <div className={styles.quarantine}>
            <div className={styles['quarantine__group']}>
                <div id={groupId} className={styles['quarantine__legend']}>
                    Channel admins
                </div>
                <div
                    role="radiogroup"
                    aria-labelledby={groupId}
                    className={styles['quarantine__choices']}
                >
                    <div className={styles['quarantine__follow']}>
                        <Radio
                            name={name}
                            value="follow"
                            size="medium"
                            checked={choice === 'follow'}
                            onChange={() => onChoice('follow')}
                        >
                            Follow server setting
                        </Radio>
                        <span className={styles['quarantine__server']}>
                            Server setting is off.
                        </span>
                    </div>
                    <Radio
                        name={name}
                        value="on"
                        size="medium"
                        checked={choice === 'on'}
                        onChange={() => onChoice('on')}
                    >
                        On
                    </Radio>
                    <Radio
                        name={name}
                        value="off"
                        size="medium"
                        checked={choice === 'off'}
                        onChange={() => onChoice('off')}
                    >
                        Off
                    </Radio>
                </div>
            </div>
            <Combobox
                multiple
                label="Additional people"
                placeholder="Add a channel member"
                options={CHANNEL_MEMBERS}
                value={people}
                inputValue={inputValue}
                onInputChange={setInputValue}
                onChange={(next) => {
                    if (Array.isArray(next)) {
                        onPeople(next);
                        return;
                    }
                    onPeople([]);
                }}
                aria-describedby={helpId}
                emptyMessage="No matching channel members"
            />
            <p id={helpId} className={styles['quarantine__help']}>
                {ADDITIONAL_PEOPLE_HELP}
            </p>
            <p className={styles['quarantine__help']}>{ABAC_PICKER_HELP}</p>
            <p className={styles['quarantine__caption']}>{PICKER_OPEN_POINT}</p>
            <p className={styles['quarantine__help']}>{CHANNEL_SAVE_HELP}</p>
        </div>
    );
}
