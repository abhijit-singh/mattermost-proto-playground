import avatarEmmaNovak from '@/assets/avatars/Emma Novak.png';

/**
 * Neutral sample server and user. Never a real customer name or brand.
 * Sets B (sign-in) and C (admin) reuse these fixtures.
 */
export const SITE = {
  /** Mattermost's default `siteName`. */
  name: 'Mattermost',
  host: 'chat.example.com',
  setupPath: '/passkeys/setup',
  /** Shipped label `login.office365` (en.json). */
  provider: 'Entra ID',
} as const;

export const SETUP_URL = `${SITE.host}${SITE.setupPath}`;

export const USER = {
  displayName: 'Emma Novak',
  username: 'emma.novak',
  email: 'emma.novak@example.com',
  avatar: avatarEmmaNovak,
} as const;

export type Passkey = {
  id: string;
  /** Default name: browser + OS (G3). */
  name: string;
  /** AAGUID provider variant (Q16), shown only in the names variant. */
  aaguidName: string;
  added: string;
  lastUsed: string | null;
  /** The passkey this device created or verified (Q30). */
  thisDevice?: boolean;
  /**
   * Set C: the default name a user's rename replaced (G2 rule 8 amended),
   * shown to admins as "Renamed from {default}". Needs Q50 to keep it.
   */
  defaultName?: string;
};

export const COMPUTER_PASSKEY: Passkey = {
  id: 'pk-laptop',
  name: 'Edge on Windows',
  aaguidName: 'Windows Hello on Windows',
  added: 'Nov 26, 2026',
  lastUsed: null,
  thisDevice: true,
};

export const PHONE_PASSKEY: Passkey = {
  id: 'pk-phone',
  name: 'Safari on iPhone',
  aaguidName: 'iCloud Keychain on iPhone',
  added: 'Nov 26, 2026',
  lastUsed: null,
};

/** Added elsewhere (not through the phone's setup link) while step 2 waits. */
export const OTHER_COMPUTER_PASSKEY: Passkey = {
  id: 'pk-other',
  name: 'Firefox on Windows',
  aaguidName: 'Windows Hello on Windows',
  added: 'Nov 26, 2026',
  lastUsed: null,
};

export const OLDER_PASSKEY: Passkey = {
  id: 'pk-home',
  name: 'Chrome on macOS',
  aaguidName: 'iCloud Keychain on Mac',
  added: 'Nov 12, 2026',
  lastUsed: 'Nov 20, 2026',
};

/** Profile → Security list on setup day: this laptop plus the phone. */
export const DEFAULT_PASSKEYS: Passkey[] = [COMPUTER_PASSKEY, PHONE_PASSKEY];

/** Ten passkeys: the limit (tech spec §2.3). */
export const FULL_PASSKEYS: Passkey[] = [
  COMPUTER_PASSKEY,
  PHONE_PASSKEY,
  OLDER_PASSKEY,
  ...Array.from({ length: 7 }, (_, i) => ({
    id: `pk-extra-${i}`,
    name: ['Firefox on Windows', 'Chrome on Android', 'Safari on iPad'][i % 3],
    aaguidName: [
      'Windows Hello on Windows',
      'Google account on Android',
      'iCloud Keychain on iPad',
    ][i % 3],
    added: `Oct ${2 + i * 3}, 2026`,
    lastUsed: i % 2 === 0 ? null : `Nov ${3 + i}, 2026`,
  })),
];

/** Phone default names by platform (browser + OS). */
export const PHONE_NAME = {
  ios: 'Safari on iPhone',
  android: 'Chrome on Android',
} as const;

export const MAC_PASSKEY_NAME = 'Chrome on macOS';

/** Set B (sign-in) addresses. */
export const LOGIN_URL = `${SITE.host}/login`;
export const SIGN_IN_PAGE_URL = `${SITE.host}/login/passkey`;
/** Stand-in host for the identity provider's own error page. */
export const PROVIDER_ERROR_HOST = 'login.microsoftonline.com';
