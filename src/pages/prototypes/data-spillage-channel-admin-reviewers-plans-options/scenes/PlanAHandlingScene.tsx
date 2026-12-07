import DataSpillagePage from '../components/DataSpillagePage';
import SketchNote from '../components/SketchNote';
import shell from '../shell.module.scss';

const NOTE =
    'Save stays off until Channel admins changes. The sentence beside Channel admins is visible before Save: turning it on sends open reports server-wide. This page shows the planned send-time skip: a reviewer who cannot read an ABAC channel is not sent the report. Today the direct message is still sent, and opening the details returns 403.';

export default function PlanAHandlingScene() {
    return (
        <div className={shell.shell}>
            <SketchNote description={NOTE} />
            <div className={shell['shell__product']}>
                <DataSpillagePage plan="a" />
            </div>
        </div>
    );
}
