import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import KeyVariantIcon from '@mattermost/compass-icons/components/key-variant';
import { Button } from '@mattermost/compass-ui/components/button';
import { Divider } from '@mattermost/compass-ui/components/divider';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { PasswordInput } from '@mattermost/compass-ui/components/password-input';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import AutofillStandIn from '../AutofillStandIn/AutofillStandIn';
import { providerFor, signinCopy as c } from '../../passkeyCopy.signin';
import { SITE, USER } from '../../passkeyLoginData';
import EntraIdLogo from './EntraIdLogo';
import { resultNotice, type LoginResult } from './loginResultNotice';
import styles from './LoginCard.module.scss';

/**
 * The login card, rebuilt on the reviewer's base screenshots
 * (`docs/shots/login-web-base-*.png`, David's build). It is the shipped
 * card (`login.tsx:969–1061`), config-driven as shipped:
 * - email + SSO: "Log in", the two shipped fields, "Forgot your
 *   password?", the full-width "Log in", "or log in with", providers in a
 *   row;
 * - SSO-only: "Log in with one of the following:", providers in a column.
 *
 * The one passkey change: while passkey login is on and the browser passes
 * the capability check (G2 rule 6), a "Passkey" button (key icon, neutral
 * outline) joins the providers, as in the base. Hidden, the card is the
 * shipped card.
 *
 * The provider is Entra ID in our fixtures. Its button is the shipped Entra
 * button (`external_login_button.scss`): neutral outline, 0.75 label, the
 * Entra mark in its brand colors. (The base's OpenID button is orange only
 * because OpenID takes an admin-set button color; Entra has none.)
 *
 * Built from Compass: `Button` (submit, link, providers), `TextInput`,
 * `PasswordInput`, `Divider` and `SectionNotice` in the shipped
 * `AlertBanner` slot. The card frame itself mirrors `login.scss`; no
 * Compass layout covers the logged-out page.
 */
export type LoginVariant = 'sso-only' | 'email-sso';

export type { LoginResult };

export interface LoginCardProps {
  variant: LoginVariant;
  /** Passkey login on and the browser passes the check (rule 6). */
  passkey: boolean;
  waiting?: boolean;
  result?: LoginResult | null;
  sessionExpired?: boolean;
  /** Q45: the browser's autofill offers saved passkeys under the field. */
  autofill?: boolean;
  /**
   * Round 2 (item 7): a login ID the user typed before choosing Passkey.
   * The attempt never clears the field.
   */
  loginId?: string;
  onPasskey: () => void;
  onProvider: () => void;
  onTryAgain?: () => void;
  onDismissExpired?: () => void;
  onFocusLoginId?: () => void;
  onAutofillPick?: () => void;
  className?: string;
}

