import { Button } from '@mattermost/compass-ui/components/button';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { copy } from '../../passkeyCopy';
import type { Passkey } from '../../passkeyLoginData';
import styles from './DeletePasskeyModal.module.scss';

/**
 * SC-3: delete confirm with the passkey's name in the sentence, a warning on
 * the last passkey, and a line when it is this device's passkey (Q30).
 * Precedent: "Delete Token?" (en.json user.settings.tokens.*), but the verb +
 * noun primary replaces the shipped "Yes, Delete".
 */
export interface DeletePasskeyModalProps {
  open: boolean;
  passkey: Passkey | null;
  /** The name the row showed (browser + OS, or the provider variant). */
  label?: string;
  isLast: boolean;
  container: HTMLElement | null;
  onCancel: () => void;
  onConfirm: () => void;
  /** After the exit finishes: the host moves focus (the trigger is gone). */
  onExited?: () => void;
}

export default function DeletePasskeyModal({
  open,
  passkey,
  label,
  isLast,
  container,
  onCancel,
  onConfirm,
  onExited,
}: DeletePasskeyModalProps) {
  return (
    <ModalOverlay
      open={open}
      container={container}
      lockScroll={false}
      onClose={onCancel}
      onExited={onExited}
      zIndex="calc(var(--z-modal) + 1)"
      style={{ position: 'absolute' }}
    >
      <Modal
        open={open}
        title={copy.deleteTitle}
        size="small"
        onClose={onCancel}
        headerDivider={false}
        footerDivider={false}
        footer={
          <>
            <Button emphasis="tertiary" onClick={onCancel}>
              {copy.cancel}
            </Button>
            <Button emphasis="primary" destructive onClick={onConfirm}>
              {copy.deleteAction}
            </Button>
          </>
        }
      >
        {passkey ? (
          <div className={styles['delete-passkey']}>
            <p className={styles['delete-passkey__text']}>
              {copy.deleteBody(label ?? passkey.name)}
            </p>
            {passkey.thisDevice ? (
              <p className={styles['delete-passkey__text']}>
                {copy.deleteThisDevice}
              </p>
            ) : null}
            {isLast ? (
              <SectionNotice type="warning" title={copy.deleteLast} />
            ) : null}
          </div>
        ) : null}
      </Modal>
    </ModalOverlay>
  );
}
