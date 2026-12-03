import type { ReactNode } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { adminCopy } from '../../passkeyCopy.admin';
import styles from './AdminConfirmModal.module.scss';

/**
 * Set C confirms, in the shipped "Save and Disable Guest Access?" grammar
 * (`admin.guest_access.disableConfirm*`): a question title, what happens,
 * then a verb + noun primary and Cancel. Compass `Modal` in a `ModalOverlay`
 * kept inside the scene's frame (as set A's delete confirm). Production
 * keeps the webapp's `ConfirmModal` / `GenericModal`.
 */
export interface AdminConfirmModalProps {
  open: boolean;
  title: string;
  confirmLabel: string;
  destructive?: boolean;
  container: HTMLElement | null;
  onCancel: () => void;
  onConfirm: () => void;
  /**
   * After the close transition, once `Modal` has restored focus. The host
   * moves focus here when the trigger is gone or disabled after the action
   * (G5·C·2 polish 4).
   */
  onExited?: () => void;
  children: ReactNode;
}

export default function AdminConfirmModal({
  open,
  title,
  confirmLabel,
  destructive = false,
  container,
  onCancel,
  onConfirm,
  onExited,
  children,
}: AdminConfirmModalProps) {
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
      {/* `onExited` sits on the overlay: it unmounts the `Modal` with it, so
          the `Modal`'s own `onExited` never fires. */}
      <Modal
        open={open}
        data-wt-focus="admin-confirm"
        title={title}
        size="small"
        onClose={onCancel}
        headerDivider={false}
        footerDivider={false}
        footer={
          <>
            <Button emphasis="tertiary" onClick={onCancel}>
              {adminCopy.cancel}
            </Button>
            <Button
              emphasis="primary"
              destructive={destructive}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </>
        }
      >
        <div className={styles['admin-confirm']}>{children}</div>
      </Modal>
    </ModalOverlay>
  );
}
