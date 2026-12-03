import EmailPreview from '../components/EmailPreview/EmailPreview';
import { adminCopy } from '../passkeyCopy.admin';
import { copy } from '../passkeyCopy';
import { SITE } from '../passkeyLoginData';
import { NOTIFY_RECIPIENT } from '../passkeyLoginData.admin';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';

/**
 * E: the email a user without a passkey gets when an admin uses "Email
 * users without a passkey". Set A's `EmailPreview` and button ("Set up your
 * devices"); the link goes only to the server's own /passkeys/setup (set A's
 * setup-page scene). No outage instructions (A9).
 */
export default function NotifyEmailScene({ goToScene }: SceneProps) {
  return (
    <div className={[styles.scene, styles['scene--scroll']].join(' ')}>
      <EmailPreview
        to={NOTIFY_RECIPIENT.email}
        subject={adminCopy.emailSubject}
        title={adminCopy.emailTitle}
        body={adminCopy.emailBody}
        securityLine={adminCopy.emailSecurity}
        walkthroughFocus="notify-email-body"
        button={{
          label: copy.emailButton,
          href: `https://${SITE.host}${SITE.setupPath}`,
          onClick: () => goToScene('setup-page', 'start'),
        }}
      />
    </div>
  );
}
