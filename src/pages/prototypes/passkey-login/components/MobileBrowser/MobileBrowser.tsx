import type { ReactNode } from 'react';
import CloseIcon from '@mattermost/compass-icons/components/close';
import LockOutlineIcon from '@mattermost/compass-icons/components/lock-outline';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { SITE } from '../../passkeyLoginData';
import styles from './MobileBrowser.module.scss';

/**
 * STAND-INS for OS-owned phone browser chrome (not Mattermost UI):
 * - `safari` / `chrome`: the phone's default browser (QR / link path).
 * - `auth-session`: iOS ASWebAuthenticationSession sheet the app opens.
 * - `custom-tab`: Android Custom Tab the app opens.
 * The auth-session and Custom Tab may hide or shorten the address, which is
 * why the SC-1 page repeats the site name and host in the page itself.
 */
export type MobileBrowserKind =
  'safari' | 'chrome' | 'auth-session' | 'custom-tab';

export interface MobileBrowserProps {
  kind: MobileBrowserKind;
  /** OS "Cancel" / close: dismisses the session back to the app. */
  onClose?: () => void;
  children: ReactNode;
}

export default function MobileBrowser({
  kind,
  onClose,
  children,
}: MobileBrowserProps) {
  const sheet = kind === 'auth-session' || kind === 'custom-tab';

  return (
    <div
      className={[
        styles['mobile-browser'],
        styles[`mobile-browser--${kind}`],
      ].join(' ')}
    >
      <div className={styles['mobile-browser__bar']}>
        {kind === 'auth-session' ? (
          <button
            type="button"
            className={styles['mobile-browser__os-button']}
            onClick={onClose}
          >
            Cancel
          </button>
        ) : null}
        {kind === 'custom-tab' ? (
          <button
            type="button"
            className={styles['mobile-browser__os-button']}
            onClick={onClose}
            aria-label="Close"
          >
            <Icon glyph={<CloseIcon />} size="20" />
          </button>
        ) : null}
        <span className={styles['mobile-browser__address']}>
          {sheet ? null : <Icon glyph={<LockOutlineIcon />} size="12" />}
          {kind === 'custom-tab' ? (
            <span className={styles['mobile-browser__title']}>
              <span>{SITE.name}</span>
              <span className={styles['mobile-browser__host']}>
                {SITE.host}
              </span>
            </span>
          ) : (
            SITE.host
          )}
        </span>
      </div>
      <div className={styles['mobile-browser__viewport']}>{children}</div>
    </div>
  );
}
