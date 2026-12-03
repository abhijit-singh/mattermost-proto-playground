import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Button } from '@mattermost/compass-ui/components/button';
import { adminCopy } from '../../passkeyCopy.admin';
import { adminCopyVerifyLeftovers } from './adminCopyVerifyLeftovers';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 * Verify-1 item 4: the support note panel with its inert "Learn more" link,
 * as verified.
 */
export function SupportNoteVerify1() {
  return (
    <AdminPanel
      title={adminCopy.supportTitle}
      expandable
      defaultExpandedState="collapsed"
    >
      <div>
        <p>{adminCopy.supportBody}</p>
        <Button emphasis="link" size="small" onClick={() => undefined}>
          {adminCopyVerifyLeftovers.learnMore}
        </Button>
      </div>
    </AdminPanel>
  );
}
