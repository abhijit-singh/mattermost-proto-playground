import { useEffect, useState } from 'react';
import BrowserPromptStandIn from '../components/BrowserPromptStandIn/BrowserPromptStandIn';
import BrowserWindow from '../components/BrowserWindow/BrowserWindow';
import ChannelsApp from '../components/ChannelsApp/ChannelsApp';
import DesktopAppWindow from '../components/DesktopAppWindow/DesktopAppWindow';
import DesktopAuthScreen from '../components/DesktopAuthScreen/DesktopAuthScreen';
import LoginPage from '../components/LoginPage/LoginPage';
import OsPasskeySheet from '../components/OsPasskeySheet/OsPasskeySheet';
import ProviderErrorStandIn from '../components/ProviderErrorStandIn/ProviderErrorStandIn';
import SignInPage, {
  type SignInState,
} from '../components/SystemBrowserPage/SignInPage';
import ToastHost from '../components/ToastHost/ToastHost';
import { signinCopy as c } from '../passkeyCopy.signin';
import { PROVIDER_ERROR_HOST, SIGN_IN_PAGE_URL } from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';

/** What the app window shows per state. */
type AppView = 'login' | 'login-hidden' | 'waiting' | 'token-expired' | 'app';

const APP_VIEW: Record<string, AppView> = {
  'app-login': 'login',
  redirecting: 'waiting',
  'browser-waiting': 'waiting',
  'browser-success': 'waiting',
  'browser-not-logged-in': 'waiting',
  'browser-refused': 'waiting',
  'browser-timed-out': 'waiting',
  'entra-failed': 'waiting',
  'token-expired': 'token-expired',
  'app-success': 'app',
  'app-hidden': 'login-hidden',
};

/** What the floating default browser shows (SB-1 sign-in mode). */
const BROWSER_STATE: Partial<Record<string, SignInState>> = {
  redirecting: 'ready',
  'browser-waiting': 'waiting',
  'browser-success': 'success',
  'browser-not-logged-in': 'not-logged-in',
  'browser-refused': 'refused',
  'browser-timed-out': 'timed-out',
  // The user missed the 3-minute window after logging in (Q41). Round 2
  // (item 5): the page says so too, instead of "You are now logged in".
  'token-expired': 'expired',
};

/**
 * Desktop app (Windows by default, macOS on the platform switch), option A:
 * the login page in the app window, as on web. "Passkey" → the shipped
 * "Redirecting to browser..." screen → SB-1 opens in the default browser
 * beside the app → Windows Hello (or Touch ID) stand-in → "You are now
 * logged in" and the browser's "Open Mattermost" prompt → the app with the
 * passkey-session toast. The waiting screen's bottom message is the shipped
 * "Having trouble logging in? Open Mattermost in your browser", with "Back to
 * log in" beside it while passkey login is on (G5·B·2 polish 1): on an SSO
 * hand-off once the provider has failed, on the passkey hand-off 10 s after
 * the status changes (Q44). The page leads with another device and offers "Copy
 * link" when the passkey is elsewhere (Q40). An expired desktop token
 * restarts in one step, and the page agrees it timed out (Q41).
 */
