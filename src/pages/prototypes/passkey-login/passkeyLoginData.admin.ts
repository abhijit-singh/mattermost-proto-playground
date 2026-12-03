import {
  COMPUTER_PASSKEY,
  PHONE_PASSKEY,
  SITE,
  USER,
  type Passkey,
} from './passkeyLoginData';

/**
 * Set C ("Run it", packet passkey-login-admin) fixtures. Neutral sample
 * server and people, never a real customer name or brand. The site, the
 * provider and the user Emma Novak are set A's, so the admin story continues
 * the setup-day story.
 */

/** The system admin looking at the console. */
export const ADMIN = {
  displayName: 'Alex Morgan',
  username: 'alex.admin',
} as const;

/**
 * Who or what changed `PasskeySettings.EnableLogin` (Q7 actor forms). The
 * copy turns each into words (`adminCopy.actor*`); a token's name links to
 * where it can be revoked (G5·C·1 item 7). `unknown` is Q7's fallback: the
 * time is recorded, the actor isn't.
 */
export type Actor =
  | { kind: 'console'; username: string }
  | { kind: 'token'; token: string; owner: string }
  | { kind: 'mmctl'; username: string }
  | { kind: 'unknown' };

export const ACTORS = {
  console: { kind: 'console', username: ADMIN.username },
  token: { kind: 'token', token: 'idp-monitor', owner: 'sam.ops' },
  mmctl: { kind: 'mmctl', username: 'sam.ops' },
  unknown: { kind: 'unknown' },
} as const satisfies Record<string, Actor>;

/** The script's personal access token (the shipped Manage tokens modal). */
export const TOKEN = {
  description: ACTORS.token.token,
  owner: ACTORS.token.owner,
  id: 'p8x3k1wq7fbz5md9ny2c4rhtje',
} as const;

/** Coverage counts (C-7: active, non-bot humans; guests included). */
export const COVERAGE = {
  active: 1600,
  withPasskey: 1240,
  without: 360,
  /** Emailed in the last 7 days, skipped by the cool-down (Q61). */
  recentlyEmailed: 40,
} as const;

/** Users who'd get the email: without a passkey, minus the cool-down. */
export const TO_EMAIL = COVERAGE.without - COVERAGE.recentlyEmailed;

/**
 * Event times on outage day (Dec 1) and the R1 end bound, with the year and
 * the admin's time zone (G5·C·1 item 8: audit-grade timestamps).
 */
export const TIMES = {
  enabledOn: 'Dec 1, 2026 at 3:02 PM EST',
  disabledOn: 'Dec 1, 2026 at 6:10 PM EST',
  /** Latest passkey session start (4:10 PM) + 24 hours (Q64). */
  sessionsEnd: 'Dec 2, 2026 at 4:10 PM EST',
  setupDay: 'Nov 24, 2026 at 10:12 AM EST',
  /** A held turn-on set back to off before it ever ran (G5·C·2 polish 1). */
  heldOff: 'Dec 1, 2026 at 3:20 PM EST',
  /** A session length change while passkey login is on (polish 3). */
  sessionChanged: 'Dec 1, 2026 at 3:40 PM EST',
  emailedToday: 'Dec 1, 2026',
  /** The 7-day cool-down after today's send (Q61). */
  emailAgain: 'Dec 8, 2026',
} as const;

export interface ChangeRow {
  id: string;
  /** `length`: the passkey session length changed (polish 3). */
  value: 'on' | 'off' | 'length';
  actor: Actor;
  when: string;
  /** For `length` rows: the new length in hours. */
  hours?: number;
}

/** Recent changes to passkey login (Q59), newest first. */
export const CHANGES_AFTER_CYCLE: ChangeRow[] = [
  { id: 'c3', value: 'off', actor: ACTORS.console, when: TIMES.disabledOn },
  { id: 'c2', value: 'on', actor: ACTORS.token, when: TIMES.enabledOn },
  { id: 'c1', value: 'off', actor: ACTORS.mmctl, when: TIMES.setupDay },
];

export const CHANGES_ON_BY_TOKEN: ChangeRow[] = CHANGES_AFTER_CYCLE.slice(1);

export const CHANGES_ON_BY_CONSOLE: ChangeRow[] = [
  { id: 'c2', value: 'on', actor: ACTORS.console, when: TIMES.enabledOn },
  CHANGES_AFTER_CYCLE[2],
];

export const CHANGES_ON_BY_MMCTL: ChangeRow[] = [
  { id: 'c2', value: 'on', actor: ACTORS.mmctl, when: TIMES.enabledOn },
  CHANGES_AFTER_CYCLE[2],
];

