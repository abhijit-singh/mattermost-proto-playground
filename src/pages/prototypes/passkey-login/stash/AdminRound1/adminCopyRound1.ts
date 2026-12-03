import { signinCopy } from '../../passkeyCopy.signin';
import { SITE, SETUP_URL } from '../../passkeyLoginData';

/**
 * STASHED 2026-12-01. Not imported by live code. See `../README.md`.
 *
 * Set C ("Run it") build round 1 copy, as it was when G5·C·1 asked for
 * round 2 (design/passkey-login-admin/rounds/1/review.md). Kept whole so
 * any round-1 piece can come back with its words. Retired or changed in
 * round 2: the bypass and bar sentences ("passkey log ins", item 5), the
 * help and confirm "after log in" nouns, "people" for the recipients
 * (users, item 5), "your identity provider" (Entra ID, item 5), the
 * delete confirm's text-only pointer to Revoke sessions (item 7), the
 * "Download CSV" label (item 7), "Set to on, but not available" (item 2)
 * and dates without a year or time zone (item 8).
 */
const P = SITE.provider;

const n = (value: number) => value.toLocaleString('en-US');

export const adminCopyRound1 = {
  // Console chrome, shipped
  consoleTitle: 'System Console', // admin.sidebarHeader.systemConsole
  backToSite: `Back to ${SITE.name}`, // backstage_navbar.backToMattermost
  true: 'True', // admin.true
  false: 'False', // admin.false
  save: 'Save', // save_button.save
  cancel: 'Cancel', // generic_modal.cancel

  // S9: Passkeys page (mock 02)
  pageTitle: 'Passkeys',
  httpsNotice:
    'Passkeys work only when the Site URL uses HTTPS and a domain name, not an IP address. localhost is allowed for development.',
  unavailableTitle: "Passkeys aren't available on this server",
  unavailableHttp:
    'The Site URL uses http. Change it to an HTTPS address with a domain name.',
  goToWebServer: 'Go to Web Server',
  enrollmentLabel: 'Enable passkey enrollment:',
  enrollmentHelp:
    'When true, users can add passkeys to their account and are invited to add one after logging in. A passkey lets them log in when their usual sign-in method, for example the identity provider, is unavailable.',
  loginLabel: 'Enable passkey login:',
  loginHelp:
    'When true, the login page offers "Passkey" to users who added one. Intended to be turned on while the usual sign-in method is unavailable. Turning it off doesn\'t log out users who already logged in with a passkey: their sessions end within the passkey session length below.',
  sessionLabel: 'Passkey session length (hours):',
  sessionHelp:
    'Sessions started with a passkey end this many hours after log in, even while in use. From 1 to 24.',
  sessionError: 'Enter a number from 1 to 24.',
  saveError: 'There are errors in the form above.', // admin_console_footer default (error)

  // H3 (set B) + HC1
  loginIsOnTitle: signinCopy.loginIsOnTitle,
  loginIsOnBody: signinCopy.loginIsOnBody,
  bypass: `While it's on, ${P}'s policy and device checks are skipped for passkey log ins.`,

  // State line and recent changes (S10)
  on: 'On',
  off: 'Off',
  notAvailable: 'Not available',
  turnedOn: (actor: string, when: string) =>
    `Turned on by ${actor} on ${when}.`,
  turnedOff: (actor: string, when: string) =>
    `Turned off by ${actor} on ${when}.`,
  neverOn: (actor: string, when: string) =>
    `Off since ${when}, set by ${actor}.`,
  setOnUnavailable: 'Set to on, but not available: the Site URL uses http.',
  sessionsEndBy: (when: string) =>
    `Passkey sessions started before then end by ${when}.`,
  sessionsEndWithin: (hours: number) =>
    `Passkey sessions started before then end within ${hours} hours.`,
  recentChanges: 'Recent changes',
  changeRow: (value: string, actor: string, when: string) =>
    `${value} · ${actor} · ${when}`,

  // Rule 6 support note
  supportTitle: 'Where the Passkey button may not show',
  supportBody:
    "Windows computers without Windows Hello set up. Firefox on Linux. The desktop app, when the passkey is saved in a browser other than the default one. Devices whose management policy blocks passkeys or Bluetooth, such as Managed Apple Accounts, iCloud Keychain sync turned off, Windows Hello for Business turned off, Edge or Chrome passkey policies, and Android's work-profile credential policy.",
  learnMore: 'Learn more', // admin.feature_discovery.learn_more

  // S11: Coverage panel
  coverageTitle: 'Passkey coverage',
  coverageLine: (without: number, active: number) =>
    `${n(without)} of ${n(active)} active users haven't added a passkey. They can't log in when your identity provider isn't working.`,
  coverageNoneYet: (active: number) =>
    `None of the ${n(active)} active users has added a passkey yet. They can't log in when your identity provider isn't working.`,
  coverageAll: (active: number) =>
    `All ${n(active)} active users have added a passkey.`,
  lastEmailed: (when: string, count: number) =>
    `Last emailed ${when} to ${n(count)} people.`,
  emailUsers: 'Email users without passkeys',
  downloadCsv: 'Download CSV',
  csvFileName: 'passkey-coverage.csv',
  searchLabel: 'Search users',
  filterLabel: 'Show',
  filterNone: 'No passkey',
  filterHas: 'Has a passkey',
  filterAll: 'All',
  colName: 'Name',
  colEmail: 'Email',
  colPasskeys: 'Passkeys',
  colLatest: 'Latest passkey',
  colLastUsed: 'Last used',
  colLastEmailed: 'Last emailed',
  never: 'Never',
  dash: '—',
  pageOf: (from: number, to: number, total: number) =>
    `${n(from)}–${n(to)} of ${n(total)}`,
  previousPage: 'Previous page',
  nextPage: 'Next page',
  everyoneCoveredTitle: 'Everyone has a passkey',
  everyoneCoveredBody: 'No active user is missing a passkey.',
  noMatchTitle: 'No users match',
  noMatchBody: 'Try another name, username or email.',

  // Notify confirm and result
  notifyTitle: (count: number) => `Email ${n(count)} people without a passkey?`,
  notifyBody: (skipped: number) =>
    `They get a link to ${SETUP_URL}. ${n(skipped)} people emailed in the last 7 days are skipped.`,
  sendEmail: 'Send email',
  notifySent: (count: number) => `Email sent to ${n(count)} people.`,

  // Turn on / off confirms (guest-access confirm grammar)
  confirmOnTitle: 'Save and turn on passkey login?',
  confirmOnLocked: (without: number) =>
    `${n(without)} active users haven't added a passkey and can't log in this way.`,
  confirmOnBound: (hours: number) =>
    `Passkey sessions end ${hours} hours after log in.`,
  confirmOnAction: 'Turn on passkey login',
  confirmOffTitle: 'Save and turn off passkey login?',
  confirmOffBody: (bound: string) =>
    `Open login pages stop showing Passkey after they reload. People logged in with a passkey stay logged in until their session ends, ${bound}. To end them sooner, use the API or mmctl.`,
  confirmOffBoundBy: (when: string) => `by ${when} at the latest`,
  confirmOffBoundWithin: (hours: number) => `within ${hours} hours`,
  confirmOffAction: 'Turn off passkey login',
  savedOn: 'Saved. Passkey login is on.',
  savedOff: 'Saved. Passkey login is off.',

  // HC3: admin-only bar
  barMessage: `${signinCopy.loginIsOnTitle}. While it's on, ${P}'s policy and device checks are skipped for passkey log ins.`,
  barAction: 'Review',

  // S12: admin user page (mock 04)
  userPageTitle: 'User Configuration', // admin.systemUserDetail.title
  back: 'Back', // backstage_navbar.back
  userId: (id: string) => `User ID: ${id}`, // admin.userManagement.userDetail.userId
  username: 'Username', // admin.userManagement.userDetail.username
  email: 'Email', // admin.userManagement.userDetail.email
  firstName: 'First Name', // admin.userManagement.userDetail.firstName
  lastName: 'Last Name', // admin.userManagement.userDetail.lastName
  authMethod: 'Authentication Method', // admin.userManagement.userDetail.authenticationMethod
  authData: 'Auth Data', // admin.userManagement.userDetail.authData
  resetButton: 'Reset Password', // admin.user_item.resetPwd (shipped, as on mock 04)
  deactivate: 'Deactivate', // admin.user_item.deactivate
  manageSettings: 'Manage User Settings', // admin.user_item.manageSettings
  editPicture: 'Edit profile picture', // admin.userManagement.userDetail.picture.edit
  passkeysTitle: 'Passkeys',
  passkeysSubtitle: 'Passkeys this user added. The user names them.',
  renamedFrom: (name: string) => `Renamed from ${name}`,
  noPasskeys: (first: string) =>
    `No passkeys. ${first} can't log in with a passkey while your identity provider isn't working.`,
  deleteTitle: (name: string) => `Delete passkey "${name}"?`,
  deleteBody: (username: string) =>
    `@${username} can no longer log in with this passkey, and gets an email that it was removed.`,
  deleteSessions:
    "Deleting it doesn't end sessions it already started. To end them, use Revoke sessions in this user's menu on the Users list.",
  revokeSessions: 'Revoke sessions', // admin.system_users.list.actions.menu.removeSessions
  deleteAction: 'Delete passkey',
  deletedToast: 'Passkey deleted',

  // E: notify email
  emailSubject: `[${SITE.name}] Add a passkey to your account`,
  emailTitle: 'Add a passkey to your account',
  emailBody: `Your system administrator asks you to add a passkey to your ${SITE.name} account. A passkey lets you log in with your fingerprint, face or screen lock. It takes a few minutes on your computer and your phone.`,
  emailSecurity:
    'This email was sent from your System Console. If you have questions, contact your system administrator.',

  // S13: Web Server → Site URL (shipped strings)
  webServerTitle: 'Web Server', // admin.environment.webServer
  restartNotice:
    'Changing properties in this section will require a server restart before taking effect.', // admin.info_banner.restart_required.desc
  siteUrlLabel: 'Site URL:', // admin.service.siteURL
  siteUrlHelp:
    'The URL that users will use to access Mattermost. Standard ports, such as 80 and 443, can be omitted, but non-standard ports are required. For example: http://example.com:8065. This setting is required.', // admin.service.siteURLDescription (first paragraph)
  testLiveUrl: 'Test Live URL', // admin.service.testSiteURL
  listenLabel: 'Listen Address:', // admin.service.listenAddress
  listenHelp:
    'The address and port to which to bind and listen. Specifying ":8065" will bind to all network interfaces.', // admin.service.listenDescription (first sentences)
  hostWarning: (count: number) =>
    `Changing the host name stops every passkey on this server from working. ${n(count)} people will need to add a passkey again.`,
  hostConfirmTitle: 'Save and change the host name?',
  hostConfirmBody: (from: string, to: string, count: number) =>
    `The Site URL changes from ${from} to ${to}. Every passkey on this server stops working, and ${n(count)} people will need to add a passkey again. Passkey login stops working until they do.`,
  hostConfirmAction: 'Change host name',
} as const;

/**
 * Round 1's actor phrases and event times (`passkeyLoginData.admin.ts`).
 * Round 2: one actor phrase for mmctl ("@sam.ops using mmctl", item 5), the
 * token's name is a link (item 7), times carry the year and time zone
 * (item 8).
 */
export const actorsRound1 = {
  console: '@alex.admin in the System Console',
  token: 'the token "idp-monitor" (owner @sam.ops)',
  mmctl: 'mmctl, by @sam.ops',
} as const;

export const timesRound1 = {
  enabledOn: 'Dec 1 at 3:02 PM',
  disabledOn: 'Dec 1 at 6:10 PM',
  sessionsEnd: 'Dec 2 at 4:10 PM',
  setupDay: 'Nov 24 at 10:12 AM',
  emailedToday: 'Dec 1',
} as const;
