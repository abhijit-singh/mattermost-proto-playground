import { SITE } from '../../passkeyLoginData';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set C ("Run it") as verified at verify-1, retired by the verify-1
 * leftovers (design/passkey-login-admin/rounds/verify-1/review.md):
 * - item 3: the email action said "users without passkeys" (one phrase now:
 *   "users without a passkey"); the "Has a passkey" empty state had no next
 *   step; the admin user page's empty line named a button on another page
 *   instead of linking there; the bar's action was a bare "Review";
 * - item 4: the support note's "Learn more" link went nowhere (no passkey
 *   docs page exists yet).
 */
const P = SITE.provider;

export const adminCopyVerifyLeftovers = {
  emailUsers: 'Email users without passkeys',
  noneYetBody: 'No active user has added a passkey.',
  noPasskeys: (first: string) =>
    `No passkeys. ${first} can't log in while ${P} isn't working. Email users without passkeys, on the Passkeys page, sends a setup link.`,
  barAction: 'Review',
  learnMore: 'Learn more', // admin.feature_discovery.learn_more
} as const;