export const CHANGES_ON_UNKNOWN: ChangeRow[] = [
  { id: 'c2', value: 'on', actor: ACTORS.unknown, when: TIMES.enabledOn },
  CHANGES_AFTER_CYCLE[2],
];

export const CHANGES_SETUP: ChangeRow[] = [CHANGES_AFTER_CYCLE[2]];

/**
 * A turn-on the token saved while passkey login was blocked, set back to off
 * from the console before it ever ran (polish 1). The token's row stays.
 */
export const CHANGES_HELD_OFF: ChangeRow[] = [
  { id: 'c3', value: 'off', actor: ACTORS.console, when: TIMES.heldOff },
  ...CHANGES_ON_BY_TOKEN,
];

/** A session length change, as a Recent changes row (polish 3). */
export function lengthChange(hours: number, when: string): ChangeRow {
  return {
    id: `len-${hours}-${when}`,
    value: 'length',
    actor: ACTORS.console,
    when,
    hours,
  };
}

export interface CoverageUser {
  id: string;
  displayName: string;
  username: string;
  email: string;
  passkeys: number;
  latestPasskey: string | null;
  lastUsed: string | null;
  lastEmailed: string | null;
}

function person(
  id: string,
  displayName: string,
  passkeys: number,
  latestPasskey: string | null,
  lastUsed: string | null,
  lastEmailed: string | null,
): CoverageUser {
  const username = displayName.toLowerCase().replace(' ', '.');
  return {
    id,
    displayName,
    username,
    email: `${username}@example.com`,
    passkeys,
    latestPasskey,
    lastUsed,
    lastEmailed,
  };
}

/** A page of the coverage list. Emma (set A's user) has two passkeys. */
export const COVERAGE_USERS: CoverageUser[] = [
  person('u1', 'Liam Turner', 0, null, null, null),
  person('u2', 'Priya Shah', 0, null, null, 'Nov 28, 2026'),
  person('u3', 'Marco Rinaldi', 0, null, null, null),
  person('u4', 'Aiko Tan', 0, null, null, null),
  person('u5', 'Darius Cole', 0, null, null, 'Nov 27, 2026'),
  person('u6', 'Sofia Bauer', 0, null, null, null),
  person('u13', 'David Liang', 0, null, null, null),
  person('u14', 'Danielle Okoro', 0, null, null, 'Nov 28, 2026'),
  person('u15', 'Noah Fischer', 0, null, null, null),
  person('u16', 'Hana Sato', 0, null, null, null),
  {
    id: 'u7',
    displayName: USER.displayName,
    username: USER.username,
    email: USER.email,
    passkeys: 2,
    latestPasskey: PHONE_PASSKEY.name,
    lastUsed: 'Dec 1, 2026',
    lastEmailed: null,
  },
  person('u8', 'Ethan Brooks', 1, 'Chrome on macOS', 'Dec 1, 2026', null),
  person(
    'u9',
    'Isabella Cruz',
    3,
    'Safari on iPhone',
    'Nov 30, 2026',
    'Nov 20, 2026',
  ),
  person('u10', 'Lukas Meyer', 1, 'Edge on Windows', null, null),
  person('u11', 'Leila Haddad', 2, 'Chrome on Android', 'Dec 1, 2026', null),
  person('u12', 'Arjun Patel', 1, 'Firefox on Windows', 'Nov 29, 2026', null),
];

/** The person the notify email is shown to (no passkey yet). */
export const NOTIFY_RECIPIENT = COVERAGE_USERS[0];

/** S12 (admin user page): Emma, as on mock 04's card. */
export const ADMIN_VIEW_USER = {
  ...USER,
  firstName: 'Emma',
  lastName: 'Novak',
  userId: 'k3m9qz7wf1ry8bdxu5pn2c6hte',
  authMethod: 'OpenID Connect',
  authData: 'd3aa00db-7722-4d45-94f5-beb3ad8d6794',
} as const;

/**
 * Emma renamed her laptop's passkey in Profile (parent G2 rule 8, amended):
 * admins see the name she chose, plus the default it replaced.
 */
export const RENAMED_LAPTOP: Passkey = {
  ...COMPUTER_PASSKEY,
  name: 'Work laptop',
  aaguidName: 'Work laptop',
  defaultName: COMPUTER_PASSKEY.name,
  lastUsed: 'Dec 1, 2026',
  thisDevice: false,
};

export const ADMIN_USER_PASSKEYS: Passkey[] = [
  RENAMED_LAPTOP,
  { ...PHONE_PASSKEY, lastUsed: 'Nov 30, 2026' },
];

/** S13: the Site URL today and a host-name change. */
export const SITE_URLS = {
  current: `https://${SITE.host}`,
  /** The unavailable case (Q58): same host, plain http. */
  http: `http://${SITE.host}`,
  changed: 'https://chat.example.org',
} as const;
