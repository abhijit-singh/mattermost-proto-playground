import { useId, useRef } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { Tag } from '@mattermost/compass-ui/components/tag';
import { adminCopy } from '../../passkeyCopy.admin';
import { TOKEN } from '../../passkeyLoginData.admin';
import styles from './ManageTokensModal.module.scss';

/**
 * G5·C·1 item 7: where a script's token can be revoked. The token name in
 * the state line and Recent changes opens the shipped System Console view
 * for the owner's tokens (`ManageTokensModal`, Users → Manage tokens), with
 * its shipped strings: description, ID, expiry, status and Delete
 * (`RevokeTokenButton`, no confirm, as shipped). Compass `Modal` in a
 * frame-contained `ModalOverlay`, as `AdminConfirmModal`. Read-only apart
 * from Delete, so the footer has no primary.
 *
 * G5·C·2 polish 2: opened from Passkeys, one plain line before Delete says
 * what deleting the token does to passkey login (nothing), and the Delete
 * button is described by it. The scene owns `deleted`, so the turn-off
 * confirm knows whether the token is still active.
 */
export interface ManageTokensModalProps {
  open: boolean;
  container: HTMLElement | null;
  /** The token was deleted (owned by the scene). */
  deleted: boolean;
  onDelete: () => void;
  onClose: () => void;
}

export default function ManageTokensModal({
  open,
  container,
  deleted,
  onDelete,
  onClose,
}: ManageTokensModalProps) {
  const noteId = useId();
  const noneRef = useRef<HTMLParagraphElement>(null);

  return (
    <ModalOverlay
      open={open}
      container={container}
      lockScroll={false}
      onClose={onClose}
      zIndex="calc(var(--z-modal) + 1)"
      // Kept inside the console frame, as AdminConfirmModal does.
      style={{ position: 'absolute' }}
    >
      <Modal
        open={open}
        title={adminCopy.tokensTitle}
        subtitle={`@${TOKEN.owner}`}
        size="small"
        onClose={onClose}
        closeLabel={adminCopy.close}
        headerDivider={false}
        footerDivider={false}
        footer={
          <Button emphasis="tertiary" onClick={onClose}>
            {adminCopy.close}
          </Button>
        }
      >
        <div className={styles['manage-tokens']}>
          <p className={styles['manage-tokens__intro']}>
            {adminCopy.tokensDescription}
          </p>
          {deleted ? (
            <p
              className={styles['manage-tokens__none']}
              role="status"
              ref={noneRef}
              tabIndex={-1}
            >
              {adminCopy.tokensNone}
            </p>
          ) : (
            <div
              className={styles['manage-tokens__token']}
              data-wt-focus="manage-tokens-token"
            >
              <dl className={styles['manage-tokens__fields']}>
                <div>
                  <dt>{adminCopy.tokenDescriptionLabel}</dt>
                  <dd>
                    {TOKEN.description}{' '}
                    <Tag type="success" label={adminCopy.tokenActive} />
                  </dd>
                </div>
                <div>
                  <dt>{adminCopy.tokenIdLabel}</dt>
                  <dd>{TOKEN.id}</dd>
                </div>
                <div>
                  <dt>{adminCopy.tokenExpiry}</dt>
                  <dd>{adminCopy.tokenExpiryNever}</dd>
                </div>
              </dl>
              <div className={styles['manage-tokens__actions']}>
                <p className={styles['manage-tokens__note']} id={noteId}>
                  {adminCopy.tokenDeleteNote}
                </p>
                <Button
                  emphasis="tertiary"
                  destructive
                  size="small"
                  aria-label={`${adminCopy.tokenDelete} ${TOKEN.description}`}
                  aria-describedby={noteId}
                  onClick={() => {
                    onDelete();
                    // The button is gone after the delete; keep focus in
                    // the dialog on the result (polish 4).
                    requestAnimationFrame(() => noneRef.current?.focus());
                  }}
                >
                  {adminCopy.tokenDelete}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </ModalOverlay>
  );
}
