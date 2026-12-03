import { useEffect, useState } from 'react';
import BrowserWindow from '../../components/BrowserWindow/BrowserWindow';
import ChannelsApp from '../../components/ChannelsApp/ChannelsApp';
import DesktopAppWindow from '../../components/DesktopAppWindow/DesktopAppWindow';
import OsPasskeySheet from '../../components/OsPasskeySheet/OsPasskeySheet';
import EnrollmentPage, {
  type EnrollmentState,
} from '../../components/SystemBrowserPage/EnrollmentPage';
import SetupPage, {
  type SetupState,
} from '../../components/SetupPage/SetupPage';
import ToastHost from '../../components/ToastHost/ToastHost';
import { copy } from '../../passkeyCopy';
import {
  COMPUTER_PASSKEY,
  MAC_PASSKEY_NAME,
  SETUP_URL,
} from '../../passkeyLoginData';
import type { SceneProps } from '../../scenes/types';
import styles from '../../scenes/Scene.module.scss';

const APP_STATE: Record<string, SetupState> = {
  'app-start': 'start',
  handoff: 'handoff',
  'browser-waiting': 'handoff',
  'browser-success': 'handoff',
  'back-in-app': 'computer-ready',
  'phone-code': 'phone-code',
  'ticket-expired': 'handoff',
  'browser-not-added': 'handoff',
  'browser-error': 'handoff',
  'browser-already': 'handoff',
  // Back in the app after a failed or cancelled add: Try again, with step 2
  // already open (round 3 polish 1). Use my phone instead is offered before a
  // first attempt (app-start).
  'app-not-added': 'not-added',
  'skipped-device': 'skipped-device',
};

const BROWSER_STATE: Partial<Record<string, EnrollmentState>> = {
  handoff: 'ready',
  'browser-waiting': 'waiting',
  'browser-success': 'success',
  'ticket-expired': 'expired',
  'browser-not-added': 'not-added',
  'browser-error': 'error',
  'browser-already': 'already',
};

/**
 * STASHED 2026-11-30. Not imported anywhere. See `../README.md`.
 *
 * The full-page post-log-in interstitial, as the `desktop-app` scene (every app state) rendered it
 * through build round 3 and verify-1: `SetupPage` (page variant) filled
 * the window before the app, and "Skip for now" or "Go to Team Chat"
 * swapped it for the app. Retired by the G7·A hybrid decision: on web and
 * desktop the same steps now open in a modal over the app
 * (`components/SetupModal`), and the page stays only for links
 * (`setup-page` scene). Kept verbatim apart from import paths.
 */
/**
 * Desktop app (macOS): /passkeys/setup inside the app window. Step 1 gets a
 * ticket and opens the enrollment page (ticket mode, SC-1) in the default
 * browser; "Return to the app" comes back and step 1 shows Ready (A-11).
 * After a failure or a cancel, the app shows "Passkey not added" with Try
 * again, and step 2 (the phone code) stays open. An expired ticket restarts
 * from the browser in one step: Try again gets a new ticket and starts the
 * add again (WCAG 2.2.1).
 */
export default function DesktopSetupInterstitialScene({
  stateId,
  onState,
  goToScene,
}: SceneProps) {
  const [landed, setLanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => setLanded(false), [stateId]);

  const appState = APP_STATE[stateId] ?? 'start';
  const browserState = BROWSER_STATE[stateId];
  const macPasskey = { ...COMPUTER_PASSKEY, name: MAC_PASSKEY_NAME };

  return (
    <div className={styles.scene}>
      <div className={styles['scene__desktop']} data-wt-shell>
        <DesktopAppWindow className={styles['scene__app-window']}>
          {landed ? (
            <ChannelsApp />
          ) : (
            <SetupPage
              state={appState}
              mode="computer"
              client="desktop"
              passkeys={
                appState === 'computer-ready' || appState === 'phone-code'
                  ? [macPasskey]
                  : []
              }
              onAdd={() => onState('handoff')}
              onTryAgain={() => onState('handoff')}
              onSkipDevice={() => onState('skipped-device')}
              onSkip={() => setLanded(true)}
              onGoToApp={() => setLanded(true)}
              onLogOut={() => onState('app-start')}
              onReauthInline={() => onState('app-start')}
              onManage={() => goToScene('profile-security', 'limit')}
              onSetUpPhone={() => onState('phone-code')}
              onOpenBrowserAgain={() => onState('handoff')}
              onCopyLink={() => setToast(copy.linkCopied)}
            />
          )}
          <ToastHost message={toast} onDismiss={() => setToast(null)} />
        </DesktopAppWindow>

        {browserState ? (
          <BrowserWindow
            className={styles['scene__browser-floating']}
            url={`${SETUP_URL}?ticket=••••••`}
            tabTitle={copy.promptHeading('computer')}
            label="Default web browser"
            walkthroughFocus="desktop-browser"
          >
            <EnrollmentPage
              state={browserState}
              client="desktop"
              device="computer"
              defaultName={MAC_PASSKEY_NAME}
              onAdd={() => onState('browser-waiting')}
              onTryAgain={() => onState('browser-waiting')}
              onReturn={() =>
                onState(
                  browserState === 'success' || browserState === 'already'
                    ? 'back-in-app'
                    : browserState === 'expired'
                      ? 'app-start'
                      : 'app-not-added',
                )
              }
              onCancel={() => onState('app-not-added')}
            />
            {browserState === 'waiting' ? (
              <OsPasskeySheet
                variant="macos-touch-id"
                onConfirm={() => onState('browser-success')}
                onCancel={() => onState('browser-not-added')}
              />
            ) : null}
          </BrowserWindow>
        ) : null}
      </div>
    </div>
  );
}
