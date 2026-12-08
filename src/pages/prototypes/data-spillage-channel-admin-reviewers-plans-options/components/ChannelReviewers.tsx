import { useId, useState } from 'react';
import { Checkbox } from '@mattermost/compass-ui/components/checkbox';
import { Combobox } from '@mattermost/compass-ui/components/combobox';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import {
    ADDABLE_OPTIONS,
    ADDED_REVIEWERS_HELP,
    CHANNEL_ADMINS_HELP,
    CHANNEL_ADMINS_NONE,
    NO_REVIEWER_DESCRIPTION,
    NO_REVIEWER_TITLE,
    OTHER_REVIEWERS_LABEL,
    channelReviewers,
    serverReviewersSummary,
    type ChannelProfile,
    type ChannelReviewerState,
} from '../dataSpillageOptionsData';
import styles from '../reviewers.module.scss';

type ChannelReviewersProps = {
    channel: ChannelProfile;
    value: ChannelReviewerState;
    onChange: (next: ChannelReviewerState) => void;
};

/**
 * Content Reviewers for one channel (Option 1b): a summary of reviewers set
 * in System Console, Channel Administrators, and other reviewers picked from
 * channel members who can read the channel.
 */
export default function ChannelReviewers({ channel, value, onChange }: ChannelReviewersProps) {
    const [inputValue, setInputValue] = useState('');
    const labelId = useId();
    const helpId = useId();
    const adminsHelpId = useId();
    const empty = channelReviewers(value, channel).length === 0;
    const noAdmins = channel.admins.length === 0;
    const summary = serverReviewersSummary(channel);

    return (
        <div className={styles.reviewers}>
            {summary ? <p className={styles['reviewers__help']}>{summary}</p> : null}
            <div className={styles['reviewers__field']}>
                <Checkbox
                    size="medium"
                    checked={value.channelAdmins}
                    aria-describedby={adminsHelpId}
                    onChange={(event) =>
                        onChange({ ...value, channelAdmins: event.target.checked })
                    }
                >
                    Include channel administrators
                </Checkbox>
                <p
                    id={adminsHelpId}
                    className={
                        noAdmins
                            ? `${styles['reviewers__check-help']} ${styles['reviewers__check-help--gap']}`
                            : styles['reviewers__check-help']
                    }
                >
                    {noAdmins ? CHANNEL_ADMINS_NONE : CHANNEL_ADMINS_HELP}
                </p>
            </div>
            <div className={styles['reviewers__field']}>
                <div id={labelId} className={styles['reviewers__heading']}>
                    {OTHER_REVIEWERS_LABEL}
                </div>
                <Combobox
                    multiple
                    aria-labelledby={labelId}
                    placeholder="Search channel members"
                    options={ADDABLE_OPTIONS}
                    value={value.added}
                    inputValue={inputValue}
                    onInputChange={setInputValue}
                    onChange={(next) =>
                        onChange({ ...value, added: Array.isArray(next) ? next : [] })
                    }
                    aria-describedby={helpId}
                    emptyMessage="No matching channel members"
                />
                <p id={helpId} className={styles['reviewers__help']}>
                    {ADDED_REVIEWERS_HELP}
                </p>
            </div>
            {empty ? (
                <SectionNotice
                    type="danger"
                    title={NO_REVIEWER_TITLE}
                    description={NO_REVIEWER_DESCRIPTION}
                />
            ) : null}
        </div>
    );
}
