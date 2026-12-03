import { signinCopy as c } from '../../passkeyCopy.signin';
import { SITE } from '../../passkeyLoginData';
import LoginCard, { type LoginCardProps } from './LoginCard';
import styles from './LoginPage.module.scss';

/**
 * STASHED 2026-12-01. Not imported anywhere. See `../README.md`.
 *
 * The login page around the card.
 * - `page` (web, desktop app window): the shipped two-part layout, the
 *   "Log in to your account" message beside the card (`login.tsx:940–1067`).
 * - `mobile`: STAND-IN for the mobile app's native login screen (the mobile
 *   repo is unseen). Server name and address on top, then the same card
 *   content, full width. The native app would draw it with its own controls.
 */
export interface LoginPageProps extends LoginCardProps {
  layout?: 'page' | 'mobile';
}

export default function LoginPage({
  layout = 'page',
  ...card
}: LoginPageProps) {
  if (layout === 'mobile') {
    return (
      <div
        className={[styles['login-page'], styles['login-page--mobile']].join(
          ' ',
        )}
      >
        <div className={styles['login-page__server']}>
          <span className={styles['login-page__server-name']}>{SITE.name}</span>
          <span className={styles['login-page__server-host']}>{SITE.host}</span>
        </div>
        <LoginCard {...card} titleAs="h1" />
      </div>
    );
  }

  return (
    <div className={styles['login-page']}>
      <div className={styles['login-page__content']}>
        <div className={styles['login-page__message']}>
          <h1 className={styles['login-page__title']}>{c.pageTitle}</h1>
          <p className={styles['login-page__subtitle']}>{c.pageSubtitle}</p>
        </div>
        <div className={styles['login-page__card']}>
          <LoginCard {...card} />
        </div>
      </div>
    </div>
  );
}
