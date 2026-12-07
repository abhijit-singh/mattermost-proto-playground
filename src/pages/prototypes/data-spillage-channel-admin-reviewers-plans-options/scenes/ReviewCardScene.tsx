import { RightSidebarHeader } from '@mattermost/compass-ui/components/right-sidebar-header';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import { MessageInput, layoutStyles } from '@mattermost/compass-proto';
import DirectMessageShell from '../components/DirectMessageShell';
import ReviewCard from '../components/ReviewCard';
import SketchNote from '../components/SketchNote';
import shell from '../shell.module.scss';

const NOTE =
    'This card is unchanged. The bot label is content-review, which is what the capture showed. The server renames that display name to Data Spillage Bot the next time a quarantine runs. Channel admin controls are not on this card.';

export default function ReviewCardScene() {
    return (
        <div className={shell.shell}>
            <SketchNote description={NOTE} />
            <DirectMessageShell
                botName="content-review"
                composerPlaceholder="Write to content-review"
                trailing={<ThreadCard />}
            >
                <ReviewCard mode="short" focusId="review-short-card" />
            </DirectMessageShell>
        </div>
    );
}

function ThreadCard() {
    return (
        <div className={layoutStyles['channel-shell__right-sidebar']}>
            <RightSidebarHeader
                title="Thread"
                secondaryTitle="content-review"
            />
            <div className={shell['shell__thread']}>
                <Scrollbar className={shell['shell__thread-scroll']}>
                    <div className={shell['shell__thread-body']}>
                        <h2 className={shell['shell__thread-title']}>
                            message for review
                        </h2>
                        <ReviewCard mode="full" />
                    </div>
                </Scrollbar>
                <div className={layoutStyles['channel-shell__message-input']}>
                    <MessageInput
                        width="narrow"
                        placeholder="Reply to this thread..."
                    />
                </div>
            </div>
        </div>
    );
}
