import { useEffect, useId, useRef, useState } from 'react';
import { AdminConsoleFooter } from '@mattermost/compass-ui/components/admin-console-footer';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Button } from '@mattermost/compass-ui/components/button';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import AdminConfirmModal from '../components/AdminConsole/AdminConfirmModal';
import AdminUserCard from '../components/AdminConsole/AdminUserCard';
import ConsoleFrame from '../components/AdminConsole/ConsoleFrame';
import PasskeyList from '../components/PasskeyList/PasskeyList';
import ToastHost from '../components/ToastHost/ToastHost';
import { adminCopy } from '../passkeyCopy.admin';
import type { Passkey } from '../passkeyLoginData';
import {
  ADMIN_USER_PASSKEYS,
  ADMIN_VIEW_USER,
  RENAMED_LAPTOP,
} from '../passkeyLoginData.admin';
import type { SceneProps } from './types';
import styles from './AdminUserScene.module.scss';

/**
 * S12 (SC-C1, SC-C2): User Configuration on mock 04, unchanged, with a
 * Compass `AdminPanel` "Passkeys" below the card, in the place and grammar
 * of the shipped "Team Membership" panel. The list is set A's `PasskeyList`
 * with usage dates and Delete, without rename (renaming is the user's, G2
 * rule 8 amended); a renamed passkey shows the user's name and "Renamed
 * from {default}". Delete confirms, and the confirm says sessions the
 * passkey started stay open (HC4). Round 2 (G5·C·1 item 7): after the
 * delete, a notice in the panel offers the shipped per-user "Revoke
 * sessions" as a real action, with the shipped confirm
 * (`revoke_user_sessions_modal.*`: it ends all of the user's sessions).
 * G5·C·2 polish 4: the trigger is gone after a delete or a revoke, so once
 * the confirm closes, focus moves to the open-sessions notice (after a
 * delete) or the Passkeys heading (after a revoke).
 * Verify-1 item 3: with no passkeys, the empty line links to the Passkeys
 * page, where setup links are sent, instead of naming a button there.
 */
export default function AdminUserScene({
  stateId,
  onState,
  goToScene,
}: SceneProps) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [target, setTarget] = useState<Passkey>(RENAMED_LAPTOP);
  const [toast, setToast] = useState<string | null>(null);
  const headingId = useId();
  const noticeRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLSpanElement>(null);
  const focusAfterClose = useRef<'notice' | 'heading' | null>(null);

  const focusResult = () => {
    const target = focusAfterClose.current;
    focusAfterClose.current = null;
    if (!target) return;
    requestAnimationFrame(() =>
      (target === 'notice' ? noticeRef : headingRef).current?.focus(),
    );
  };

  useEffect(() => {
    setToast(
      stateId === 'deleted'
        ? adminCopy.deletedToast
        : stateId === 'revoked'
          ? adminCopy.revokedToast
          : null,
    );
  }, [stateId]);

  const afterDelete =
    stateId === 'deleted' ||
    stateId === 'revoke-confirm' ||
    stateId === 'revoked';
  // Sessions are still open after a delete until they are revoked.
  const sessionsOpen = stateId === 'deleted' || stateId === 'revoke-confirm';

  const passkeys =
    stateId === 'none'
      ? []
      : afterDelete
        ? ADMIN_USER_PASSKEYS.filter((p) => p.id !== target.id)
        : ADMIN_USER_PASSKEYS;

  return (
    <div className={styles['admin-user']}>
      <ConsoleFrame
        page="users"
        path={`/admin_console/user_management/user/${ADMIN_VIEW_USER.userId}`}
        title={adminCopy.userPageTitle}
        showBack
        onBack={() => goToScene('console-passkeys', 'coverage-list')}
        onBackToSite={() => goToScene('admin-bar', 'admin-off')}
        frameRef={setFrame}
        overlay={<ToastHost message={toast} onDismiss={() => setToast(null)} />}
        footer={<AdminConsoleFooter saveLabel={adminCopy.save} saveDisabled />}
      >
        <AdminUserCard />
        <AdminPanel
          title={
            <span id={headingId} ref={headingRef} tabIndex={-1}>
              {adminCopy.passkeysTitle}
            </span>
          }
          subtitle={adminCopy.passkeysSubtitle}
          data-wt-focus="admin-user-passkeys"
        >
          {sessionsOpen ? (
            <div
              ref={noticeRef}
              tabIndex={-1}
              className={styles['admin-user__notice']}
              data-wt-focus="admin-user-sessions-notice"
            >
              <SectionNotice
                type="warning"
                title={adminCopy.openSessionsTitle}
                description={adminCopy.openSessionsBody}
                secondaryButtonLabel={adminCopy.revokeSessions}
                onSecondaryAction={() => onState('revoke-confirm')}
              />
            </div>
          ) : null}
          {passkeys.length ? (
            <PasskeyList
              passkeys={passkeys}
              showUsage
              renamedLabel={adminCopy.renamedFrom}
              aria-labelledby={headingId}
              onDelete={(p) => {
                setTarget(p);
                onState('delete-confirm');
              }}
            />
          ) : (
            <div className={styles['admin-user__empty']}>
              <p>{adminCopy.noPasskeys(ADMIN_VIEW_USER.firstName)}</p>
              <Button
                emphasis="link"
                size="small"
                onClick={() => goToScene('console-passkeys', 'coverage-list')}
              >
                {adminCopy.goToPasskeys}
              </Button>
            </div>
          )}
        </AdminPanel>
        <AdminConfirmModal
          open={stateId === 'delete-confirm'}
          title={adminCopy.deleteTitle(target.name)}
          confirmLabel={adminCopy.deleteAction}
          destructive
          container={frame}
          onCancel={() => onState('has-passkeys')}
          onConfirm={() => {
            focusAfterClose.current = 'notice';
            onState('deleted');
          }}
          onExited={focusResult}
        >
          <p>{adminCopy.deleteBody(ADMIN_VIEW_USER.username)}</p>
          <p>{adminCopy.deleteSessions}</p>
        </AdminConfirmModal>
        <AdminConfirmModal
          open={stateId === 'revoke-confirm'}
          title={adminCopy.revokeTitle(ADMIN_VIEW_USER.username)}
          confirmLabel={adminCopy.revokeAction}
          destructive
          container={frame}
          onCancel={() => onState('deleted')}
          onConfirm={() => {
            focusAfterClose.current = 'heading';
            onState('revoked');
          }}
          onExited={focusResult}
        >
          <p>{adminCopy.revokeBody(ADMIN_VIEW_USER.username)}</p>
        </AdminConfirmModal>
      </ConsoleFrame>
    </div>
  );
}
