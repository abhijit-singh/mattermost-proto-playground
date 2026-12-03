import { useEffect, useState } from 'react';
import type { ToastType } from '@mattermost/compass-ui/components/toast';
import BrowserWindow from '../components/BrowserWindow/BrowserWindow';
import ChannelsApp from '../components/ChannelsApp/ChannelsApp';
import DesktopAppWindow from '../components/DesktopAppWindow/DesktopAppWindow';
import OsPasskeySheet from '../components/OsPasskeySheet/OsPasskeySheet';
import EnrollmentPage, {
  type EnrollmentState,
} from '../components/SystemBrowserPage/EnrollmentPage';
import type { SetupState } from '../components/SetupPage/SetupPage';
import { STEP1_DONE } from '../components/SetupPage/setupFooter';
import SetupModal from '../components/SetupModal/SetupModal';
import ToastHost from '../components/ToastHost/ToastHost';
import { copy } from '../passkeyCopy';
import {
  COMPUTER_PASSKEY,
  MAC_PASSKEY_NAME,
  PHONE_PASSKEY,
  SETUP_URL,
} from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';

const APP_STATE: Record<string, SetupState> = {
  'app-start': 'start',
  handoff: 'handoff',
  'browser-waiting': 'handoff',
  'browser-success': 'handoff',
  'back-in-app': 'computer-ready',
  'phone-code': 'phone-code',
  // Both devices Ready in the modal: the phone added its passkey through the
  // setup link (verify-2 leftover 4; ReviewBar simulate from phone-code).
  'phone-ready': 'phone-ready',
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
 * Desktop app (macOS), hybrid (G7·A notes): after log in the app window shows
 * the app with "Set up passkeys" as a modal over it. Every state id keeps its
 * meaning; the app-side states render in the modal. Step 1 gets a
 * ticket and opens the enrollment page (ticket mode, SC-1) in the default
 * browser; "Return to the app" comes back and step 1 shows Ready (A-11).
 * After a failure or a cancel, the app shows "Passkey not added" with Try
 * again, and step 2 (the phone code) stays open. An expired ticket restarts
 * from the browser in one step: Try again gets a new ticket and starts the
 * add again (WCAG 2.2.1). During the hand-off the floating system browser
 * opens beside the app window while the modal says "Finish in your browser".
 * The exit sits in the modal footer: Skip for now (any skip shows an `info`
 * toast pointing to Profile → Security, worded for what is missing) or Done
 * (G5·A·4 polish 1, 3 and 5; verify-2 leftover 2). `phone-ready` shows both
 * devices Ready, Done as the primary and where passkeys live (verify-2
 * leftover 4).
 * The earlier full-page version is in `stash/SetupInterstitial/`.
 */
export default function DesktopAppScene({
  stateId,
  onState,
  goToScene,
}: SceneProps) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(true);
  const [toast, setToast] = useState<{
    text: string;
    type: ToastType;
  } | null>(null);
  useEffect(() => setOpen(true), [stateId]);
  const close = () => setOpen(false);

  const appState = APP_STATE[stateId] ?? 'start';

  // Skip for now, Escape, × or a backdrop click: say where to finish later,
  // naming what is missing. Nothing is missing once both steps are Ready.
  const skip = () => {
    setOpen(false);
    if (appState === 'phone-ready') return;
    setToast({
      text: STEP1_DONE.includes(appState)
        ? copy.phoneLaterToast
        : copy.addLaterToast,
      type: 'info',
    });
  };
  const browserState = BROWSER_STATE[stateId];
  const macPasskey = { ...COMPUTER_PASSKEY, name: MAC_PASSKEY_NAME };

  return (
    <div className={styles.scene}>
      <div className={styles['scene__desktop']} data-wt-shell>
        <DesktopAppWindow className={styles['scene__app-window']}>
          <div className={styles['scene__in-app']} ref={setFrame}>
            <ChannelsApp />
            <SetupModal
              open={open}
              container={frame}
              state={appState}
              mode="computer"
              client="desktop"
              phonePasskeyName={PHONE_PASSKEY.name}
              passkeys={
                appState === 'phone-ready'
                  ? [macPasskey, PHONE_PASSKEY]
                  : appState === 'computer-ready' || appState === 'phone-code'
                    ? [macPasskey]
                    : []
              }
              onAdd={() => onState('handoff')}
              onTryAgain={() => onState('handoff')}
              onSkipDevice={() => onState('skipped-device')}
              onSkip={skip}
              onGoToApp={close}
              onLogOut={() => onState('app-start')}
              onReauthInline={() => onState('app-start')}
              onManage={() => goToScene('profile-security', 'limit')}
              onSetUpPhone={() => onState('phone-code')}
              onOpenBrowserAgain={() => onState('handoff')}
              onCopyLink={() =>
                setToast({ text: copy.linkCopied, type: 'success' })
              }
            />
            <ToastHost
              message={toast?.text ?? null}
              type={toast?.type}
              onDismiss={() => setToast(null)}
            />
          </div>
        </DesktopAppWindow>

        {browserState ? (
          <BrowserWindow
            // Set A story: the macOS desktop app (G5·B·2 polish 5).
            platform="macos"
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
