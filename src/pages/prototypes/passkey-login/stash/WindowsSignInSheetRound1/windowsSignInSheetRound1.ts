/**
 * STASHED 2026-12-01. Not imported anywhere. See `../README.md`.
 *
 * Round 1's Windows sign-in OS sheet stand-in (`OsPasskeySheet`
 * `variant="windows-hello"` `mode="get"`): the generic stand-in layout
 * (caption, title, body, ring glyph, Cancel + default button) with these
 * words. It was never the default on the sign-in path (round 1 drew macOS).
 * Replaced in set B round 2 (item 3) by the Windows Security "Making sure
 * it's you" dialog with a Windows Hello PIN field. Set A's Windows create
 * sheet still uses the generic layout.
 */
export const WINDOWS_SIGN_IN_SHEET_ROUND_1 = {
  caption: 'Stand-in: Windows Hello dialog (OS)',
  title: 'Windows Security',
  body: 'Making sure it’s you. Use your fingerprint, face or PIN to sign in to chat.example.com.',
  confirm: 'Scan fingerprint',
} as const;
