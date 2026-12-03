import { useEffect, useRef } from 'react';
import AlertOutlineIcon from '@mattermost/compass-icons/components/alert-outline';
import CheckCircleIcon from '@mattermost/compass-icons/components/check-circle';
import ClockOutlineIcon from '@mattermost/compass-icons/components/clock-outline';
import ContentCopyIcon from '@mattermost/compass-icons/components/content-copy';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Spinner } from '@mattermost/compass-ui/components/spinner';
import { providerFor, signinCopy as c } from '../../passkeyCopy.signin';
import SystemBrowserPage from './SystemBrowserPage';
// Same SC-1 content styles as the enrollment page (one shell, one template).
import styles from './EnrollmentPage.module.scss';

/**
 * SB-1: set A's SC-1 shell in sign-in mode, opened by the desktop app (default
 * browser) and the mobile app (ASWebAuthenticationSession, Custom Tab).
 * Option A keeps it thin (axis 5a). Frame additions: the heading names the
 * action and the site; the account slot stays empty (nothing names an
 * account before an assertion succeeds); the primary never starts by itself
 * (iOS needs the tap); the help line carries the D2 path instead of "Where
 * are passkeys saved?". Results share EnrollmentPage's template: icon,
 * heading (focused when the ceremony ends), one line, one next step, and
 * "Return to the app".
 *
 * Round 2: strings name the provider as the client does (item 1: Microsoft
 * on mobile); `expired` is the desktop page after the 3-minute token ran
 * out, so it agrees with the app (item 5); on desktop, not-logged-in leads
 * with another device and puts Copy link beside Try again, with no primary
 * (item 5); the cause is said once (item 7). Round 1's desktop
 * not-logged-in body is in stash/SigninRound1.
 *
 * verify-1 item 1: not-logged-in matches the login card on every client.
 * The cause once, then another device that has a passkey (H1, plain), and
 * "Try again" is never the primary, since it fails the same way when the
 * passkey is elsewhere. The one lead action is "Return to the app": each
 * next step (another device, the provider once it works, starting over)
 * begins by leaving this page. Try again (and Copy link on desktop) are
 * tertiary. Verify-1's body (Try again primary on mobile; three tertiary
 * buttons on desktop) is in stash/SigninVerifyLeftoversRound2.
 */
export type SignInState =
  | 'ready'
  | 'waiting'
  | 'success'
  | 'not-logged-in'
  | 'refused'
  | 'timed-out'
  | 'expired';

export type SignInClient = 'desktop' | 'ios' | 'android';

export interface SignInPageProps {
  state: SignInState;
  client: SignInClient;
  onLogIn: () => void;
  onTryAgain: () => void;
  onReturn: () => void;
  onCancel: () => void;
  /** Q40 (desktop): copy this page's link to open it in another browser. */
  onCopyLink?: () => void;
}

