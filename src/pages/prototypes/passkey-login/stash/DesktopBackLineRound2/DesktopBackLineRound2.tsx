import { Button } from '@mattermost/compass-ui/components/button';
import { signinCopy as c } from '../../passkeyCopy.signin';
import styles from '../../components/DesktopAuthScreen/DesktopAuthScreen.module.scss';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set B round 2's desktop waiting-screen bottom line: "Not working?" with a
 * "Back to log in" link, alone in the slot. It replaced the shipped bottom
 * message, showed at once on every SSO hand-off and was not gated on passkey
 * login being on. Replaced in the G5·B·2 polish (item 1): the shipped
 * "Having trouble logging in? Open Mattermost in your browser" is back, and
 * "Back to log in" sits beside it only while passkey login is on.
 */
const stashCopy = {
  notWorking: 'Not working?',
};

export default function DesktopBackLineRound2({
  show,
  onBackToLogIn,
}: {
  show: boolean;
  onBackToLogIn: () => void;
}) {
  return (
    <p className={styles['desktop-auth__bottom']} aria-live="polite">
      {show ? (
        <>
          {stashCopy.notWorking}{' '}
          <Button emphasis="link" onClick={onBackToLogIn}>
            {c.backToLogIn}
          </Button>
        </>
      ) : null}
    </p>
  );
}
