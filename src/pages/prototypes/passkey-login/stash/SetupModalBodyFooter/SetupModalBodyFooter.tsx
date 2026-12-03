import type { ReactNode } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import SetupPage, {
  type SetupPageProps,
  type SetupState,
} from '../../components/SetupPage/SetupPage';
import { copy } from '../../passkeyCopy';
import styles from './SetupModalBodyFooter.module.scss';

/**
 * STASHED 2026-12-01. Not imported anywhere. See `../README.md`.
 *
 * The setup modal as build round 4 wired it (G5·A·4):
 * - The exit rendered at the end of the scrolling body, not in the `Modal`
 *   footer: "Skip for now" with the skip-cost line above it, or "Go to Team
 *   Chat" (tertiary until both steps were Ready, then primary).
 * - `ModalOverlay` had no `onClose`, so a backdrop click did nothing ("a
 *   stray click beside the dialog never skips setup").
 *
 * Retired by G5·A·4 polish 1, 3 and 5: the exit moved into the Modal footer
 * so it stays in view while the body scrolls, a backdrop click now skips,
 * and the modal's finish action is "Done". Kept as it was, apart from import
 * paths. With the live `SetupPage` (which no longer renders an exit in its
 * modal variant), this wrapper adds the round-4 body exit after it.
 */
const STEP1_DONE: SetupState[] = [
  'computer-ready',
  'phone-code',
  'other-passkey',
  'phone-ready',
  'already-registered',
];

export interface SetupModalBodyFooterProps extends Omit<
  SetupPageProps,
  'variant'
> {
  open: boolean;
  container: HTMLElement | null;
  onSkip: () => void;
}

/** The round-4 exit block at the end of the modal body. */
function bodyFooter(
  state: SetupState,
  onSkip: () => void,
  onGoToApp: () => void,
): ReactNode {
  const step1Done = STEP1_DONE.includes(state);
  const finished = step1Done && state === 'phone-ready';
  const restricted = state === 'restriction' || state === 'restriction-24h';
  if (finished) {
    return (
      <Button emphasis="primary" onClick={onGoToApp}>
        {copy.goToApp}
      </Button>
    );
  }
  if (step1Done || restricted || state === 'limit') {
    return (
      <Button emphasis="tertiary" onClick={onGoToApp}>
        {copy.goToApp}
      </Button>
    );
  }
  return (
    <>
      <p className={styles['setup-modal-body-footer__help']}>{copy.skipCost}</p>
      <Button emphasis="tertiary" onClick={onSkip}>
        {copy.skipForNow}
      </Button>
    </>
  );
}

export default function SetupModalBodyFooter({
  open,
  container,
  onSkip,
  ...page
}: SetupModalBodyFooterProps) {
  return (
    <ModalOverlay
      open={open}
      container={container}
      lockScroll={false}
      className={styles['setup-modal-body-footer__overlay']}
      style={{ position: 'absolute' }}
    >
      <Modal
        open={open}
        title={copy.setupTitle}
        size="medium"
        onClose={onSkip}
        className={styles['setup-modal-body-footer']}
      >
        <SetupPage {...page} variant="modal" onSkip={onSkip} />
        <div className={styles['setup-modal-body-footer__footer']}>
          {bodyFooter(page.state, onSkip, page.onGoToApp)}
        </div>
      </Modal>
    </ModalOverlay>
  );
}
