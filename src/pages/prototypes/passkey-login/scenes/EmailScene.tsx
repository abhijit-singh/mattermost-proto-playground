import EmailPreview from '../components/EmailPreview/EmailPreview';
import { copy } from '../passkeyCopy';
import { COMPUTER_PASSKEY, OLDER_PASSKEY, SITE } from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';

/**
 * SC-2: "Passkey added" email (sent on every add), with the "removed"
 * variant pending David Q28. The button links to the server's own setup page
 * (in the prototype, the setup-page scene).
 */
export default function EmailScene({ stateId, goToScene }: SceneProps) {
  // The button opens the /passkeys/setup page (setup-page scene).
  const openSetup = () => goToScene('setup-page', 'start');
  const removed = stateId === 'removed';
  return (
    <div className={[styles.scene, styles['scene--scroll']].join(' ')}>
      {removed ? (
        <EmailPreview
          subject={copy.emailRemovedSubject}
          title={copy.emailRemovedTitle}
          body={copy.emailRemovedBody(OLDER_PASSKEY.name)}
          securityLine={copy.emailRemovedSecurity}
          button={{
            label: copy.emailButton,
            href: `https://${SITE.host}${SITE.setupPath}`,
            onClick: openSetup,
          }}
        />
      ) : (
        <EmailPreview
          subject={copy.emailSubject}
          title={copy.emailTitle}
          body={copy.emailBody(COMPUTER_PASSKEY.name)}
          securityLine={copy.emailSecurity}
          button={{
            label: copy.emailButton,
            href: `https://${SITE.host}${SITE.setupPath}`,
            onClick: openSetup,
          }}
        />
      )}
    </div>
  );
}
