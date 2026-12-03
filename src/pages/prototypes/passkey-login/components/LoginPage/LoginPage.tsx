import { signinCopy as c } from '../../passkeyCopy.signin';
import { SITE } from '../../passkeyLoginData';
import LoginCard, { type LoginCardProps } from './LoginCard';
import MattermostLogo from './MattermostLogo';
import styles from './LoginPage.module.scss';

/**
 * The web login page (web scene and the desktop app window), rebuilt on the
 * reviewer's base: `docs/shots/login-web-base-email-openid-passkey.png`
 * (David's build). It is the shipped logged-out page: the logo header
 * (`header_footer_route/header.tsx`), the hexagon-dot background
 * (`images/admin-onboarding-background.jpg`, copied as is), the
 * "Log in to your account" message, and the card (`login.tsx:940–1067`).
 * Set B changes only the card's provider row: see `LoginCard`.
 *
 * The mobile stand-in that used to live here (`layout="mobile"`) is
 * replaced by `MobileLoginScreen`; the round-1 version is in
 * `stash/LoginPageRound1/`.
 */
export type LoginPageProps = LoginCardProps;

export default function LoginPage(card: LoginPageProps) {
  return (
    <div className={styles['login-page']}>
      <header className={styles['login-page__header']}>
        <MattermostLogo
          className={styles['login-page__logo']}
          title={SITE.name}
        />
      </header>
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
