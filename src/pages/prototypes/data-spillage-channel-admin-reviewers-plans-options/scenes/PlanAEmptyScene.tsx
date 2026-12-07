import { ABAC_SKIP_ASSUMPTION, CHANNEL_ID } from '../dataSpillageOptionsData';
import DirectMessageShell from '../components/DirectMessageShell';
import SketchNote from '../components/SketchNote';
import shell from '../shell.module.scss';

const NOTE = `The display name is not used because PM has not confirmed it. This notice names the channel by id only. The Channel Configuration link opens Plan A — Channel Configuration. ${ABAC_SKIP_ASSUMPTION}`;

type PlanAEmptySceneProps = {
    onOpenConfiguration: () => void;
};

export default function PlanAEmptyScene({
    onOpenConfiguration,
}: PlanAEmptySceneProps) {
    return (
        <div className={shell.shell}>
            <SketchNote description={NOTE} />
            <DirectMessageShell
                botName="Data Spillage bot"
                composerPlaceholder="Write to Data Spillage bot"
            >
                <EmptyNotice onOpenConfiguration={onOpenConfiguration} />
            </DirectMessageShell>
        </div>
    );
}

function EmptyNotice({
    onOpenConfiguration,
}: {
    onOpenConfiguration: () => void;
}) {
    return (
        <div data-wt-focus="plan-a-empty-notice">
            <p className={shell['shell__notice']}>
                No eligible reviewer can read channel id {CHANNEL_ID}.
            </p>
            <p className={shell['shell__notice']}>
                Open{' '}
                <a
                    className={shell['shell__link']}
                    href={`#channel-configuration-${CHANNEL_ID}`}
                    onClick={(event) => {
                        event.preventDefault();
                        onOpenConfiguration();
                    }}
                >
                    Channel Configuration
                </a>{' '}
                for channel id {CHANNEL_ID}.
            </p>
            <p className={shell['shell__notice']}>
                This notice does not include the message, files, author,
                reason, team, or display name.
            </p>
        </div>
    );
}
