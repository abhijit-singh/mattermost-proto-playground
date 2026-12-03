import type { ReactNode } from 'react';
import { SITE, USER } from '../../passkeyLoginData';
import styles from './EmailPreview.module.scss';

/**
 * Server email preview (SC-2), modeled on the shipped "personal access token
 * added" template (server en.json). Drawn inside a neutral mail-client
 * stand-in: the email itself is server-rendered HTML, not Compass, so this
 * uses tokens for type and spacing only. The button is a plain link styled
 * like the server templates; it points only at the server's own address.
 */
export interface EmailPreviewProps {
  subject: string;
  title: string;
  body: ReactNode;
  securityLine: string;
  /** Recipient. Default: set A's user. Set C's notify email passes another. */
  to?: string;
  /** `onClick` follows the link inside the prototype (the href is inert). */
  button?: { label: string; href: string; onClick?: () => void };
  /** Guided-walkthrough anchor on the message body (`data-wt-focus`). No effect on the UI. */
  walkthroughFocus?: string;
}

export default function EmailPreview({
  subject,
  title,
  body,
  securityLine,
  to = USER.email,
  button,
  walkthroughFocus,
}: EmailPreviewProps) {
  return (
    <article className={styles['email-preview']} aria-label="Email preview">
      <header className={styles['email-preview__meta']}>
        <dl className={styles['email-preview__fields']}>
          <dt>From</dt>
          <dd>
            {SITE.name} &lt;no-reply@{SITE.host}&gt;
          </dd>
          <dt>To</dt>
          <dd>{to}</dd>
          <dt>Subject</dt>
          <dd className={styles['email-preview__subject']}>{subject}</dd>
        </dl>
      </header>
      <div
        className={styles['email-preview__body']}
        data-wt-focus={walkthroughFocus}
      >
        <p className={styles['email-preview__site']}>{SITE.name}</p>
        <h2 className={styles['email-preview__title']}>{title}</h2>
        <p className={styles['email-preview__text']}>{body}</p>
        {button ? (
          <a
            className={styles['email-preview__button']}
            href={button.href}
            onClick={(e) => {
              e.preventDefault();
              button.onClick?.();
            }}
          >
            {button.label}
          </a>
        ) : null}
        <p className={styles['email-preview__text']}>{securityLine}</p>
        <p className={styles['email-preview__footer']}>
          Sent by {SITE.name} · https://{SITE.host}
        </p>
      </div>
    </article>
  );
}
