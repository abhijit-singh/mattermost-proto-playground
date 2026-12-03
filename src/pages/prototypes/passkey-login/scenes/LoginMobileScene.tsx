import { useEffect, useState } from 'react';
import {
  MobileChannelsSidebar,
  MobileHome,
  MobileTabBar,
  MobileTeamSidebar,
} from '@mattermost/compass-proto';
import DeviceFrame from '@/components/layout/DeviceFrame';
import MobileBrowser from '../components/MobileBrowser/MobileBrowser';
import MobileConnectScreen from '../components/MobileConnectScreen/MobileConnectScreen';
import MobileLoginScreen, {
  type MobileLoginScreenProps,
} from '../components/MobileLoginScreen/MobileLoginScreen';
import OsPasskeySheet from '../components/OsPasskeySheet/OsPasskeySheet';
import ProviderErrorStandIn from '../components/ProviderErrorStandIn/ProviderErrorStandIn';
import SignInPage, {
  type SignInState,
} from '../components/SystemBrowserPage/SignInPage';
import ToastHost from '../components/ToastHost/ToastHost';
import { signinCopy as c } from '../passkeyCopy.signin';
import { SITE, USER } from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';

/** SB-1 in the sign-in browser (iOS ASWebAuthenticationSession, Android Custom Tab). */
const BROWSER_STATE: Partial<Record<string, SignInState>> = {
  'browser-ready': 'ready',
  'browser-waiting': 'waiting',
  'browser-success': 'success',
  'browser-not-logged-in': 'not-logged-in',
  'browser-refused': 'refused',
  'browser-timed-out': 'timed-out',
};

/** Results the app's own login screen shows. */
const APP_RESULT: Partial<
  Record<string, NonNullable<MobileLoginScreenProps['result']>>
> = {
  'return-missed': 'return-missed',
  'site-mismatch': 'site-mismatch',
};

/** Round 2 (item 2): the email + Microsoft base is a variant; SSO-only is the default. */
const EMAIL_STATES = new Set(['login-email', 'hidden-mam']);

/**
 * Mobile app, option A: the shipped login screen with a "Passkey" button
 * stacked under Microsoft. The default (round 2, item 2) is the SSO-only
 * server, drawn from the base (the app's email + Microsoft screen) minus the
 * form; single-SSO servers show it while passkey login is on (SB-4); the
 * email + Microsoft base is the `login-email` variant → the
 * sign-in browser opens SB-1 → one tap (iOS needs it) → Face ID or
 * screen-lock stand-in → "Return to the app" → the app with a snackbar
 * (Compass `Toast` stands in for the native snackbar). The login screen is
 * a stand-in: the mobile repo is unseen.
 *
 * verify-1 item 3: back, "Change" and the site-mismatch notice's "Change
 * server" open `connect` (the app's server screen, stand-in); Connect
 * returns to the login screen.
 */
export default function LoginMobileScene({
  stateId,
  onState,
  platform,
}: SceneProps) {
  const [snackbar, setSnackbar] = useState(true);
  useEffect(() => setSnackbar(true), [stateId]);

  const browserState = BROWSER_STATE[stateId];
  const fullBleed = stateId !== 'app-success';
  const sheetKind = platform === 'ios' ? 'auth-session' : 'custom-tab';

  const screen =
    stateId === 'app-success' ? (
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
        tabBar={
          <MobileTabBar
            activeTab="home"
            profileSrc={USER.avatar}
            profileAlt={USER.displayName}
          />
        }
      />
    ) : stateId === 'connect' ? (
      <div className={styles['scene__landed']} data-wt-focus="mobile-connect">
        <MobileConnectScreen onConnect={() => onState('login')} />
      </div>
    ) : (
      <div className={styles['scene__landed']} data-wt-focus="mobile-login">
        <MobileLoginScreen
          variant={EMAIL_STATES.has(stateId) ? 'email' : 'sso-only'}
          passkey={stateId !== 'hidden-mam'}
          result={APP_RESULT[stateId] ?? null}
          onPasskey={() => onState('browser-ready')}
          onTryAgain={() => onState('browser-ready')}
          onProvider={() => onState('entra-error')}
          onChangeServer={() => onState('connect')}
        />
      </div>
    );

  return (
    <div className={[styles.scene, styles['scene--center']].join(' ')}>
      <div className={styles['scene__device']}>
        {/* The login screen runs under the status bar (light content), as
            the app draws it; the app home keeps the inset frame. */}
        <DeviceFrame
          insetContent={!fullBleed}
          statusBarStyle={fullBleed ? 'light' : 'dark'}
        >
          <div
            className={[
              styles['scene__phone-screen'],
              fullBleed && styles['scene__phone-screen--full-bleed'],
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {screen}
            {stateId === 'entra-error' ? (
              <div className={styles['scene__sheet-layer']}>
                <MobileBrowser
                  kind={sheetKind}
                  onClose={() => onState('login')}
                >
                  <ProviderErrorStandIn />
                </MobileBrowser>
              </div>
            ) : null}
            {browserState ? (
              <div className={styles['scene__sheet-layer']}>
                <MobileBrowser
                  kind={sheetKind}
                  onClose={() => onState('login')}
                >
                  <SignInPage
                    state={browserState}
                    client={platform}
                    onLogIn={() => onState('browser-waiting')}
                    onTryAgain={() => onState('browser-waiting')}
                    onReturn={() =>
                      onState(
                        browserState === 'success' ? 'app-success' : 'login',
                      )
                    }
                    onCancel={() => onState('login')}
                  />
                </MobileBrowser>
                {browserState === 'waiting' ? (
                  <OsPasskeySheet
                    variant={platform === 'ios' ? 'ios-face-id' : 'android'}
                    mode="get"
                    onConfirm={() => onState('browser-success')}
                    onCancel={() => onState('browser-not-logged-in')}
                  />
                ) : null}
              </div>
            ) : null}
            <ToastHost
              message={
                stateId === 'app-success' && snackbar
                  ? c.passkeySessionToast
                  : null
              }
              type="info"
              persist
              walkthroughFocus="passkey-session-toast"
              onDismiss={() => setSnackbar(false)}
            />
          </div>
        </DeviceFrame>
      </div>
    </div>
  );
}
