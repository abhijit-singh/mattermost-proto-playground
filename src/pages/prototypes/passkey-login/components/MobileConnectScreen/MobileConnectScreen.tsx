import { useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import { signinCopy as c } from '../../passkeyCopy.signin';
import { SITE } from '../../passkeyLoginData';
// Same screen family as the login screen: one dark onboarding look.
import styles from '../MobileLoginScreen/MobileLoginScreen.module.scss';

/**
 * STAND-IN for the mobile app's connect (server) screen, verify-1 item 3.
 * No base screenshot exists, so it follows the mobile login base's look
 * (dark navy, dot grid, the same fields and full-width primary) with the
 * shipped app's fields: server URL and display name, filled with the
 * current server. Strings are recalled from the shipped app, not checked
 * (the mobile repo is unseen; `copy.yaml` marks them recalled). Nothing
 * here is passkey-specific: it is where "Change", back and the
 * site-mismatch notice's "Change server" lead.
 *
 * One primary: Connect, disabled while the URL is empty.
 */
export interface MobileConnectScreenProps {
  onConnect: () => void;
}

export default function MobileConnectScreen({
  onConnect,
}: MobileConnectScreenProps) {
  const [url, setUrl] = useState(`https://${SITE.host}`);
  const [name, setName] = useState<string>(SITE.name);

  return (
    <div className={styles['mobile-login']}>
      <div className={styles['mobile-login__body']}>
        <h1 className={styles['mobile-login__title']}>{c.connectTitle}</h1>
        <p className={styles['mobile-login__subtitle']}>
          {c.connectDescription}
        </p>
        <form
          className={styles['mobile-login__form']}
          data-wt-focus="mobile-connect-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (url.trim() !== '') onConnect();
          }}
        >
          <TextInput
            label={c.connectUrlLabel}
            size="large"
            name="serverUrl"
            type="url"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className={styles['mobile-login__input']}
          />
          <TextInput
            label={c.connectNameLabel}
            size="large"
            name="displayName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            message={c.connectNameHelp}
            messageTone="info"
            className={styles['mobile-login__input']}
          />
          <Button
            type="submit"
            emphasis="primary"
            size="large"
            disabled={url.trim() === ''}
            className={styles['mobile-login__submit']}
          >
            {c.connect}
          </Button>
        </form>
      </div>
    </div>
  );
}
