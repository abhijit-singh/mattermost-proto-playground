import DataSpillagePage from '../components/DataSpillagePage';
import SketchNote from '../components/SketchNote';
import type { ReviewerSettings } from '../dataSpillageOptionsData';
import shell from '../shell.module.scss';

const NOTE =
    'Separate option, not in the initial scope. Send reports to global reviewers decides whether the reviewers set on this page get reports from every channel, or only from channels with no channel reviewer who can read them. It says team reviewers when Same reviewers for all teams is False. Later triggers, such as no action after a set time or an escalation from a channel reviewer, would be more choices in this row.';

type BackupOptionSceneProps = {
    saved: ReviewerSettings;
    onSave: (next: ReviewerSettings) => void;
};

export default function BackupOptionScene({
    saved,
    onSave,
}: BackupOptionSceneProps) {
    return (
        <div className={shell.shell}>
            <SketchNote description={NOTE} />
            <div className={shell['shell__product']}>
                <DataSpillagePage saved={saved} onSave={onSave} showBackupOption />
            </div>
        </div>
    );
}
