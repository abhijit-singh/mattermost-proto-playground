import { SITE } from '../../passkeyLoginData';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set B round 1 strings retired or changed in round 2:
 * - `noPasskeyHere`: the second not-logged-in line. With `notLoggedInBody`
 *   it said the no-passkey cause twice (round 2, item 7); the live notice
 *   now follows the cause with `helpBody`.
 * - `refusedBody`, `helpBody`: fixed to "Entra ID" on every client. Live
 *   copy takes the client's provider name (round 2, item 1).
 * - `siteMismatchTitle`: the generic refusal's title, reused. Live copy has
 *   its own title (round 2, item 7).
 */
const P = SITE.provider;
const S = SITE.name;

export const signinCopyRound1 = {
  noPasskeyHere: `No passkey on this device? Log in on another device that has one, or add one here once ${P} works again.`,
  refusedBody: `${S} didn't accept this passkey. Try a passkey on another device, or log in with ${P} when it's working.`,
  helpBody: `Log in on another device that has a passkey, or add one here once ${P} works again.`,
  siteMismatchTitle: "Couldn't log you in",
} as const;
