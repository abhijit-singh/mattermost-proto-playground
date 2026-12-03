import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { copy } from '../../passkeyCopy';

/**
 * STASHED (verify-2 leftover 3, 2026-12-01). Step 2's other-passkey notice
 * as it was in G5·A·4 polish 7: the way out was a text-only sentence,
 * "Didn't add it? Delete it in Profile → Security.", with no action. Live,
 * the notice ends "Didn't add it?" and a "Delete in Profile → Security"
 * action opens Profile → Security (`SetupPage`, `onOpenProfile`).
 *
 * Not imported by live code. The retired string is kept here and under
 * `stashed:` in design/passkey-login-setup/copy.yaml.
 */
const OTHER_PASSKEY_NOT_YOU_TEXT =
  "Didn't add it? Delete it in Profile → Security.";

export interface OtherPasskeyTextNoticeProps {
  otherPasskeyName: string;
}

export default function OtherPasskeyTextNotice({
  otherPasskeyName,
}: OtherPasskeyTextNoticeProps) {
  return (
    <SectionNotice
      type="info"
      title={copy.otherPasskeyTitle}
      description={`${copy.otherPasskeyBody(otherPasskeyName)} ${OTHER_PASSKEY_NOT_YOU_TEXT}`}
    />
  );
}