export default function LoginDesktopScene({
  stateId,
  onState,
  computer,
  goToScene,
}: SceneProps) {
  const [sessionToast, setSessionToast] = useState(true);
  const [linkToast, setLinkToast] = useState<string | null>(null);
  const [promptOpen, setPromptOpen] = useState(true);
  // Whether passkey login is on for the login page the user came from: the
  // hidden page (app-hidden) has it off, so its Entra hand-off gets the
  // shipped line alone (polish 1).
  const [passkeyOn, setPasskeyOn] = useState(stateId !== 'app-hidden');
  // Which window is in front. A new browser page opens on top; a click or
  // focus in the app window raises it, as the OS does (G5·B·2 polish 1: the
  // waiting screen's bottom line sits under the floating browser).
  const [appFront, setAppFront] = useState(false);
  useEffect(() => {
    setAppFront(false);
    setPromptOpen(true);
    setSessionToast(true);
    setLinkToast(null);
    if (stateId === 'app-hidden') setPasskeyOn(false);
    else if (APP_VIEW[stateId] === 'login') setPasskeyOn(true);
  }, [stateId]);

  const appView = APP_VIEW[stateId] ?? 'login';
  const browserState = BROWSER_STATE[stateId];
  const entraFailed = stateId === 'entra-failed';

  let app;
  if (appView === 'app') {
    app = <ChannelsApp />;
  } else if (appView === 'waiting' || appView === 'token-expired') {
    app = (
      <DesktopAuthScreen
        key={stateId}
        state={appView === 'waiting' ? 'waiting' : 'token-expired'}
        passkeyOn={passkeyOn}
        // Polish 1: on the SSO hand-off, the line shows once the provider
        // has failed; the passkey hand-off keeps the 10 s timer.
        providerFailed={entraFailed}
        onBackToLogIn={() => onState('app-login')}
        onOpenInBrowser={() =>
          goToScene('login-web', passkeyOn ? 'sso-only' : 'hidden')
        }
        onTryAgain={() => onState('redirecting')}
      />
    );
  } else {
    app = (
      <LoginPage
        variant="sso-only"
        passkey={appView === 'login'}
        onPasskey={() => onState('redirecting')}
        onProvider={() => onState('entra-failed')}
      />
    );
  }

  return (
    <div className={styles.scene}>
      <div className={styles['scene__desktop']} data-wt-shell>
        {/* `display: contents`: only listens, so a click or focus inside
            raises the app window above the browser. */}
        <div
          className={styles['scene__window-raise']}
          onPointerDown={() => setAppFront(true)}
          onFocus={() => setAppFront(true)}
        >
          <DesktopAppWindow
            className={[
              styles['scene__app-window'],
              appFront ? styles['scene__app-window--front'] : null,
            ]
              .filter(Boolean)
              .join(' ')}
            platform={computer}
          >
            <div className={styles['scene__in-app']}>
              {app}
              <ToastHost
                message={
                  appView === 'app' && sessionToast
                    ? c.passkeySessionToast
                    : null
                }
                type="info"
                persist
                walkthroughFocus="passkey-session-toast"
                actionLabel={c.details}
                onAction={() =>
                  goToScene('profile-security', 'restriction-24h')
                }
                onDismiss={() => setSessionToast(false)}
              />
            </div>
          </DesktopAppWindow>
        </div>

        {entraFailed ? (
          <BrowserWindow
            className={styles['scene__browser-floating']}
            onRaise={() => setAppFront(false)}
            url={`${PROVIDER_ERROR_HOST}/common/oauth2/authorize`}
            tabTitle="Sign in to your account"
            label="Default web browser"
            platform={computer}
          >
            <ProviderErrorStandIn />
          </BrowserWindow>
        ) : null}

        {browserState ? (
          <BrowserWindow
            className={styles['scene__browser-floating']}
            onRaise={() => setAppFront(false)}
            url={`${SIGN_IN_PAGE_URL}?desktop_token=••••••`}
            tabTitle={c.signInHeading}
            label="Default web browser"
            walkthroughFocus="desktop-signin-browser"
            platform={computer}
          >
            <SignInPage
              state={browserState}
              client="desktop"
              onLogIn={() => onState('browser-waiting')}
              onTryAgain={() => onState('browser-waiting')}
              onReturn={() =>
                onState(
                  browserState === 'success'
                    ? 'app-success'
                    : browserState === 'expired'
                      ? 'token-expired'
                      : 'app-login',
                )
              }
              onCancel={() => onState('app-login')}
              onCopyLink={() => setLinkToast(c.linkCopied)}
            />
            {browserState === 'waiting' ? (
              <OsPasskeySheet
                variant={
                  computer === 'macos' ? 'macos-touch-id' : 'windows-hello'
                }
                mode="get"
                onConfirm={() => onState('browser-success')}
                onCancel={() => onState('browser-not-logged-in')}
              />
            ) : null}
            <ToastHost
              message={linkToast}
              onDismiss={() => setLinkToast(null)}
            />
            {stateId === 'browser-success' && promptOpen ? (
              <BrowserPromptStandIn
                onOpen={() => onState('app-success')}
                onCancel={() => setPromptOpen(false)}
              />
            ) : null}
          </BrowserWindow>
        ) : null}
      </div>
    </div>
  );
}
