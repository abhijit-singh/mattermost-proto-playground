import DataSpillagePage from '../components/DataSpillagePage';
import SketchNote from '../components/SketchNote';
import shell from '../shell.module.scss';

const NOTE =
    'Save stays off until Channel admins changes. The sentence beside Channel admins is visible before Save: saving the server setting updates only channels still on Follow server setting. The skip rule on this page is the plan: today the direct message is still sent, and the details call returns 403.';

export default function PlanBHandlingScene() {
    return (
        <div className={shell.shell}>
            <SketchNote description={NOTE} />
            <div className={shell['shell__product']}>
                <DataSpillagePage plan="b" />
            </div>
        </div>
    );
}
