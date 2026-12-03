import { useEffect, useState } from 'react';
import type { ToastType } from '@mattermost/compass-ui/components/toast';
import BrowserWindow from '../components/BrowserWindow/BrowserWindow';
import ChannelsApp from '../components/ChannelsApp/ChannelsApp';
import OsPasskeySheet from '../components/OsPasskeySheet/OsPasskeySheet';
import type { SetupState } from '../components/SetupPage/SetupPage';
import { STEP1_DONE } from '../components/SetupPage/setupFooter';
import SetupModal from '../components/SetupModal/SetupModal';
import ToastHost from '../components/ToastHost/ToastHost';
import { copy } from '../passkeyCopy';
import {
  COMPUTER_PASSKEY,
  OTHER_COMPUTER_PASSKEY,
  PHONE_PASSKEY,
  SITE,
} from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';

/**
 * Prompt suppressed (frame A-9): never in a passkey session, never on a
 * device that can't create passkeys. These ids stay so old links work; they
 * render the app with no modal, and the page versions are on `setup-page`.
 */
const NO_PROMPT: SetupState[] = [
  'not-supported',
  'restriction',
  'restriction-24h',
];

/**
 * Web, hybrid (G7·A notes): right after log in the person is in the app, and
 * "Set up passkeys" opens as a modal over it, on a Windows laptop in Edge
 * (Windows Hello stand-in). "Skip for now", Escape, the close button and a
 * backdrop click skip, and an `info` toast says where to add one later;
 * "Done" closes it (G5·A·4 polish 3 and 5). The toast names what is missing:
 * a passkey when nothing is done, the phone when step 1 is Ready (verify-2
 * leftover 2). Closing after both steps are Ready shows no toast: the
 * finished state already says "You can see and manage your passkeys in
 * Profile → Security." The earlier full-page interstitial is in
 * `stash/SetupInterstitial/`.
 */
export default function WebSetupScene({
  stateId,
  onState,
  goToScene,
}: SceneProps) {
  const state = stateId as SetupState;
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(true);
  const [toast, setToast] = useState<{
    text: string;
    type: ToastType;
  } | null>(null);

  useEffect(() => setOpen(true), [stateId]);

  const passkeys =
    state === 'phone-ready'
      ? [COMPUTER_PASSKEY, PHONE_PASSKEY]
      : state === 'other-passkey'
        ? [COMPUTER_PASSKEY, OTHER_COMPUTER_PASSKEY]
        : ['computer-ready', 'phone-code', 'already-registered'].includes(state)
          ? [COMPUTER_PASSKEY]
          : [];

  const close = () => setOpen(false);
  const skip = () => {
    setOpen(false);
    if (state === 'phone-ready') return;
    setToast({
      text: STEP1_DONE.includes(state)
        ? copy.phoneLaterToast
        : copy.addLaterToast,
      type: 'info',
    });
  };
  const shown = open && !NO_PROMPT.includes(state);

  return (
    <div className={styles.scene}>
      <BrowserWindow
        // Set A story: Edge on Windows (G5·B·2 polish 5).
        platform="windows"
        className={styles['scene__browser']}
        url={`${SITE.host}/operations/channels/town-square`}
        tabTitle={`Town Square - ${SITE.name}`}
      >
        <div className={styles['scene__in-app']} ref={setFrame}>
          <ChannelsApp />
          <SetupModal
            open={shown}
            container={frame}
            state={state}
            mode="computer"
            client="web"
            phonePasskeyName={PHONE_PASSKEY.name}
            otherPasskeyName={OTHER_COMPUTER_PASSKEY.name}
            passkeys={passkeys}
            onAdd={() => onState('waiting')}
            onTryAgain={() => onState('waiting')}
            onSkipDevice={() => onState('skipped-device')}
            onSkip={skip}
            onGoToApp={close}
            onLogOut={() => onState('start')}
            onReauthInline={() => onState('start')}
            onManage={() => goToScene('profile-security', 'limit')}
            onOpenProfile={() => goToScene('profile-security', 'list')}
            onSetUpPhone={() => onState('phone-code')}
            onCopyLink={() =>
              setToast({ text: copy.linkCopied, type: 'success' })
            }
          />
          {state === 'waiting' && shown ? (
            <OsPasskeySheet
              variant="windows-hello"
              onConfirm={() => onState('computer-ready')}
              onCancel={() => onState('not-added')}
            />
          ) : null}
          <ToastHost
            message={toast?.text ?? null}
            type={toast?.type}
            onDismiss={() => setToast(null)}
          />
        </div>
      </BrowserWindow>
    </div>
  );
}