export default function SignInPage({
  state,
  client,
  onLogIn,
  onTryAgain,
  onReturn,
  onCancel,
  onCopyLink,
}: SignInPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isResult = state !== 'ready' && state !== 'waiting';
  const provider = providerFor(client);

  // WCAG 2.4.3 / 4.1.3: focus moves to the result heading.
  useEffect(() => {
    if (isResult) headingRef.current?.focus();
  }, [isResult, state]);

  const returnBlock = (primary: boolean) => (
    <div
      className={styles['enrollment-page__return']}
      data-wt-focus="signin-return"
    >
      <Button
        emphasis={primary ? 'primary' : 'tertiary'}
        onClick={onReturn}
        className={styles['enrollment-page__wide']}
      >
        {c.returnToApp}
      </Button>
      {client === 'desktop' && state === 'success' ? (
        <p className={styles['enrollment-page__hint']}>{c.desktopPrompt}</p>
      ) : null}
      <p className={styles['enrollment-page__hint']}>{c.closeTab}</p>
    </div>
  );

  let body;
  if (!isResult) {
    body = (
      <>
        <div className={styles['enrollment-page__intro']}>
          <h1 className={styles['enrollment-page__heading']}>
            {c.signInHeading}
          </h1>
          <p className={styles['enrollment-page__text']}>{c.purpose}</p>
        </div>
        <div
          className={styles['enrollment-page__actions']}
          data-wt-focus="signin-actions"
        >
          <Button
            emphasis="primary"
            onClick={onLogIn}
            loading={state === 'waiting'}
            disabled={state === 'waiting'}
            className={styles['enrollment-page__wide']}
          >
            {c.logInWithPasskey}
          </Button>
          <Button
            emphasis="tertiary"
            onClick={onCancel}
            className={styles['enrollment-page__wide']}
          >
            {c.cancelReturn}
          </Button>
        </div>
      </>
    );
  } else {
    const result = {
      success: {
        icon: <CheckCircleIcon />,
        tone: 'success',
        title: c.loggedInTitle,
        text: client === 'desktop' ? null : c.mobileReturnBody,
      },
      'not-logged-in': {
        icon: <AlertOutlineIcon />,
        tone: 'warning',
        title: c.notLoggedInTitle,
        text: c.notLoggedInBody,
      },
      refused: {
        icon: <AlertOutlineIcon />,
        tone: 'danger',
        title: c.refusedTitle,
        text: c.refusedBody(provider),
      },
      'timed-out': {
        icon: <ClockOutlineIcon />,
        tone: 'warning',
        title: c.timedOutTitle,
        text: c.timedOutBody,
      },
      expired: {
        icon: <ClockOutlineIcon />,
        tone: 'warning',
        title: c.tokenExpiredTitle,
        text: c.handoffExpiredBody,
      },
    }[state];
    const notLoggedIn = state === 'not-logged-in';
    const otherBrowser = Boolean(
      notLoggedIn && client === 'desktop' && onCopyLink,
    );
    // Timed out: nothing was sent, so Try again is the one primary.
    // Not logged in: Return to the app leads (verify-1 item 1).
    const canRetry = state === 'timed-out';

    body = (
      <>
        <div
          className={styles['enrollment-page__intro']}
          data-wt-focus="signin-result"
        >
          <Icon
            glyph={result.icon}
            size="32"
            className={[
              styles['enrollment-page__result-icon'],
              styles[`enrollment-page__result-icon--${result.tone}`],
            ].join(' ')}
          />
          <h1
            ref={headingRef}
            tabIndex={-1}
            className={styles['enrollment-page__heading']}
          >
            {result.title}
          </h1>
          {result.text ? (
            <p className={styles['enrollment-page__text']}>{result.text}</p>
          ) : null}
          {notLoggedIn ? (
            <p className={styles['enrollment-page__text']}>
              {c.helpBody(client)}
            </p>
          ) : null}
        </div>
        {/* The lead action comes first (primary on top, as everywhere). */}
        {notLoggedIn ? returnBlock(true) : null}
        {canRetry ? (
          <Button
            emphasis="primary"
            onClick={onTryAgain}
            className={styles['enrollment-page__wide']}
          >
            {c.tryAgain}
          </Button>
        ) : null}
        {otherBrowser ? (
          <div
            className={styles['enrollment-page__actions']}
            data-wt-focus="signin-other-browser"
          >
            <p className={styles['enrollment-page__text']}>{c.otherBrowser}</p>
            <div className={styles['enrollment-page__pair']}>
              <Button
                emphasis="tertiary"
                leadingIcon={<Icon glyph={<ContentCopyIcon />} />}
                onClick={onCopyLink}
                className={styles['enrollment-page__wide']}
              >
                {c.copyLink}
              </Button>
              <Button
                emphasis="tertiary"
                onClick={onTryAgain}
                className={styles['enrollment-page__wide']}
              >
                {c.tryAgain}
              </Button>
            </div>
          </div>
        ) : null}
        {notLoggedIn && !otherBrowser ? (
          <Button
            emphasis="tertiary"
            onClick={onTryAgain}
            className={styles['enrollment-page__wide']}
          >
            {c.tryAgain}
          </Button>
        ) : null}
        {notLoggedIn ? null : returnBlock(!canRetry)}
      </>
    );
  }

  return (
    <SystemBrowserPage
      help={
        state === 'not-logged-in' || state === 'expired'
          ? null
          : { title: c.helpTitle, body: c.helpBody(client) }
      }
    >
      {body}
      <div
        className={styles['enrollment-page__status']}
        aria-live="polite"
        role="status"
      >
        {state === 'waiting' ? (
          <>
            <Spinner size="16" aria-hidden="true" />
            {c.waiting}
          </>
        ) : null}
      </div>
    </SystemBrowserPage>
  );
}
