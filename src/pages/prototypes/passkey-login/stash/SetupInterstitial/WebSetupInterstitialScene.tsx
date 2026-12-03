import { useEffect, useState } from 'react';
import BrowserWindow from '../../components/BrowserWindow/BrowserWindow';
import ChannelsApp from '../../components/ChannelsApp/ChannelsApp';
import OsPasskeySheet from '../../components/OsPasskeySheet/OsPasskeySheet';
import SetupPage, {
  type SetupState,
} from '../../components/SetupPage/SetupPage';
import ToastHost from '../../components/ToastHost/ToastHost';
import { copy } from '../../passkeyCopy';
import {
  COMPUTER_PASSKEY,
  OTHER_COMPUTER_PASSKEY,
  PHONE_PASSKEY,
  SETUP_URL,
  SITE,
} from '../../passkeyLoginData';
import type { SceneProps } from '../../scenes/types';
import styles from '../../scenes/Scene.module.scss';

/**
 * STASHED 2026-11-30. Not imported anywhere. See `../README.md`.
 *
 * The full-page post-log-in interstitial, as the `web-setup` scene (every state) rendered it
 * through build round 3 and verify-1: `SetupPage` (page variant) filled
 * the window before the app, and "Skip for now" or "Go to Team Chat"
 * swapped it for the app. Retired by the G7·A hybrid decision: on web and
 * desktop the same steps now open in a modal over the app
 * (`components/SetupModal`), and the page stays only for links
 * (`setup-page` scene). Kept verbatim apart from import paths.
 */
/**
 * Web: /passkeys/setup as a full-page interstitial after log in, on a Windows
 * laptop in Edge (Windows Hello stand-in). "Skip for now" and "Go to Team
 * Chat" land in the app.
 */
export default function WebSetupInterstitialScene({
  stateId,
  onState,
  goToScene,
}: SceneProps) {
  const state = stateId as SetupState;
  const [landed, setLanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => setLanded(false), [stateId]);

  const passkeys =
    state === 'phone-ready'
      ? [COMPUTER_PASSKEY, PHONE_PASSKEY]
      : state === 'other-passkey'
        ? [COMPUTER_PASSKEY, OTHER_COMPUTER_PASSKEY]
        : ['computer-ready', 'phone-code', 'already-registered'].includes(state)
          ? [COMPUTER_PASSKEY]
          : [];

  return (
    <div className={styles.scene}>
      <BrowserWindow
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
            state={state}
            mode="computer"
            client="web"
            phonePasskeyName={PHONE_PASSKEY.name}
            otherPasskeyName={OTHER_COMPUTER_PASSKEY.name}
            passkeys={passkeys}
            onAdd={() => onState('waiting')}
            onTryAgain={() => onState('waiting')}
            onSkipDevice={() => onState('skipped-device')}
            onSkip={() => setLanded(true)}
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
            onConfirm={() => onState('computer-ready')}
            onCancel={() => onState('not-added')}
          />
        ) : null}
        <ToastHost message={toast} onDismiss={() => setToast(null)} />
      </BrowserWindow>
    </div>
  );
}
