import { Button } from '@mattermost/compass-ui/components/button';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import {
    ZERO_REVIEWERS_CONFIRM_BODY,
    ZERO_REVIEWERS_CONFIRM_TITLE,
} from '../dataSpillageOptionsData';
import channel from '../channel.module.scss';

type ZeroReviewersConfirmProps = {
    open: boolean;
    container: HTMLElement;
    onCancel: () => void;
    onConfirm: () => void;
};

/** Shown when the person's own change would leave the channel with no eligible reviewer. */
export default function ZeroReviewersConfirm({
    open,
    container,
    onCancel,
    onConfirm,
}: ZeroReviewersConfirmProps) {
    return (
        <ModalOverlay
            open={open}
            onClose={onCancel}
            container={container}
            lockScroll={false}
            className={channel['channel__scrim']}
        >
            <Modal
                open={open}
                onClose={onCancel}
                title={ZERO_REVIEWERS_CONFIRM_TITLE}
                size="small"
                footer={
                    <>
                        <Button type="button" emphasis="tertiary" onClick={onCancel}>
                            Cancel
                        </Button>
                        <Button type="button" emphasis="primary" destructive onClick={onConfirm}>
                            Save anyway
                        </Button>
                    </>
                }
            >
                <p className={channel['channel__confirm']}>{ZERO_REVIEWERS_CONFIRM_BODY}</p>
            </Modal>
        </ModalOverlay>
    );
}
