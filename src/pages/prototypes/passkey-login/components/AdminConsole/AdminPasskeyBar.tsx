import { GlobalBanner } from '@mattermost/compass-ui/components/global-banner';
import { adminCopy } from '../../passkeyCopy.admin';

/**
 * HC3: the admin-only "Passkey login is on" bar. Shown to system admins
 * across the app (System Console included) while passkey login is on,
 * whoever or whatever turned it on. Not dismissible while on (Q63). Words:
 * set B's H3 title plus the HC1 sentence, the same as the page's notice and
 * the setting's state line (carryover 5).
 *
 * Compass `GlobalBanner` (`warning`, no `onDismiss`). Production: the
 * webapp's `AnnouncementBar` in `configuration_bar.tsx`, gated on
 * `canViewSystemErrors` like the unset Site URL bar.
 */
export interface AdminPasskeyBarProps {
  onReview: () => void;
}

export default function AdminPasskeyBar({ onReview }: AdminPasskeyBarProps) {
  // The wrapper is the guided-walkthrough anchor only (`data-wt-focus`):
  // `GlobalBanner` doesn't pass attributes through. No effect on the UI.
  return (
    <div data-wt-focus="admin-passkey-bar">
      <GlobalBanner
        type="warning"
        message={adminCopy.barMessage}
        actionLabel={adminCopy.barAction}
        onAction={onReview}
      />
    </div>
  );
}
