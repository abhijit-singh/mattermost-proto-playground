import { CHANNEL_ID } from '../dataSpillageOptionsData';
import DirectMessageShell from '../components/DirectMessageShell';
import SketchNote from '../components/SketchNote';
import shell from '../shell.module.scss';

const NOTE =
    'The display name is not used because PM has not confirmed it. This notice names the channel by id only.';

export default function PlanAEmptyScene() {
    return (
        <div className={shell.shell}>
            <SketchNote description={NOTE} />
            <DirectMessageShell
                botName="Data Spillage bot"
                composerPlaceholder="Write to Data Spillage bot"
            >
                <EmptyNotice />
            </DirectMessageShell>
        </div>
    );
}

function EmptyNotice() {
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
                    onClick={(event) => event.preventDefault()}
                >
                    Channel Configuration
                </a>{' '}
                for channel id {CHANNEL_ID}.
            </p>
            <p className={shell['shell__notice']}>
                This notice does not include the message, files, author, or
                reason.
            </p>
        </div>
    );
}
