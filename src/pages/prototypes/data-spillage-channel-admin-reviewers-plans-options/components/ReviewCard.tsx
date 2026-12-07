import AccountOutlineIcon from '@mattermost/compass-icons/components/account-outline';
import DownloadOutlineIcon from '@mattermost/compass-icons/components/download-outline';
import GlobeIcon from '@mattermost/compass-icons/components/globe';
import { Button } from '@mattermost/compass-ui/components/button';
import { Chip } from '@mattermost/compass-ui/components/chip';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Select } from '@mattermost/compass-ui/components/select';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import styles from '../report.module.scss';

const REVIEWER_OPTIONS = [
    { value: 'unassigned', label: 'Unassigned' },
    { value: 'admin', label: 'admin' },
];

type ReviewCardProps = {
    mode: 'short' | 'full';
    focusId?: string;
};

function MessagePreview() {
    return (
        <div className={styles['report__preview']}>
            <div className={styles['report__meta']}>
                <UserAvatar alt="admin" name="admin" size="20" />
                <span>admin</span>
                <span>January 30</span>
            </div>
            <p className={styles['report__body']}>Hello</p>
            <p className={styles['report__origin']}>
                Originally posted in ~Town Square
            </p>
        </div>
    );
}

function Person({ name }: { name: string }) {
    return (
        <span className={styles['report__person']}>
            <UserAvatar alt={name} name={name} size="20" />
            <span>{name}</span>
        </span>
    );
}

export default function ReviewCard({ mode, focusId }: ReviewCardProps) {
    return (
        <div
            className={styles.report}
            {...(focusId ? { 'data-wt-focus': focusId } : {})}
        >
            {mode === 'short' ? (
                <p className={styles['report__title']}>
                    <span className={styles['report__who']}>@admin</span>{' '}
                    submitted a message for review
                </p>
            ) : null}
            <div className={styles['report__row']}>
                <span className={styles['report__key']}>Status</span>
                <span className={styles['report__value']}>
                    <Chip size="small">Pending</Chip>
                </span>
            </div>
            <div className={styles['report__row']}>
                <span className={styles['report__key']}>Reason</span>
                <span className={styles['report__value']}>
                    <Chip size="small">Sensitive data</Chip>
                </span>
            </div>
            <div className={styles['report__row']}>
                <span className={styles['report__key']}>Message</span>
                <MessagePreview />
            </div>
            {mode === 'full' ? (
                <div className={styles['report__row']}>
                    <span className={styles['report__key']}>Post ID</span>
                    <span className={styles['report__value']}>
                        pt18ma9agtnobbrmgp8kowgrkh
                    </span>
                </div>
            ) : null}
            <div className={styles['report__row']}>
                <span className={styles['report__key']}>Reviewer</span>
                <Select
                    id={mode === 'short' ? 'reviewer-short' : 'reviewer-full'}
                    className={styles['report__select']}
                    aria-label="Reviewer"
                    size="small"
                    defaultValue="unassigned"
                    options={REVIEWER_OPTIONS}
                    leadingIcon={<Icon glyph={<AccountOutlineIcon />} />}
                />
            </div>
            {mode === 'full' ? (
                <>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>
                            Quarantined by
                        </span>
                        <Person name="admin" />
                    </div>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>
                            Quarantined at
                        </span>
                        <span className={styles['report__value']}>
                            Thursday, April 9, 2026 at 2:50:45 PM
                        </span>
                    </div>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>Comment</span>
                        <span className={styles['report__value']}>
                            &quot;asdasda&quot;
                        </span>
                    </div>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>Channel</span>
                        <span className={styles['report__person']}>
                            <Icon glyph={<GlobeIcon />} size="16" />
                            <span>Town Square</span>
                        </span>
                    </div>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>Team</span>
                        <span className={styles['report__value']}>Acme Co.</span>
                    </div>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>Posted by</span>
                        <Person name="admin" />
                    </div>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>Posted at</span>
                        <span className={styles['report__value']}>
                            Friday, January 30, 2026 at 6:12:15 PM
                        </span>
                    </div>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>
                            Exposure report
                        </span>
                        <Button
                            type="button"
                            emphasis="tertiary"
                            size="small"
                        >
                            Download exposure report
                        </Button>
                    </div>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>Report</span>
                        <Button
                            type="button"
                            emphasis="tertiary"
                            size="small"
                            leadingIcon={
                                <Icon glyph={<DownloadOutlineIcon />} />
                            }
                        >
                            Download Report
                        </Button>
                    </div>
                    <div className={styles['report__row']}>
                        <span className={styles['report__key']}>Actions</span>
                        <div className={styles['report__actions']}>
                            <Button
                                type="button"
                                emphasis="tertiary"
                                size="small"
                                destructive
                            >
                                Remove message
                            </Button>
                            <Button
                                type="button"
                                emphasis="tertiary"
                                size="small"
                            >
                                Keep message
                            </Button>
                        </div>
                    </div>
                </>
            ) : (
                <div className={styles['report__actions']}>
                    <Button type="button" emphasis="primary" size="small">
                        View details
                    </Button>
                </div>
            )}
        </div>
    );
}
