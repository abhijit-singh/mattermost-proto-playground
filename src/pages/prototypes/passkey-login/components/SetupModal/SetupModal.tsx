import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { copy } from '../../passkeyCopy';
import SetupPage, { type SetupPageProps } from '../SetupPage/SetupPage';
import { SKIP_COST_ID, setupFooter } from '../SetupPage/setupFooter';
import styles from './SetupModal.module.scss';

/**
 * Post-log-in "Set up passkeys" on web and desktop (hybrid, G7·A notes
 * 2026-11-30): option C's entry (a modal over the app) holding option B's
 * steps. The body is `SetupPage` with `variant="modal"`, so the step logic is
 * the page's own; only the frame changes.
 *
 * Footer (G5·A·4 polish 1 and 5): the exit is in the Compass `Modal` footer,
 * so it stays in view while the body scrolls. "Skip for now" has the
 * skip-cost line beside it (`footerLeading`); the finish action is "Done".
 *
 * Overlay wiring: the scene owns `open` and the portal node (`container`, a
 * positioned frame inside the app window so the walkthrough ring can reach
 * the steps); `ModalOverlay` draws the backdrop; `Modal` owns initial focus,
 * the Tab trap, Escape and focus restore. "Skip for now", Escape, the close
 * button and a backdrop click all skip (`onSkip`; polish 3, Compass rule
 * "close on Escape and on the backdrop"). The round-4 body footer with no
 * backdrop close is in `stash/SetupModalBodyFooter/`.
 *
 * The prompt is never shown in a passkey session or on a device that can't
 * create passkeys (frame A-9): the scene doesn't open it then.
 */
export interface SetupModalProps extends Omit<SetupPageProps, 'variant'> {
  open: boolean;
  container: HTMLElement | null;
  /** Skip for now, Escape, the close button and a backdrop click. */
  onSkip: () => void;
}

export default function SetupModal({
  open,
  container,
  onSkip,
  ...page
}: SetupModalProps) {
  const footer = setupFooter({
    state: page.state,
    variant: 'modal',
    mode: page.mode,
    onSkip,
    onGoToApp: page.onGoToApp,
  });

  return (
    <ModalOverlay
      open={open}
      container={container}
      lockScroll={false}
      onClose={onSkip}
      className={styles['setup-modal__overlay']}
      style={{ position: 'absolute' }}
    >
      <Modal
        open={open}
        title={copy.setupTitle}
        size="medium"
        onClose={onSkip}
        className={styles['setup-modal']}
        footerLeading={
          footer.leading ? (
            <p id={SKIP_COST_ID} className={styles['setup-modal__skip-cost']}>
              {footer.leading}
            </p>
          ) : undefined
        }
        footer={footer.actions}
      >
        <SetupPage {...page} variant="modal" onSkip={onSkip} />
      </Modal>
    </ModalOverlay>
  );
}
