import { useEffect, useId, useRef, useState } from 'react';
import ChevronLeftIcon from '@mattermost/compass-icons/components/chevron-left';
import KeyVariantIcon from '@mattermost/compass-icons/components/key-variant';
import ShieldOutlineIcon from '@mattermost/compass-icons/components/shield-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Divider } from '@mattermost/compass-ui/components/divider';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { PasswordInput } from '@mattermost/compass-ui/components/password-input';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import { providerFor, signinCopy as c } from '../../passkeyCopy.signin';
import { resultNotice, type LoginResult } from '../LoginPage/loginResultNotice';
import styles from './MobileLoginScreen.module.scss';

/**
 * STAND-IN for the mobile app's login screen (React Native; the mobile repo
 * is unseen), rebuilt on the reviewer's base: the shipped app's screen,
 * `docs/shots/login-mobile-base-email-microsoft.png` (email + Microsoft).
 * Same order, words and dark onboarding theme: back chevron, "Mattermost ·
 * {host}" with Change, "Log in to your account", "Enter your login details
 * below.", the two fields, "Forgot your password?", "Log in" (disabled
 * until both fields are filled), "or log in with", full-width Microsoft.
 *
 * The one passkey change: a second full-width outlined provider button,
 * "Passkey" with a key icon, stacked under Microsoft in the same style.
 * Hidden (Intune MAM, rule 6, login off), the screen is the base.
 *
 * Round 2 (item 2): `variant="sso-only"` is the anchor customer's server,
 * drawn from the base minus the form: the fields, "Forgot your password?",
 * "Log in" and the "or log in with" divider go, the subtitle becomes the
 * app's no-form line, and Microsoft and Passkey follow it. Today the app
 * skips this screen for a single SSO; while passkey login is on it shows it.
 * Item 4: the notice region is always mounted and focus moves to it when a
 * result appears; the region is named by the notice title (G5·B·2 polish
 * 6), and the notice's action is the primary when no form is in view
 * (polish 3). IA-2(1): the pre-sheet line is the Passkey button's
 * screen-reader description, as on web.
 *
 * verify-1 item 3: back and "Change" open the connect screen
 * (`MobileConnectScreen`), and the site-mismatch notice's "Change server"
 * goes there too.
 *
 * Built from Compass with `appearance="inverted"` where it exists (Button,
 * IconButton) and scoped overrides for the dark fields. iOS and Android
 * share it inside `DeviceFrame`. Round 1's light stand-in is in
 * `stash/LoginPageRound1/`.
 */
export interface MobileLoginScreenProps {
  /** `sso-only` (default, round 2) or the email + Microsoft base. */
  variant?: 'sso-only' | 'email';
  passkey: boolean;
  /** Results the app's own login screen shows (Q43). */
  result?: Extract<LoginResult, 'return-missed' | 'site-mismatch'> | null;
  onPasskey: () => void;
  onProvider: () => void;
  onTryAgain?: () => void;
  /** Back, "Change" and the site-mismatch action: the connect screen. */
  onChangeServer?: () => void;
}

