import { useEffect, useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import {
  MobileChannelsSidebar,
  MobileHome,
  MobileTeamSidebar,
} from '@mattermost/compass-proto';
import DeviceFrame from '@/components/layout/DeviceFrame';
import MobileBrowser from '../components/MobileBrowser/MobileBrowser';
import OsPasskeySheet from '../components/OsPasskeySheet/OsPasskeySheet';
import SetupPage, { type SetupState } from '../components/SetupPage/SetupPage';
import SystemBrowserPage from '../components/SystemBrowserPage/SystemBrowserPage';
import ToastHost from '../components/ToastHost/ToastHost';
import { copy } from '../passkeyCopy';
import {
  COMPUTER_PASSKEY,
  PHONE_NAME,
  PHONE_PASSKEY,
  SITE,
  type Passkey,
} from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';
import pageStyles from './PhoneBrowserScene.module.scss';

const TO_SETUP: Record<string, SetupState> = {
  'phone-mode': 'start',
  waiting: 'waiting',
  success: 'computer-ready',
  'not-added': 'not-added',
  'recent-sign-in': 'recent-sign-in',
};

/**
 * Step 2, phone side: the phone's camera opens /passkeys/setup in Safari or
 * Chrome. The code carries no ticket (Q27), so the phone logs in on its own,
 * then phone mode shows one step.
 *
 * The person chose to open this page from the code, so, like `setup-page`,
 * there is no "Skip for now" and no skip-cost line: the exit is "Go to Team
 * Chat" (no `onSkip`; verify-2 leftover 1). The phone page with Skip is in
 * `stash/PhoneModeSkip/`.
 */
export default function PhoneBrowserScene({
  stateId,
  onState,
  platform,
}: SceneProps) {
  const [toast, setToast] = useState<string | null>(null);
  // "Back to Mattermost" after phone mode: the phone browser lands in the app.
  const [landed, setLanded] = useState(false);
  useEffect(() => setLanded(false), [stateId]);
  const name = PHONE_NAME[platform];
  // On success the list shows what the server knows by then: the laptop's
  // passkey from step 1 and the one this phone just added.
  const phonePasskey: Passkey = {
    ...PHONE_PASSKEY,
    name,
    aaguidName:
      platform === 'ios'
        ? PHONE_PASSKEY.aaguidName
        : 'Google account on Android',
  };
  const passkeys =
    stateId === 'success' ? [COMPUTER_PASSKEY, phonePasskey] : [];

  const body = landed ? (
    // Stand-in for Mattermost in the phone's browser: compass-proto has no
    // mobile-web shell, so the closest layout is MobileHome without a tab bar.
    <MobileHome
      teamSidebar={
        <MobileTeamSidebar
          activeTeamId="operations"
          teams={[{ id: 'operations', name: 'Operations', initials: 'Op' }]}
        />
      }
      channelsSidebar={
        <MobileChannelsSidebar teamName="Operations" subtitle={SITE.name} />
      }
    />
  ) : stateId === 'login' ? (
    // Minimal stand-in for set B's login page on an SSO-only server.
    <SystemBrowserPage help={null}>
      <div className={pageStyles['phone-login']} data-wt-focus="phone-login">
        <h1 className={pageStyles['phone-login__title']}>
          {copy.phoneLoginTitle}
        </h1>
        <p className={pageStyles['phone-login__text']}>{copy.phoneLoginHint}</p>
        <Button
          emphasis="primary"
          className={pageStyles['phone-login__button']}
          onClick={() => onState('phone-mode')}
        >
          {SITE.provider}
        </Button>
      </div>
    </SystemBrowserPage>
  ) : (
    <SetupPage
      state={TO_SETUP[stateId] ?? 'start'}
      mode="phone"
      passkeys={passkeys}
      onAdd={() => onState('waiting')}
      onTryAgain={() => onState('waiting')}
      onSkipDevice={() => onState('phone-mode')}
      onGoToApp={() => setLanded(true)}
      onLogOut={() => onState('login')}
      onReauthInline={() => onState('phone-mode')}
      onManage={() => onState('phone-mode')}
      onCopyLink={() => setToast(copy.linkCopied)}
    />
  );

  return (
    <div className={[styles.scene, styles['scene--center']].join(' ')}>
      <div className={styles['scene__device']}>
        <DeviceFrame insetContent>
          <div className={styles['scene__phone-screen']}>
            <MobileBrowser kind={platform === 'ios' ? 'safari' : 'chrome'}>
              {body}
            </MobileBrowser>
            {stateId === 'waiting' ? (
              <OsPasskeySheet
                variant={platform === 'ios' ? 'ios-face-id' : 'android'}
                onConfirm={() => onState('success')}
                onCancel={() => onState('not-added')}
              />
            ) : null}
            <ToastHost message={toast} onDismiss={() => setToast(null)} />
          </div>
        </DeviceFrame>
      </div>
    </div>
  );
}
