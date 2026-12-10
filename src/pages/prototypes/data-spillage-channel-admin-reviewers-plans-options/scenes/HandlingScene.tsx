import DataSpillagePage from '../components/DataSpillagePage';
import SketchNote from '../components/SketchNote';
import type { ReviewerSettings } from '../dataSpillageOptionsData';
import shell from '../shell.module.scss';

const NOTE =
    'Channel Administrators is a third checkbox in Additional reviewers. Allow reviewers to be set per channel is new and starts False. Save to see Permissions, Channel Settings, and Channel Configuration change. The warning counts channels with no eligible reviewer and names none. Check Channel Administrators to see the count drop. Remove both global reviewers and uncheck every box, then Save, to see the error.';

type HandlingSceneProps = {
    saved: ReviewerSettings;
    onSave: (next: ReviewerSettings) => void;
};

export default function HandlingScene({ saved, onSave }: HandlingSceneProps) {
    return (
        <div className={shell.shell}>
            <SketchNote description={NOTE} />
            <div className={shell['shell__product']}>
                <DataSpillagePage saved={saved} onSave={onSave} />
            </div>
        </div>
    );
}
