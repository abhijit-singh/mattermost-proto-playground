import { useEffect, useState } from 'react';
import BrowserWindow from '../components/BrowserWindow/BrowserWindow';
import ChannelsApp from '../components/ChannelsApp/ChannelsApp';
import LoginPage from '../components/LoginPage/LoginPage';
import type {
  LoginResult,
  LoginVariant,
} from '../components/LoginPage/LoginCard';
import OsPasskeySheet from '../components/OsPasskeySheet/OsPasskeySheet';
import ProviderErrorStandIn from '../components/ProviderErrorStandIn/ProviderErrorStandIn';
import ToastHost from '../components/ToastHost/ToastHost';
import { signinCopy as c } from '../passkeyCopy.signin';
import {
  LOGIN_URL,
  PROVIDER_ERROR_HOST,
  SITE,
  USER,
} from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';

interface CardState {
  variant: LoginVariant;
  passkey: boolean;
  waiting?: boolean;
  result?: LoginResult;
  sessionExpired?: boolean;
  autofill?: boolean;
  loginId?: string;
}

/** State id → what the login card shows. Ids are documented in passkeyLogin.scenes.ts. */
const CARD: Record<string, CardState> = {
  'sso-only': { variant: 'sso-only', passkey: true },
  'session-expired': {
    variant: 'sso-only',
    passkey: true,
    sessionExpired: true,
  },
  waiting: { variant: 'sso-only', passkey: true, waiting: true },
  'not-logged-in': {
    variant: 'sso-only',
    passkey: true,
    result: 'not-logged-in',
  },
  refused: { variant: 'sso-only', passkey: true, result: 'refused' },
  'timed-out': { variant: 'sso-only', passkey: true, result: 'timed-out' },
  hidden: { variant: 'sso-only', passkey: false },
  'email-sso': { variant: 'email-sso', passkey: true },
  'email-sso-autofill': { variant: 'email-sso', passkey: true, autofill: true },
  'email-sso-waiting': { variant: 'email-sso', passkey: true, waiting: true },
  'email-sso-not-logged-in': {
    variant: 'email-sso',
    passkey: true,
    result: 'not-logged-in',
  },
  'email-sso-not-logged-in-id': {
    variant: 'email-sso',
    passkey: true,
    result: 'not-logged-in',
    loginId: USER.username,
  },
  'email-sso-hidden': { variant: 'email-sso', passkey: false },
};

/**
 * Web log in, option A (set B "Get in"), built on the reviewer's bases
 * (`docs/shots/login-web-base-*.png`, David's build on macOS): the shipped
 * login page, following the server's configuration (SSO-only and email +
 * SSO). "Passkey" is a peer in the provider row; the ceremony runs from the
 * card under the OS passkey dialog stand-in: Windows Security by default
 * (set A's laptop), the waiting base's macOS "Sign In" sheet on macOS; results
 * show in the card's one notice slot. After log in, the app shows a toast that says it is a
 * passkey session, with "Details" to set A's Profile → Security (SC-4).
 */
export default function LoginWebScene({
  stateId,
  onState,
  computer,
  goToScene,
}: SceneProps) {
  const [expiredDismissed, setExpiredDismissed] = useState(false);
  const [toastOpen, setToastOpen] = useState(true);
  useEffect(() => {
    setExpiredDismissed(false);
    setToastOpen(true);
  }, [stateId]);

  const emailSso = stateId.startsWith('email-sso');

  if (stateId === 'entra-error') {
    return (
      <div className={styles.scene}>
        <BrowserWindow
          className={styles['scene__browser']}
          url={`${PROVIDER_ERROR_HOST}/common/oauth2/authorize`}
          tabTitle="Sign in to your account"
          walkthroughFocus="provider-error"
          platform={computer}
          // Round 2 (item 6): Back returns to the same card (B-2).
          onBack={() => onState('session-expired')}
        >
          <ProviderErrorStandIn />
        </BrowserWindow>
      </div>
    );
  }

  if (stateId === 'success') {
    return (
      <div className={styles.scene}>
        <BrowserWindow
          className={styles['scene__browser']}
          url={`${SITE.host}/operations/channels/town-square`}
          tabTitle={`Town Square - ${SITE.name}`}
          platform={computer}
        >
          <div className={styles['scene__in-app']}>
            <ChannelsApp />
            <ToastHost
              message={toastOpen ? c.passkeySessionToast : null}
              type="info"
              persist
              walkthroughFocus="passkey-session-toast"
              actionLabel={c.details}
              onAction={() => goToScene('profile-security', 'restriction-24h')}
              onDismiss={() => setToastOpen(false)}
            />
          </div>
        </BrowserWindow>
      </div>
    );
  }

  const card = CARD[stateId] ?? CARD['sso-only'];
  const waitingId = emailSso ? 'email-sso-waiting' : 'waiting';

  return (
    <div className={styles.scene}>
      <BrowserWindow
        className={styles['scene__browser']}
        url={card.sessionExpired ? `${LOGIN_URL}?extra=expired` : LOGIN_URL}
        tabTitle={
          card.sessionExpired ? `* Session Expired - ${SITE.name}` : SITE.name
        }
        walkthroughFocus="login-page"
        platform={computer}
      >
        <div className={styles['scene__in-app']}>
          <LoginPage
            {...card}
            sessionExpired={card.sessionExpired && !expiredDismissed}
            onPasskey={() => onState(waitingId)}
            onTryAgain={() => onState(waitingId)}
            onProvider={() => onState('entra-error')}
            onDismissExpired={() => setExpiredDismissed(true)}
            onFocusLoginId={() => {
              if (stateId === 'email-sso') onState('email-sso-autofill');
            }}
            onAutofillPick={() => onState('email-sso-waiting')}
          />
          {card.waiting ? (
            <OsPasskeySheet
              variant={
                computer === 'macos' ? 'macos-touch-id' : 'windows-hello'
              }
              mode="get"
              onConfirm={() => onState('success')}
              onCancel={() =>
                onState(emailSso ? 'email-sso-not-logged-in' : 'not-logged-in')
              }
            />
          ) : null}
        </div>
      </BrowserWindow>
    </div>
  );
}
