import { useEffect, useId, useRef } from 'react';
import { SITE, USER } from '../../passkeyLoginData';
import styles from './OsPasskeySheet.module.scss';

/**
 * STAND-IN for the operating system's passkey dialog. The OS owns this UI;
 * Mattermost never draws it. It is styled neutral (system font, no Compass
 * chrome) and carries a visible "Stand-in" caption so nobody reads it as
 * product UI. Sets B and C reuse it for the sign-in ceremony.
 */
export type OsSheetVariant =
  'windows-hello' | 'macos-touch-id' | 'ios-face-id' | 'android';

const VARIANTS: Record<
  OsSheetVariant,
  { caption: string; title: string; body: string; confirm: string }
> = {
  'windows-hello': {
    caption: 'Stand-in: Windows Hello dialog (OS)',
    title: 'Windows Security',
    body: 'Making sure it’s you. Use your fingerprint, face or PIN to save a passkey for chat.example.com.',
    confirm: 'Scan fingerprint',
  },
  'macos-touch-id': {
    caption: 'Stand-in: macOS Touch ID sheet (OS)',
    title: 'Save a passkey for chat.example.com?',
    body: 'Touch ID to save it in iCloud Keychain.',
    confirm: 'Touch ID',
  },
  'ios-face-id': {
    caption: 'Stand-in: iOS Face ID sheet (OS)',
    title: 'Save a passkey for “chat.example.com”?',
    body: 'Saved in iCloud Keychain and available on all your devices signed in to iCloud.',
    confirm: 'Continue with Face ID',
  },
  android: {
    caption: 'Stand-in: Android passkey sheet (OS)',
    title: 'Create a passkey for chat.example.com',
    body: 'Use your screen lock to save it to your Google account.',
    confirm: 'Use screen lock',
  },
};

/**
 * Set B: the same OS dialogs when a passkey is used to sign in (WebAuthn
 * `get`). OS-owned words, paraphrased. macOS is drawn from the reviewer's
 * base (`docs/shots/login-web-base-passkey-waiting-macos.png`, David's
 * build): "Sign In", the account line, "Passkey From · Passwords", "Touch ID
 * to Use Passkey", Cancel / More Options. Windows (round 2, item 3) is the
 * Windows Security "Making sure it's you" dialog with a Windows Hello PIN
 * field (face and fingerprint differ only in the sensor prompt): drawn by
 * the `win` branch below. Round 1's Windows words: stash/WindowsSignInSheetRound1.
 */
const SIGN_IN_VARIANTS: Record<
  OsSheetVariant,
  { caption: string; title: string; body: string; confirm: string }
> = {
  'windows-hello': {
    caption: 'Stand-in: Windows Security passkey dialog (OS)',
    title: 'Making sure it’s you',
    body: 'Sign in to “{site}” as “{account}”.',
    confirm: 'OK',
  },
  // Drawn by MacSignInSheet below (base: login-web-base-passkey-waiting-
  // macos.png). Round 1's words: stash/MacSignInSheetRound1.
  'macos-touch-id': {
    caption: 'Stand-in: macOS passkey sheet (OS)',
    title: 'Sign In',
    body: 'Sign in to “chat.example.com” with your passkey for “{account}”?',
    confirm: 'Touch ID to Use Passkey',
  },
  'ios-face-id': {
    caption: 'Stand-in: iOS Face ID sheet (OS)',
    title: 'Sign in to “chat.example.com”?',
    body: 'Use your saved passkey from iCloud Keychain.',
    confirm: 'Continue with Face ID',
  },
  android: {
    caption: 'Stand-in: Android passkey sheet (OS)',
    title: 'Use your passkey for chat.example.com?',
    body: 'Use your screen lock to sign in with your Google account passkey.',
    confirm: 'Use screen lock',
  },
};

export interface OsPasskeySheetProps {
  variant: OsSheetVariant;
  /** `create` adds a passkey (set A, default); `get` signs in (set B). */
  mode?: 'create' | 'get';
  /** Simulates a successful fingerprint, face or screen-lock check. */
  onConfirm: () => void;
  /** Simulates closing the OS sheet (the page treats it as "not added"). */
  onCancel: () => void;
  /** Bottom sheet on phones, centered dialog on computers. */
  placement?: 'center' | 'bottom';
  /** The account the OS names in the macOS sign-in sheet. */
  account?: string;
}

