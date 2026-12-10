import type { ReactNode } from 'react';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { SegmentedControl } from '@mattermost/compass-ui/components/segmented-control';
import {
    CHANNEL_SAMPLES,
    type ChannelSample,
} from '../dataSpillageOptionsData';
import shell from '../shell.module.scss';

type SketchNoteProps = {
    description: string;
    /** Reviewer aid outside the product frame, e.g. flipping a saved setting. */
    actionLabel?: string;
    onAction?: () => void;
    /** Sample channels to switch between. Omit to hide the switch. */
    samples?: ChannelSample[];
    sample?: ChannelSample;
    onSample?: (next: ChannelSample) => void;
};

export default function SketchNote({
    description,
    actionLabel,
    onAction,
    samples,
    sample,
    onSample,
}: SketchNoteProps) {
    let body: ReactNode = description;
    if (samples && sample && onSample) {
        body = (
            <>
                {description}
                <div className={shell['shell__samples']}>
                    <span>Sample channel</span>
                    <SegmentedControl
                        role="radiogroup"
                        size="small"
                        aria-label="Sample channel"
                        value={sample}
                        onChange={(key) => onSample(key as ChannelSample)}
                        options={samples.map((key) => ({
                            key,
                            label: CHANNEL_SAMPLES[key].label,
                        }))}
                    />
                </div>
            </>
        );
    }
    return (
        <SectionNotice
            type="info"
            title="Sketch note"
            description={body}
            {...(actionLabel && onAction
                ? { secondaryButtonLabel: actionLabel, onSecondaryAction: onAction }
                : {})}
        />
    );
}
