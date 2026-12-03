import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { signinCopy as c } from '../../passkeyCopy.signin';
// Its helpBody wording was retired at verify-1 (item 2).
import { signinCopyRound2 } from '../SigninVerifyLeftoversRound2/signinCopyRound2';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set B round 2's not-logged-in card notice (`loginResultNotice`): the cause
 * once, then the H1 next step, with "Try again" as the notice's primary on
 * the SSO-only card (secondary under the email + SSO form). Its result slot
 * took focus as an unnamed `tabIndex={-1}` div. Replaced in the G5·B·2
 * polish (items 2 and 6): the other-browser line is added, "Try again" is
 * never the primary, and the focused slot is named by the notice title.
 */
export default function NotLoggedInNoticeRound2({
  hasForm,
  provider,
  onTryAgain,
}: {
  hasForm: boolean;
  provider: string;
  onTryAgain?: () => void;
}) {
  const action = hasForm
    ? { secondaryButtonLabel: c.tryAgain, onSecondaryAction: onTryAgain }
    : { primaryButtonLabel: c.tryAgain, onPrimaryAction: onTryAgain };
  return (
    <SectionNotice
      type="warning"
      title={c.notLoggedInTitle}
      description={
        <>
          {c.notLoggedInBody}
          <br />
          {signinCopyRound2.helpBody(provider)}
        </>
      }
      {...action}
    />
  );
}
