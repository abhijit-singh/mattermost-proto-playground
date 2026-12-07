import { ABAC_SKIP_ASSUMPTION, CHANNEL_ID } from '../dataSpillageOptionsData';
import DirectMessageShell from '../components/DirectMessageShell';
import SketchNote from '../components/SketchNote';
import shell from '../shell.module.scss';

const NOTE = `The display name is not used because PM has not confirmed it. The system admin can turn Channel admins on for this channel, or name a member, from Channel Configuration, without turning the server setting on. ${ABAC_SKIP_ASSUMPTION}`;

type PlanBEmptySceneProps = {
    onOpenConfiguration: () => void;
};

export default function PlanBEmptyScene({
    onOpenConfiguration,
}: PlanBEmptySceneProps) {
    return (
        <div className={shell.shell}>
            <SketchNote description={NOTE} />
            <DirectMessageShell
                botName="Data Spillage bot"
                composerPlaceholder="Write to Data Spillage bot"
            >
                <div data-wt-focus="plan-b-empty-notice">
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
                        This notice does not include the message, files,
                        author, or reason.
                    </p>
                </div>
            </DirectMessageShell>
        </div>
    );
}