export default function LoginCard({
  variant,
  passkey,
  waiting = false,
  result = null,
  sessionExpired = false,
  autofill = false,
  loginId: presetLoginId,
  onPasskey,
  onProvider,
  onTryAgain,
  onDismissExpired,
  onFocusLoginId,
  onAutofillPick,
  className,
}: LoginCardProps) {
  const hasForm = variant === 'email-sso';
  const resultRef = useRef<HTMLDivElement>(null);
  const purposeId = useId();
  const resultTitleId = useId();
  const provider = providerFor('web');
  // Controlled so a typed login ID survives waiting and the result.
  const [loginId, setLoginId] = useState(presetLoginId ?? '');
  useEffect(() => {
    if (presetLoginId !== undefined) setLoginId(presetLoginId);
  }, [presetLoginId]);

  // WCAG 2.4.3 / 4.1.3: when the ceremony ends with a result, focus moves to
  // the notice (the card was disabled while waiting).
  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  const notice = result
    ? resultNotice({
        result,
        hasForm,
        onTryAgain,
        provider,
        titleId: resultTitleId,
      })
    : null;

  return (
    <div
      className={[styles['login-card'], className].filter(Boolean).join(' ')}
    >
      <h2 className={styles['login-card__title']}>
        {hasForm ? c.cardTitle : c.cardTitleSso}
      </h2>

      {/* The shipped AlertBanner slot, under the title. */}
      {sessionExpired && !result ? (
        <div className={styles['login-card__banner']}>
          <SectionNotice
            type="warning"
            title={c.sessionExpired}
            onDismiss={onDismissExpired}
            dismissLabel={c.dismiss}
          />
        </div>
      ) : null}

      {/* Focus moves here when a result appears, which announces it; no
          aria-live as well, so it is not read twice (round 1 critique).
          G5·B·2 polish 6: the focused slot is a group named by the notice
          title, so screen readers say what it is. */}
      <div
        ref={resultRef}
        tabIndex={-1}
        data-wt-focus="login-result"
        role={result ? 'group' : undefined}
        aria-labelledby={result ? resultTitleId : undefined}
        className={styles['login-card__banner']}
      >
        {notice}
      </div>

      {hasForm ? (
        <form
          className={styles['login-card__form']}
          onSubmit={(e: FormEvent) => e.preventDefault()}
        >
          <div className={styles['login-card__field']}>
            <TextInput
              label={c.loginIdLabel}
              size="large"
              type="text"
              // Q45: conditional mediation. The browser may list saved
              // passkeys here; choosing one logs in with no button press.
              autoComplete="username webauthn"
              name="loginId"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              onFocus={onFocusLoginId}
              disabled={waiting}
            />
            {autofill ? (
              <AutofillStandIn
                account={USER.username}
                site={SITE.host}
                onPick={() => onAutofillPick?.()}
              />
            ) : null}
          </div>
          {/* Shipped field and link, unchanged (login.tsx:1013–1023, 875–903). */}
          <PasswordInput
            label={c.credentialField}
            size="large"
            name="credential"
            disabled={waiting}
          />
          <Button
            type="button"
            emphasis="link"
            disabled={waiting}
            className={styles['login-card__forgot']}
          >
            {c.forgotLink}
          </Button>
          {/* Shipped SaveButton: "Logging in…" with a spinner while waiting. */}
          <Button
            type="submit"
            emphasis="primary"
            size="large"
            loading={waiting}
            className={styles['login-card__submit']}
          >
            {waiting ? c.loggingIn : c.logIn}
          </Button>
        </form>
      ) : null}

      {hasForm ? (
        <div className={styles['login-card__divider']}>
          <span className={styles['login-card__rule']}>
            <Divider />
          </span>
          <span className={styles['login-card__divider-label']}>
            {c.orLogInWith}
          </span>
          <span className={styles['login-card__rule']}>
            <Divider />
          </span>
        </div>
      ) : null}

      <div
        className={[
          styles['login-card__options'],
          styles[`login-card__options--${hasForm ? 'row' : 'column'}`],
        ].join(' ')}
        data-wt-focus="login-options"
      >
        <Button
          emphasis="secondary"
          size="large"
          leadingIcon={<EntraIdLogo className={styles['login-card__brand']} />}
          onClick={onProvider}
          disabled={waiting}
          className={styles['login-card__provider']}
        >
          {provider}
        </Button>
        {passkey ? (
          <Button
            emphasis="secondary"
            size="large"
            leadingIcon={<Icon glyph={<KeyVariantIcon />} />}
            // SSO-only has no form, so no "Log in" to carry the shipped
            // "Logging in…": the Passkey button carries it instead.
            loading={waiting && !hasForm}
            disabled={waiting}
            onClick={onPasskey}
            aria-describedby={purposeId}
            className={styles['login-card__provider']}
          >
            {waiting && !hasForm ? c.loggingIn : c.passkey}
          </Button>
        ) : null}
      </div>

      {/*
       * Not a visible cue: the base has no line under the buttons, so the
       * round-1 gloss line is gone (stash/LoginPageRound1). This region only
       * announces "Logging in…" (WCAG 4.1.3), since a spinner appearing on a
       * button is not read out on its own.
       */}
      <p className={styles['login-card__status']} role="status">
        {waiting ? c.loggingIn : ''}
      </p>
      {/*
       * IA-2(1) (round 2, accepted cue): the pre-sheet line stays off screen,
       * as in the base, and is the Passkey button's description for screen
       * readers. Same words as SB-1's purpose line.
       */}
      {passkey ? (
        <span id={purposeId} className={styles['login-card__status']}>
          {c.purpose}
        </span>
      ) : null}
    </div>
  );
}
