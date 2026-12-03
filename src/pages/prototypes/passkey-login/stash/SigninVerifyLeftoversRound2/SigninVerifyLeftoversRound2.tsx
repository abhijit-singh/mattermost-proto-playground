import AlertOutlineIcon from '@mattermost/compass-icons/components/alert-outline';
import ContentCopyIcon from '@mattermost/compass-icons/components/content-copy';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { signinCopy as c } from '../../passkeyCopy.signin';
import { SITE } from '../../passkeyLoginData';
import styles from '../../components/SystemBrowserPage/EnrollmentPage.module.scss';
import { signinCopyRound2 } from './signinCopyRound2';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set B as verified (verify-1), before the verify-1 leftovers
 * (`design/passkey-login-signin/rounds/verify-1/review.md`, items 1–4):
 * - `signinCopyRound2` (own file): `helpBody` ("…or add one here once {provider} works
 *   again"; item 2: "here" can't add a passkey) and `handoffExpiredBody`
 *   ("Go back to the app…" beside a "Return to the app" button; item 4).
 * - `SignInNotLoggedInRound2`: SB-1's not-logged-in body. On mobile "Try
 *   again" was the one primary; on desktop "Copy link" and "Try again" sat
 *   side by side with "Return to the app", all tertiary, no lead (item 1).
 * - `SiteMismatchNoticeRound2`: the mobile site-mismatch notice with no
 *   action, beside an inert "Change" link (item 3).
 */
export function SignInNotLoggedInRound2({
  client,
  provider,
  onTryAgain,
  onCopyLink,
  onReturn,
}: {
  client: 'desktop' | 'ios' | 'android';
  provider: string;
  onTryAgain: () => void;
  onCopyLink?: () => void;
  onReturn: () => void;
}) {
  const otherBrowser = client === 'desktop' && Boolean(onCopyLink);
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
        <p className={styles['enrollment-page__text']}>
          {signinCopyRound2.helpBody(provider)}
        </p>
      </div>
      {otherBrowser ? (
        <div className={styles['enrollment-page__actions']}>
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
      ) : (
        <Button
          emphasis="primary"
          onClick={onTryAgain}
          className={styles['enrollment-page__wide']}
        >
          {c.tryAgain}
        </Button>
      )}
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

export function SiteMismatchNoticeRound2() {
  return (
    <SectionNotice
      type="danger"
      title={c.siteMismatchTitle}
      description={c.siteMismatchBody(SITE.host)}
    />
  );
}