export default function OsPasskeySheet({
  variant,
  mode = 'create',
  onConfirm,
  onCancel,
  placement = variant === 'ios-face-id' || variant === 'android'
    ? 'bottom'
    : 'center',
  account = USER.username,
}: OsPasskeySheetProps) {
  const mac = variant === 'macos-touch-id' && mode === 'get';
  const win = variant === 'windows-hello' && mode === 'get';
  const v = (mode === 'get' ? SIGN_IN_VARIANTS : VARIANTS)[variant];
  const confirmRef = useRef<HTMLButtonElement>(null);
  const pinRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const pinId = useId();

  useEffect(() => {
    (pinRef.current ?? confirmRef.current)?.focus();
  }, [variant]);

  // Escape dismisses the OS sheet, like the real one; Tab stays inside it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('button, input'),
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  if (win) {
    return (
      <div
        className={[
          styles['os-sheet'],
          styles['os-sheet--center'],
          styles['os-sheet--windows'],
        ].join(' ')}
      >
        <div
          ref={dialogRef}
          data-wt-focus="os-passkey-sheet"
          className={styles['os-sheet__win']}
          role="dialog"
          aria-modal="true"
          aria-label={v.caption}
        >
          <p className={styles['os-sheet__caption']}>{v.caption}</p>
          <p className={styles['os-sheet__win-app']}>Windows Security</p>
          <p className={styles['os-sheet__win-title']}>{v.title}</p>
          <p className={styles['os-sheet__win-body']}>
            {v.body.replace('{site}', SITE.host).replace('{account}', account)}
          </p>
          <p className={styles['os-sheet__win-body']}>
            This request comes from your web browser.
          </p>
          <form
            className={styles['os-sheet__win-form']}
            onSubmit={(e) => {
              e.preventDefault();
              onConfirm();
            }}
          >
            {/* Stand-in Windows Hello mark (G5·B·2 polish 4): a face in a
                corner frame, drawn locally, not the OS asset. */}
            <svg
              className={styles['os-sheet__win-hello']}
              viewBox="0 0 40 40"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M4 13V7a3 3 0 0 1 3-3h6" />
              <path d="M27 4h6a3 3 0 0 1 3 3v6" />
              <path d="M36 27v6a3 3 0 0 1-3 3h-6" />
              <path d="M13 36H7a3 3 0 0 1-3-3v-6" />
              <path d="M14 15v3" />
              <path d="M26 15v3" />
              <path d="M20 15v7h-2" />
              <path d="M14 27c3.5 3 8.5 3 12 0" />
            </svg>
            <label className={styles['os-sheet__win-label']} htmlFor={pinId}>
              Windows Hello PIN
            </label>
            {/* The real dialog checks the PIN; any entry (or none) confirms. */}
            <input
              ref={pinRef}
              id={pinId}
              type="password"
              inputMode="numeric"
              autoComplete="off"
              className={styles['os-sheet__win-input']}
            />
            {/* OS-owned; not simulated. */}
            <button
              type="button"
              aria-disabled="true"
              className={styles['os-sheet__win-link']}
            >
              More choices
            </button>
            <div className={styles['os-sheet__win-actions']}>
              <button
                ref={confirmRef}
                type="submit"
                className={[
                  styles['os-sheet__win-button'],
                  styles['os-sheet__win-button--default'],
                ].join(' ')}
              >
                {v.confirm}
              </button>
              <button
                type="button"
                className={styles['os-sheet__win-button']}
                onClick={onCancel}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (mac) {
    return (
      <div
        className={[
          styles['os-sheet'],
          styles['os-sheet--center'],
          styles['os-sheet--macos'],
        ].join(' ')}
      >
        <div
          ref={dialogRef}
          data-wt-focus="os-passkey-sheet"
          className={styles['os-sheet__mac']}
          role="dialog"
          aria-modal="true"
          aria-label={v.caption}
        >
          <p className={styles['os-sheet__caption']}>{v.caption}</p>
          <p className={styles['os-sheet__mac-title']}>{v.title}</p>
          <p className={styles['os-sheet__mac-body']}>
            {v.body.replace('{account}', account)}
          </p>
          <div className={styles['os-sheet__mac-source']}>
            <span>Passkey From</span>
            <span className={styles['os-sheet__mac-app']}>
              <span className={styles['os-sheet__mac-app-icon']} aria-hidden />
              Passwords
            </span>
          </div>
          {/* The real sheet waits for the sensor; here the glyph is the confirm. */}
          <button
            ref={confirmRef}
            type="button"
            className={styles['os-sheet__mac-touch']}
            onClick={onConfirm}
          >
            <span className={styles['os-sheet__mac-print']} aria-hidden />
            {v.confirm}
          </button>
          <div className={styles['os-sheet__mac-actions']}>
            <button
              type="button"
              className={styles['os-sheet__mac-button']}
              onClick={onCancel}
            >
              Cancel
            </button>
            {/* OS-owned; not simulated. */}
            <button
              type="button"
              aria-disabled="true"
              className={styles['os-sheet__mac-button']}
            >
              More Options
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={[styles['os-sheet'], styles[`os-sheet--${placement}`]].join(
        ' ',
      )}
    >
      <div
        ref={dialogRef}
        data-wt-focus="os-passkey-sheet"
        className={styles['os-sheet__dialog']}
        role="dialog"
        aria-modal="true"
        aria-label={v.caption}
      >
        <p className={styles['os-sheet__caption']}>{v.caption}</p>
        <p className={styles['os-sheet__title']}>{v.title}</p>
        <p className={styles['os-sheet__body']}>{v.body}</p>
        <div className={styles['os-sheet__glyph']} aria-hidden="true" />
        <div className={styles['os-sheet__actions']}>
          <button
            type="button"
            className={styles['os-sheet__button']}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            type="button"
            className={[
              styles['os-sheet__button'],
              styles['os-sheet__button--default'],
            ].join(' ')}
            onClick={onConfirm}
          >
            {v.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
