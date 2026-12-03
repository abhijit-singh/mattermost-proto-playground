import { signinCopy } from '../../passkeyCopy.signin';
import { SITE } from '../../passkeyLoginData';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set C ("Run it") strings and one display choice as they were at build
 * round 2, retired by the G5·C·2 polish list
 * (design/passkey-login-admin/rounds/2/review.md):
 * - polish 5: the feature-flag sentence said passkeys weren't "turned on",
 *   which read as the admin's own login setting;
 * - polish 5: the help texts used the noun "sign-in method" (one noun rule
 *   now: "login");
 * - polish 7: the on-state page notice was titled with set B's H3 title,
 *   repeating the bar's "Passkey login is on" (the string stays live in the
 *   bar).
 */
const P = SITE.provider;

export const adminCopyPolishRound2 = {
  unavailableFlag:
    "Passkeys aren't turned on for this server yet. Contact Mattermost support.",
  enrollmentHelp: `When true, users can add passkeys to their account and are invited to add one after logging in. A passkey lets them log in when their usual sign-in method, for example ${P}, is unavailable.`,
  loginHelp:
    'When true, the login page offers "Passkey" to users who added one. Intended to be turned on while the usual sign-in method is unavailable. Turning it off doesn\'t log out users who already logged in with a passkey: their sessions end within the passkey session length below.',
  /** The on-state page notice's title before polish 7. */
  onNoticeTitle: signinCopy.loginIsOnTitle,
} as const;
