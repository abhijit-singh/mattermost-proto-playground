import type { AdminConsoleSidebarGroupModel } from '@mattermost/compass-proto';

/**
 * System Console sidebar for set C, as on mock 02: Authentication lists
 * Signup, Email, Password, MFA, then the new Passkeys item, then AD/LDAP,
 * SAML 2.0, OpenID Connect and Guest Access (shipped `admin.sidebar.*`
 * labels; "Password" is the shipped item, kept as shipped). Other groups are
 * trimmed to what the base shows or the scenes need.
 */
export type ConsolePage = 'passkeys' | 'users' | 'web-server';

const ACTIVE_ITEM: Record<ConsolePage, string> = {
  passkeys: 'Passkeys',
  users: 'Users',
  'web-server': 'Web Server',
};

const GROUPS: AdminConsoleSidebarGroupModel[] = [
  {
    key: 'users',
    categoryLabel: 'User management',
    categoryIconKey: 'users',
    items: [
      { name: 'Users' },
      { name: 'Groups' },
      { name: 'Teams' },
      { name: 'Channels' },
      { name: 'Permissions' },
    ],
  },
  {
    key: 'environment',
    categoryLabel: 'Environment',
    categoryIconKey: 'environment',
    items: [
      { name: 'Web Server' },
      { name: 'Database' },
      { name: 'File Storage' },
      { name: 'SMTP' },
      { name: 'Session Lengths' },
      { name: 'Logging' },
    ],
  },
  {
    key: 'site',
    categoryLabel: 'Site configuration',
    categoryIconKey: 'site',
    items: [
      { name: 'Customization' },
      { name: 'Users and Teams' },
      { name: 'Notifications' },
      { name: 'Data Spillage Handling' },
      { name: 'File Sharing and Downloads' },
      { name: 'Public Links' },
      { name: 'Notices' },
    ],
  },
  {
    key: 'authentication',
    categoryLabel: 'Authentication',
    categoryIconKey: 'authentication',
    items: [
      { name: 'Signup' },
      { name: 'Email' },
      { name: 'Password' },
      { name: 'MFA' },
      { name: 'Passkeys' },
      { name: 'AD/LDAP' },
      { name: 'SAML 2.0' },
      { name: 'OpenID Connect' },
      { name: 'Guest Access' },
    ],
  },
  {
    key: 'plugins',
    categoryLabel: 'Plugins',
    categoryIconKey: 'plugins',
    items: [{ name: 'Plugin Management' }],
  },
  {
    key: 'integrations',
    categoryLabel: 'Integrations',
    categoryIconKey: 'integrations',
    items: [{ name: 'Integration Management' }, { name: 'Bot Accounts' }],
  },
];

export function sidebarGroupsFor(
  page: ConsolePage,
): AdminConsoleSidebarGroupModel[] {
  const active = ACTIVE_ITEM[page];
  return GROUPS.map((group) => ({
    ...group,
    items: group.items.map((item) => ({
      ...item,
      active: item.name === active,
    })),
  }));
}
