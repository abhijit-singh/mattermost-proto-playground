import AlertOutlineIcon from '@mattermost/compass-icons/components/alert-outline';
import ContentCopyIcon from '@mattermost/compass-icons/components/content-copy';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { signinCopy as c } from '../../passkeyCopy.signin';
import styles from '../../components/SystemBrowserPage/EnrollmentPage.module.scss';
import { signinCopyRound1 as r1 } from './signinCopyRound1';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set B round 1's not-logged-in results:
 * - `NotLoggedInNoticeRound1`: the login card notice (`loginResultNotice`),
 *   which said the no-passkey cause twice.
 * - `DesktopNotLoggedInRound1`: SB-1's desktop body: "Try again" as the one
 *   primary, then "If your passkey is saved in another browser…" with a
 *   tertiary "Copy link" below it, then "Return to the app".
 * Replaced in round 2 (items 5 and 7): the cause once, then another device;
 * on desktop Copy link and Try again side by side, neither primary.
 */
export function NotLoggedInNoticeRound1({
  onTryAgain,
}: {
  onTryAgain?: () => void;
}) {
  return (
    <SectionNotice
      type="warning"
      title={c.notLoggedInTitle}
      description={
        <>
          {c.notLoggedInBody}
          <br />
          {r1.noPasskeyHere}
        </>
      }
      primaryButtonLabel={c.tryAgain}
      onPrimaryAction={onTryAgain}
    />
  );
}

export function DesktopNotLoggedInRound1({
  onTryAgain,
  onCopyLink,
  onReturn,
}: {
  onTryAgain: () => void;
  onCopyLink: () => void;
  onReturn: () => void;
}) {
  return (
    <>
      <div className={styles['enrollment-page__intro']}>
        <Icon
          glyph={<AlertOutlineIcon />}
          size="32"
          className={[
            styles['enrollment-page__result-icon'],
            styles['enrollment-page__result-icon--warning'],
          ].join(' ')}
        />
        <h1 tabIndex={-1} className={styles['enrollment-page__heading']}>
          {c.notLoggedInTitle}
        </h1>
        <p className={styles['enrollment-page__text']}>{c.notLoggedInBody}</p>
        <p className={styles['enrollment-page__text']}>{r1.noPasskeyHere}</p>
      </div>
      <Button
        emphasis="primary"
        onClick={onTryAgain}
        className={styles['enrollment-page__wide']}
      >
        {c.tryAgain}
      </Button>
      <div className={styles['enrollment-page__actions']}>
        <p className={styles['enrollment-page__text']}>{c.otherBrowser}</p>
        <Button
          emphasis="tertiary"
          leadingIcon={<Icon glyph={<ContentCopyIcon />} />}
          onClick={onCopyLink}
          className={styles['enrollment-page__wide']}
        >
          {c.copyLink}
        </Button>
      </div>
      <div className={styles['enrollment-page__return']}>
        <Button
          emphasis="tertiary"
          onClick={onReturn}
          className={styles['enrollment-page__wide']}
        >
          {c.returnToApp}
        </Button>
        <p className={styles['enrollment-page__hint']}>{c.closeTab}</p>
      </div>
    </>
  );
}
