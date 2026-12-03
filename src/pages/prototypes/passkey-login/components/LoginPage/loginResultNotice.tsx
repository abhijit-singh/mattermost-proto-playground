import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { signinCopy as c, type SigninClient } from '../../passkeyCopy.signin';
import { SITE } from '../../passkeyLoginData';

export type LoginResult =
  'not-logged-in' | 'refused' | 'timed-out' | 'return-missed' | 'site-mismatch';

export interface ResultNoticeOptions {
  result: LoginResult;
  /** The view has the form, whose "Log in" is the view's primary. */
  hasForm: boolean;
  onTryAgain?: () => void;
  /** The client's own name for the identity provider (round 2, item 1). */
  provider: string;
  /** Which client draws the notice (verify-1 item 2: helpBody per client). */
  client?: SigninClient;
  /** Site mismatch (verify-1 item 3): opens the mobile connect screen. */
  onChangeServer?: () => void;
  /**
   * Id for the notice title, so the slot that takes focus can name itself
   * with `aria-labelledby` (G5·B·2 polish 6).
   */
  titleId: string;
}

/**
 * One notice slot for every result. One primary per view (carryover 4):
 * with the form on the card, its "Log in" is the primary, so the notice's
 * action is the secondary (tertiary) button; with no form and no other
 * primary in view (SSO-only web card, SSO-only mobile screen), the notice's
 * action is the primary (G5·B·2 polish 3).
 *
 * Not logged in (G5·B·2 polish 2, matching SB-1 desktop from round 2): the
 * cause once, then another device that has a passkey (H1, plain), then "If
 * your passkey is saved in another browser, open this page there."; "Try
 * again" is never the primary, since it fails the same way when the passkey
 * is elsewhere. Round 1's notice is in stash/SigninRound1; round 2's (Try
 * again primary on SSO-only, no other-browser line) is in
 * stash/NotLoggedInNoticeRound2.
 *
 * Site mismatch (verify-1 item 3): the notice's action is "Change server",
 * which opens the connect screen; the same rule picks its emphasis. The
 * verified notice with no action is in stash/SigninVerifyLeftoversRound2.
 */
export function resultNotice({
  result,
  hasForm,
  onTryAgain,
  provider,
  client = 'web',
  onChangeServer,
  titleId,
}: ResultNoticeOptions) {
  const secondary = (label: string) => ({
    secondaryButtonLabel: label,
    onSecondaryAction: onTryAgain,
  });
  const action = (label: string, onAction = onTryAgain) =>
    hasForm
      ? { secondaryButtonLabel: label, onSecondaryAction: onAction }
      : { primaryButtonLabel: label, onPrimaryAction: onAction };
  const title = (text: string) => <span id={titleId}>{text}</span>;

  switch (result) {
    case 'not-logged-in':
      return (
        <SectionNotice
          type="warning"
          title={title(c.notLoggedInTitle)}
          description={
            <>
              {c.notLoggedInBody}
              <br />
              {c.helpBody(client)}
              <br />
              {c.otherBrowser}
            </>
          }
          {...secondary(c.tryAgain)}
        />
      );
    case 'refused':
      return (
        <SectionNotice
          type="danger"
          title={title(c.refusedTitle)}
          description={c.refusedBody(provider)}
        />
      );
    case 'timed-out':
      return (
        <SectionNotice
          type="warning"
          title={title(c.timedOutTitle)}
          description={c.timedOutBody}
          {...action(c.tryAgain)}
        />
      );
    case 'return-missed':
      return (
        <SectionNotice
          type="info"
          title={title(c.returnMissedTitle)}
          description={c.returnMissedBody}
          {...action(c.openAgain)}
        />
      );
    case 'site-mismatch':
      return (
        <SectionNotice
          type="danger"
          title={title(c.siteMismatchTitle)}
          description={c.siteMismatchBody(SITE.host)}
          {...action(c.changeServer, onChangeServer)}
        />
      );
  }
}
