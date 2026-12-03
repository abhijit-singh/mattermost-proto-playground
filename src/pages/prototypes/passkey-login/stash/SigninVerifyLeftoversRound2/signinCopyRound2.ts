/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set B strings as verified at verify-1, changed by the verify-1 leftovers:
 * `helpBody` (item 2: "here" can't add a passkey) and `handoffExpiredBody`
 * (item 4: "Go back" beside a "Return to the app" button).
 */
export const signinCopyRound2 = {
  helpBody: (provider: string) =>
    `Log in on another device that has a passkey, or add one here once ${provider} works again.`,
  handoffExpiredBody: 'Go back to the app to start over.',
} as const;
