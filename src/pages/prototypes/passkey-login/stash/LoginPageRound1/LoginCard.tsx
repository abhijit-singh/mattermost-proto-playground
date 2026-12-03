import { useEffect, useRef, type FormEvent } from 'react';
import BrandOffice365Icon from '@mattermost/compass-icons/components/brand-office-365';
import KeyVariantIcon from '@mattermost/compass-icons/components/key-variant';
import { Button } from '@mattermost/compass-ui/components/button';
import { Divider } from '@mattermost/compass-ui/components/divider';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { PasswordInput } from '@mattermost/compass-ui/components/password-input';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import AutofillStandIn from '../../components/AutofillStandIn/AutofillStandIn';
import { signinCopy as c } from '../../passkeyCopy.signin';
import { SITE, USER } from '../../passkeyLoginData';
import { signinCopyRound1 as r1 } from '../SigninRound1/signinCopyRound1';
import styles from './LoginCard.module.scss';

/**
 * STASHED 2026-12-01. Not imported anywhere. See `../README.md`.
 *
 * Set B build round 1's login card, before the reviewer's base screenshots
 * (docs/shots/login-web-base-*.png) replaced it. Its two retired strings
 * live here so it stays self-contained.
 */
const stashCopy = {
  logInWithPasskey: 'Log in with passkey',
  useYourDevice: 'Use your fingerprint, face or screen lock',
};

/**
 * The login card (S1), config-driven as the shipped `login.tsx` is (G2
 * correction): the SSO-only variant ("Log in with one of the following:",
 * providers in a column) and the email + SSO variant ("Log in", form, "or
 * log in with", providers in a row).
 *
 * Option A: while passkey login is on and the browser passes the capability
 * check (G2 rule 6), "Log in with passkey" joins the provider list as a
 * peer, in the provider-button style (carryover 1). When it is hidden, the
 * card is the shipped card.
 *
 * Why not one Compass layout: the shipped login page is not a Compass
 * layout, and none fits (`Modal` is an overlay, `AdminPanel` is console
 * context, `EmptyState` has no form slot). The card is a prototype
 * primitive that mirrors `login.tsx`; everything inside it is Compass:
 * `Button` (providers and submit), `TextInput`, `PasswordInput`, `Divider`
 * and `SectionNotice` (the shipped `AlertBanner` slot).
 */
export type LoginVariant = 'sso-only' | 'email-sso';

export type LoginResult =
  'not-logged-in' | 'refused' | 'timed-out' | 'return-missed' | 'site-mismatch';

export interface LoginCardProps {
  variant: LoginVariant;
  /** Passkey login on and the browser passes the check (rule 6). */
  passkey: boolean;
  waiting?: boolean;
  result?: LoginResult | null;
  sessionExpired?: boolean;
  /** Q45: the browser's autofill offers saved passkeys under the field. */
  autofill?: boolean;
  /** The heading level of the card title (the page's h1 is above it). */
  titleAs?: 'h1' | 'h2';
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
  titleAs: Title = 'h2',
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

  // WCAG 2.4.3 / 4.1.3: when the ceremony ends with a result, focus moves to
  // the notice (the passkey button was disabled while waiting).
  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  const notice = result ? resultNotice(result, hasForm, onTryAgain) : null;

  return (
    <div
      className={[styles['login-card'], className].filter(Boolean).join(' ')}
    >
      <Title className={styles['login-card__title']}>
        {hasForm ? c.cardTitle : c.cardTitleSso}
      </Title>

      {sessionExpired && !result ? (
        <SectionNotice
          type="warning"
          title={c.sessionExpired}
          onDismiss={onDismissExpired}
          dismissLabel={c.dismiss}
        />
      ) : null}

      <div
        ref={resultRef}
        tabIndex={-1}
        className={styles['login-card__result']}
        aria-live="polite"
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
              type="text"
              // Q45: conditional mediation. The browser may list saved
              // passkeys here; choosing one logs in with no button press.
              autoComplete="username webauthn"
              name="loginId"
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
          {/* Shipped field, unchanged (login.tsx:1013–1023). */}
          <PasswordInput
            label={c.credentialField}
            name="credential"
            disabled={waiting}
          />
          <Button
            type="submit"
            emphasis="primary"
            size="large"
            disabled={waiting}
            className={styles['login-card__wide']}
          >
            {c.logIn}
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
        {/* Shipped provider buttons are outlined, so `secondary` matches them. */}
        <Button
          emphasis="secondary"
          size="large"
          leadingIcon={<Icon glyph={<BrandOffice365Icon />} />}
          onClick={onProvider}
          disabled={waiting}
          className={styles['login-card__option']}
        >
          {SITE.provider}
        </Button>
        {passkey ? (
          <Button
            emphasis="secondary"
            size="large"
            leadingIcon={<Icon glyph={<KeyVariantIcon />} />}
            loading={waiting}
            onClick={onPasskey}
            className={styles['login-card__option']}
          >
            {waiting ? c.loggingIn : stashCopy.logInWithPasskey}
          </Button>
        ) : null}
      </div>

      {/* Carryover 2: one line before the OS sheet, so it isn't a surprise. */}
      <p className={styles['login-card__status']} role="status">
        {waiting ? stashCopy.useYourDevice : ''}
      </p>
    </div>
  );
}

/**
 * One notice slot for every result. One primary per view (carryover 4):
 * with the form on the card, its "Log in" is the primary, so the notice's
 * action is the secondary (tertiary) button.
 */
function resultNotice(
  result: LoginResult,
  hasForm: boolean,
  onTryAgain?: () => void,
) {
  const action = (label: string) =>
    hasForm
      ? { secondaryButtonLabel: label, onSecondaryAction: onTryAgain }
      : { primaryButtonLabel: label, onPrimaryAction: onTryAgain };

  switch (result) {
    case 'not-logged-in':
      return (
        <SectionNotice
          type="warning"
          title={c.notLoggedInTitle}
          description={
            <>
              {c.notLoggedInBody}
              <br />
              {r1.noPasskeyHere}
            </>
          }
          {...action(c.tryAgain)}
        />
      );
    case 'refused':
      return (
        <SectionNotice
          type="danger"
          title={c.refusedTitle}
          description={r1.refusedBody}
        />
      );
    case 'timed-out':
      return (
        <SectionNotice
          type="warning"
          title={c.timedOutTitle}
          description={c.timedOutBody}
          {...action(c.tryAgain)}
        />
      );
    case 'return-missed':
      return (
        <SectionNotice
          type="info"
          title={c.returnMissedTitle}
          description={c.returnMissedBody}
          {...action(c.openAgain)}
        />
      );
    case 'site-mismatch':
      return (
        <SectionNotice
          type="danger"
          title={r1.siteMismatchTitle}
          description={c.siteMismatchBody(SITE.host)}
        />
      );
  }
}
