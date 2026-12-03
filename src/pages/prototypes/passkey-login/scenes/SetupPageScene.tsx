import { useEffect, useState } from 'react';
import BrowserWindow from '../components/BrowserWindow/BrowserWindow';
import ChannelsApp from '../components/ChannelsApp/ChannelsApp';
import OsPasskeySheet from '../components/OsPasskeySheet/OsPasskeySheet';
import SetupPage, { type SetupState } from '../components/SetupPage/SetupPage';
import ToastHost from '../components/ToastHost/ToastHost';
import { copy } from '../passkeyCopy';
import {
  COMPUTER_PASSKEY,
  PHONE_PASSKEY,
  SETUP_URL,
  SITE,
} from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';

/**
 * `/passkeys/setup` as a page (hybrid, G7·A notes): what the admin's notify
 * email, the "Passkey added" email and Profile's "Set up another device"
 * open on a computer. The same steps as the post-log-in modal, in the page
 * frame. The person chose to come, so there is no "Skip for now": the exit is
 * "Back to Mattermost". The phone opening this address is `phone-browser`.
 *
 * Review-bar states: start, phone-code, phone-ready, and the page's own
 * error states (G5·A·4 polish 2): not-added, recent-sign-in, limit, and the
 * two that only the page can show (frame A-9 keeps the post-log-in modal
 * away): not-supported and restriction / restriction-24h. From start, Add
 * passkey plays through in the scene (Windows Hello stand-in, then step 1
 * Ready).
 */
export default function SetupPageScene({
  stateId,
  onState,
  goToScene,
}: SceneProps) {
  // In-scene step-1 play-through from start; reset by any review-bar change.
  const [local, setLocal] = useState<SetupState | null>(null);
  const [landed, setLanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setLocal(null);
    setLanded(false);
  }, [stateId]);

  const state: SetupState = local ?? (stateId as SetupState);
  const passkeys =
    state === 'phone-ready'
      ? [COMPUTER_PASSKEY, PHONE_PASSKEY]
      : state === 'computer-ready' || state === 'phone-code'
        ? [COMPUTER_PASSKEY]
        : [];

  return (
    <div className={styles.scene}>
      <BrowserWindow
        // Set A story: Edge on Windows (G5·B·2 polish 5).
        platform="windows"
        className={styles['scene__browser']}
        url={
          landed ? `${SITE.host}/operations/channels/town-square` : SETUP_URL
        }
        tabTitle={
          landed
            ? `Town Square - ${SITE.name}`
            : `${copy.setupTitle} - ${SITE.name}`
        }
      >
        {landed ? (
          <div className={styles['scene__landed']}>
            <ChannelsApp />
          </div>
        ) : (
          <SetupPage
            variant="page"
            state={state}
            mode="computer"
            client="web"
            phonePasskeyName={PHONE_PASSKEY.name}
            passkeys={passkeys}
            onAdd={() => setLocal('waiting')}
            onTryAgain={() => setLocal('waiting')}
            onSkipDevice={() => setLocal('skipped-device')}
            onGoToApp={() => setLanded(true)}
            onLogOut={() => onState('start')}
            onReauthInline={() => onState('start')}
            onManage={() => goToScene('profile-security', 'limit')}
            onSetUpPhone={() => onState('phone-code')}
            onCopyLink={() => setToast(copy.linkCopied)}
          />
        )}
        {state === 'waiting' && !landed ? (
          <OsPasskeySheet
            variant="windows-hello"
            onConfirm={() => setLocal('computer-ready')}
            onCancel={() => setLocal('not-added')}
          />
        ) : null}
        <ToastHost message={toast} onDismiss={() => setToast(null)} />
      </BrowserWindow>
    </div>
  );
}
