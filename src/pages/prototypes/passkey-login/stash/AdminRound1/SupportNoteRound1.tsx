import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { adminCopyRound1 } from './adminCopyRound1';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set C round 1's support note on the Passkeys page: a Compass
 * `SectionNotice` (`hint`) with the full five-item body always showing and
 * "Learn more", between the settings and the Coverage panel. G5·C·1 item 4
 * folded it: live, the same words sit in a collapsed `AdminPanel` at the
 * bottom of the page.
 */
export default function SupportNoteRound1() {
  return (
    <SectionNotice
      type="hint"
      title={adminCopyRound1.supportTitle}
      description={adminCopyRound1.supportBody}
      secondaryButtonLabel={adminCopyRound1.learnMore}
      onSecondaryAction={() => undefined}
    />
  );
}