export default function MobileLoginScreen({
  variant = 'sso-only',
  passkey,
  result = null,
  onPasskey,
  onProvider,
  onTryAgain,
  onChangeServer,
}: MobileLoginScreenProps) {
  const [loginId, setLoginId] = useState('');
  const [credential, setCredential] = useState('');
  const canSubmit = loginId.trim() !== '' && credential !== '';
  const hasForm = variant === 'email';
  const purposeId = useId();
  const noticeTitleId = useId();
  const noticeRef = useRef<HTMLDivElement>(null);

  // Round 2 (item 4): back from the sign-in browser with a result, focus
  // moves to the notice so it is announced (WCAG 2.4.3, 4.1.3).
  useEffect(() => {
    if (result) noticeRef.current?.focus();
  }, [result]);

  return (
    <div className={styles['mobile-login']}>
      <div className={styles['mobile-login__top']}>
        {/* Back to the server (connect) screen (verify-1 item 3). */}
        <IconButton
          icon={<Icon glyph={<ChevronLeftIcon />} />}
          aria-label={c.back}
          style="inverted"
          size="medium"
          onClick={onChangeServer}
        />
      </div>

      <div className={styles['mobile-login__body']}>
        <div className={styles['mobile-login__server']}>
          <span className={styles['mobile-login__server-name']}>
            {c.mobileServer}
          </span>
          <Button
            type="button"
            emphasis="link"
            appearance="inverted"
            onClick={onChangeServer}
            className={styles['mobile-login__change']}
          >
            {c.mobileChange}
          </Button>
        </div>

        <h1 className={styles['mobile-login__title']}>{c.pageTitle}</h1>
        <p className={styles['mobile-login__subtitle']}>
          {hasForm ? c.mobileSubtitle : c.mobileSubtitleSso}
        </p>

        {/* Always mounted (round 2, item 4); empty until there is a result.
            G5·B·2 polish 6: the focused slot is a group named by the notice
            title. */}
        <div
          ref={noticeRef}
          tabIndex={-1}
          data-wt-focus="mobile-login-notice"
          role={result ? 'group' : undefined}
          aria-labelledby={result ? noticeTitleId : undefined}
          className={[
            styles['mobile-login__notice'],
            result ? styles['mobile-login__notice--shown'] : null,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {result
            ? resultNotice({
                result,
                // G5·B·2 polish 3: the real form state. On SSO-only no other
                // primary is in view, so "Open again" is the primary.
                hasForm,
                onTryAgain,
                provider: providerFor('ios'),
                client: 'ios',
                onChangeServer,
                titleId: noticeTitleId,
              })
            : null}
        </div>

        {hasForm ? (
          <>
            <form
              className={styles['mobile-login__form']}
              onSubmit={(e) => e.preventDefault()}
            >
              <TextInput
                label={c.mobileLoginIdLabel}
                size="large"
                name="loginId"
                autoComplete="username"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className={styles['mobile-login__input']}
              />
              {/* Shipped field and link, unchanged (base screenshot). */}
              <PasswordInput
                label={c.credentialField}
                size="large"
                name="credential"
                value={credential}
                onChange={(e) => setCredential(e.target.value)}
                className={styles['mobile-login__input']}
              />
              <Button
                type="button"
                emphasis="link"
                appearance="inverted"
                className={styles['mobile-login__forgot']}
              >
                {c.forgotLink}
              </Button>
              <Button
                type="submit"
                emphasis="primary"
                size="large"
                disabled={!canSubmit}
                className={styles['mobile-login__submit']}
              >
                {c.logIn}
              </Button>
            </form>

            <div className={styles['mobile-login__divider']}>
              <span className={styles['mobile-login__rule']}>
                <Divider />
              </span>
              <span className={styles['mobile-login__divider-label']}>
                {c.orLogInWith}
              </span>
              <span className={styles['mobile-login__rule']}>
                <Divider />
              </span>
            </div>
          </>
        ) : null}

        <div
          className={[
            styles['mobile-login__options'],
            hasForm ? null : styles['mobile-login__options--sso-only'],
          ]
            .filter(Boolean)
            .join(' ')}
          data-wt-focus="login-options"
        >
          <Button
            emphasis="secondary"
            appearance="inverted"
            size="large"
            leadingIcon={<Icon glyph={<ShieldOutlineIcon />} />}
            onClick={onProvider}
            className={styles['mobile-login__provider']}
          >
            {c.mobileProvider}
          </Button>
          {passkey ? (
            <Button
              emphasis="secondary"
              appearance="inverted"
              size="large"
              leadingIcon={<Icon glyph={<KeyVariantIcon />} />}
              onClick={onPasskey}
              aria-describedby={purposeId}
              className={styles['mobile-login__provider']}
            >
              {c.passkey}
            </Button>
          ) : null}
        </div>
        {passkey ? (
          <span id={purposeId} className={styles['mobile-login__sr-only']}>
            {c.purpose}
          </span>
        ) : null}
      </div>
    </div>
  );
}
