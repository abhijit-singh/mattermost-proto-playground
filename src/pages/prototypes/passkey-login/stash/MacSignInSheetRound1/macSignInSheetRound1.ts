/**
 * STASHED 2026-12-01. Not imported anywhere. See `../README.md`.
 *
 * Round 1's macOS sign-in OS sheet stand-in (`OsPasskeySheet`
 * `variant="macos-touch-id"` `mode="get"`): the generic stand-in layout
 * (caption, title, body, ring glyph, Cancel + default button) with these
 * words. Replaced by the macOS "Sign In" sheet drawn from
 * `docs/shots/login-web-base-passkey-waiting-macos.png`. The other OS
 * variants still use the generic layout.
 */
export const MAC_SIGN_IN_SHEET_ROUND_1 = {
  caption: 'Stand-in: macOS Touch ID sheet (OS)',
  title: 'Sign In',
  body: 'Touch ID to use your passkey for “chat.example.com”.',
  confirm: 'Touch ID',
} as const;
