import { useEffect, useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { EmptyState } from '@mattermost/compass-ui/components/empty-state';
import { Spinner } from '@mattermost/compass-ui/components/spinner';
import { signinCopy as c } from '../../passkeyCopy.signin';
import styles from './DesktopAuthScreen.module.scss';

/**
 * The desktop app's hand-off screen on /login/desktop
 * (`desktop_auth_token.tsx`), built on Compass `EmptyState` + `Spinner` as
 * option A's component map says. Production keeps the shipped screen.
 *
 * - `waiting`: shipped "Redirecting to browser..." with the awaiting-token
 *   line. The bottom message uses the shipped timer (10 s after each status
 *   change, `BOTTOM_MESSAGE_TIMEOUT`) and the shipped words "Having trouble
 *   logging in? Open Mattermost in your browser"
 *   (`desktop_auth_token.complete.havingTrouble`). In the webapp that line
 *   belongs to the browser-side logged-in state; set B shows it on the
 *   app-side waiting state too (SB-3, Q44), so the waiting screen is never a
 *   dead end. While passkey login is on, "Back to log in" sits beside it
 *   (G5·B·2 polish 1). On an SSO hand-off the line shows once the provider
 *   has failed (`providerFailed`); on the passkey hand-off it keeps the 10 s
 *   timer, since SB-1 has its own "Cancel and return to the app". Round 2's
 *   "Not working? Back to log in" is in stash/DesktopBackLineRound2.
 * - `token-expired`: the shipped error state with set B's copy (Q41,
 *   WCAG 2.2.1); "Try again" reopens the passkey page in one step.
 */
export const BOTTOM_MESSAGE_TIMEOUT = 10000;

export interface DesktopAuthScreenProps {
  state: 'waiting' | 'token-expired';
  /** Passkey login is on: "Back to log in" joins the bottom message. */
  passkeyOn?: boolean;
  /** SSO hand-off after the provider failed: the line shows at once. */
  providerFailed?: boolean;
  onBackToLogIn: () => void;
  /** Shipped "Open Mattermost in your browser". */
  onOpenInBrowser: () => void;
  onTryAgain: () => void;
}

export default function DesktopAuthScreen({
  state,
  passkeyOn = true,
  providerFailed = false,
  onBackToLogIn,
  onOpenInBrowser,
  onTryAgain,
}: DesktopAuthScreenProps) {
  const now = providerFailed && passkeyOn;
  const [showBottom, setShowBottom] = useState(now);

  useEffect(() => {
    setShowBottom(now);
    if (now || state !== 'waiting') return;
    const t = window.setTimeout(
      () => setShowBottom(true),
      BOTTOM_MESSAGE_TIMEOUT,
    );
    return () => window.clearTimeout(t);
  }, [now, state]);

  if (state === 'token-expired') {
    return (
      <div className={styles['desktop-auth']}>
        <EmptyState
          titleLevel={1}
          title={c.tokenExpiredTitle}
          description={c.tokenExpiredBody}
          action={{
            children: c.tryAgain,
            emphasis: 'primary',
            onClick: onTryAgain,
          }}
          role="alert"
        />
      </div>
    );
  }

  return (
    <div className={styles['desktop-auth']}>
      <EmptyState
        titleLevel={1}
        title={c.redirecting}
        description={c.awaitingToken}
        actionSlot={
          <div className={styles['desktop-auth__slot']}>
            {/* The h1 already says it; the spinner is not read twice. */}
            <Spinner size="24" aria-hidden="true" />
            <p
              className={styles['desktop-auth__bottom']}
              aria-live="polite"
              data-wt-focus="desktop-auth-bottom"
            >
              {showBottom ? (
                <>
                  {c.havingTrouble}{' '}
                  <Button emphasis="link" onClick={onOpenInBrowser}>
                    {c.openInBrowser}
                  </Button>
                  {passkeyOn ? (
                    <>
                      <span
                        className={styles['desktop-auth__sep']}
                        aria-hidden="true"
                      >
                        ·
                      </span>
                      <Button emphasis="link" onClick={onBackToLogIn}>
                        {c.backToLogIn}
                      </Button>
                    </>
                  ) : null}
                </>
              ) : null}
            </p>
          </div>
        }
      />
    </div>
  );
}
