import type { ReactNode } from 'react';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import LockOutlineIcon from '@mattermost/compass-icons/components/lock-outline';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { copy } from '../../passkeyCopy';
import { SITE } from '../../passkeyLoginData';
import styles from './SystemBrowserPage.module.scss';

/**
 * SC-1: the shared system-browser page shell (frame § "Shared system-browser
 * page shell"). Set A uses it for enrollment in ticket mode; set B reuses it
 * for sign-in and leaves `account` empty (no account is named before an
 * assertion succeeds).
 *
 * Contract kept here:
 * 1. Server identity header (site name + host), no app chrome.
 * 2. Account context slot (optional).
 * 3-9. Content: one heading, one purpose line, one primary, status, results
 *    (passed as children; see EnrollmentPage).
 * 10. Single column that works at 320 px and 200% zoom.
 * 11. Collapsed help line, never outage instructions.
 *
 * Compass gap: no page-shell layout for a signed-out, chrome-less page
 * (MFA setup is the shipped precedent). Built from primitives and tokens.
 */
export interface SystemBrowserPageProps {
  /** Shown once a ticket is redeemed (A); empty for sign-in (B). */
  account?: ReactNode;
  children: ReactNode;
  /** Help line; defaults to "Where are passkeys saved?". */
  help?: { title: string; body: ReactNode } | null;
  className?: string;
}

export default function SystemBrowserPage({
  account,
  children,
  help = { title: copy.helpTitle, body: copy.helpBody },
  className,
}: SystemBrowserPageProps) {
  return (
    <div
      className={[styles['system-browser-page'], className]
        .filter(Boolean)
        .join(' ')}
    >
      <header className={styles['system-browser-page__identity']}>
        <Icon
          glyph={<LockOutlineIcon />}
          size="16"
          className={styles['system-browser-page__identity-icon']}
        />
        <span className={styles['system-browser-page__site']}>{SITE.name}</span>
        <span aria-hidden="true">·</span>
        <span className={styles['system-browser-page__host']}>{SITE.host}</span>
      </header>
      <div className={styles['system-browser-page__main']}>
        {account ? (
          <p className={styles['system-browser-page__account']}>{account}</p>
        ) : null}
        {children}
        {help ? (
          <details className={styles['system-browser-page__help']}>
            <summary className={styles['system-browser-page__help-summary']}>
              <Icon
                glyph={<ChevronRightIcon />}
                size="16"
                className={styles['system-browser-page__help-chevron']}
              />
              {help.title}
            </summary>
            <p className={styles['system-browser-page__help-body']}>
              {help.body}
            </p>
          </details>
        ) : null}
      </div>
    </div>
  );
}
