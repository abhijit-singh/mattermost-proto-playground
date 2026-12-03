import { signinCopy } from './passkeyCopy.signin';
import { SITE, SETUP_URL } from './passkeyLoginData';

/**
 * Product copy for set C ("Run it", packet passkey-login-admin), option A.
 * Mirrors `design/passkey-login-admin/copy.yaml`. Shipped strings win: the
 * comment after a string names the en.json key it reuses as is. Plain
 * strings are fine in the playground; production moves each to en.json.
 *
 * Rules: "log in" for the action, "login" / "logins" for the noun
 * (G5·C·2 polish 5: one noun rule, no "sign-in"); set B's "Passkey" button name;
 * set B's H3 words for "passkey login is on" (HC1, carryover 5), with
 * "users" for set B's "people" (G5·C·1 item 5: the System Console says
 * users). Entra ID by name everywhere (C-11; item 5). Timestamps carry the
 * year and time zone (item 8).
 * No product string uses the credential word except the shipped sidebar item
 * and the shipped reset button on mock 04, kept as shipped. Reviewer notes
 * (Q-numbers, HC references) live in `passkeyLogin.scenes.ts`, never here.
 */
const P = SITE.provider;

const n = (value: number) => value.toLocaleString('en-US');

export const adminCopy = {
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
  // Polish 5: says passkeys aren't available here, not "turned on" (which
  // reads as the admin's own login setting).
  unavailableFlag:
    'Contact Mattermost support to make passkeys available on this server.',
  goToWebServer: 'Go to Web Server',
  // Item 2: saved as on while blocked; it never turns on by itself.
  heldTitle: 'Passkey login is waiting for your confirmation',
  heldBody:
    'It was saved as on while the Site URL used http. Now that the Site URL uses HTTPS, it turns on only after you confirm.',
  heldAction: 'Review and turn on',
  enrollmentLabel: 'Enable passkey enrollment:',
  enrollmentHelp:
    'When true, users can add passkeys to their account and are invited to add one after logging in.',
  enforceLabel: 'Enforce passkey enrollment:',
  enforceHelp:
    "When true, users must add a passkey after logging in. They can't skip it.",
  loginLabel: 'Enable passkey login:',
  loginHelp:
    'When true, the login page offers "Passkey" to users who added one. Turning it off doesn\'t log out users who already logged in with a passkey: their sessions end within the passkey session length below.',
  sessionLabel: 'Passkey session length (hours):',
  sessionHelp:
    'Sessions started with a passkey end this many hours after logging in, even while in use.',
  // Q20 fallback (R3): the length is fixed, not a setting.
  sessionFixedLabel: 'Passkey session length:',
  sessionFixedValue: '24 hours',
  sessionFixedHelp:
    "Sessions started with a passkey end 24 hours after logging in, even while in use. This length can't be changed.",
  sessionError: 'Enter a whole number of at least 1.',
  // Polish 3: a session length change confirms and is recorded.
  sessionConfirmTitle: 'Save and change the passkey session length?',
  sessionConfirmBody: (from: string, to: string) =>
    `Passkey sessions started from now on end ${to} hours after logging in, instead of ${from}.`,
  sessionConfirmOpen: 'Passkey sessions already open keep their end time.',
  sessionConfirmAction: 'Change session length',
  savedSession: (hours: string) =>
    `Saved. Passkey sessions now end ${hours} hours after logging in.`,
  saveError: 'There are errors in the form above.', // admin_console_footer default (error)

  // H3 (set B) + HC1. Set B's body with "users" for "people" (item 5).
  loginIsOnTitle: signinCopy.loginIsOnTitle,
  // Polish 7: the on-state page notice's own title (the bar already says
  // "Passkey login is on").
  onNoticeTitle: 'Who can log in with a passkey',
  loginIsOnBody:
    'Users who added a passkey can log in with their fingerprint, face or screen lock.',
  bypass: `While it's on, ${P}'s policy and device checks are skipped for passkey logins.`,
  // Item 1: the worst consequence, once per surface.
  leaver: `Users disabled in ${P} but still active in Mattermost can log in with a passkey.`,

  // State line and recent changes (S10). The actor is a phrase or a link,
  // so these are lead-ins: "Turned on by" {actor} "on {when}."
  on: 'On',
  off: 'Off',
  blocked: 'Blocked',
  turnedOnBy: 'Turned on by',
  turnedOffBy: 'Turned off by',
  onWhen: (when: string) => `on ${when}.`,
  turnedOnUnknown: (when: string) =>
    `Turned on ${when}. Who turned it on isn't recorded; check the server audit log.`,
  offSince: (when: string) => `Since ${when}, set by`,
  sessionBound: (hours: number) =>
    `Passkey sessions end ${hours} hours after logging in.`,
  blockedHttp:
    'Saved as on, but blocked because the Site URL uses http. When the block clears, it stays off until you confirm it here.',
  heldLine: 'Saved as on. It stays off until you confirm it.',
  // Polish 1: a held or blocked turn-on set back to off never ran.
  heldOffLine: 'It never turned on, so no passkey sessions started.',
  // Polish 1: why the login radios are disabled while blocked.
  lockedLine:
    "It can't be turned on while passkeys aren't available on this server.",
  sessionsEndBy: (when: string) =>
    `Passkey sessions started before it was turned off end by ${when}.`,
  sessionsEndWithin: (hours: number) =>
    `Passkey sessions started before it was turned off end within ${hours} hours.`,
  // Item 7: the script's off path, by name.
  scriptOff: 'To turn it off from a script:',
  scriptOffCommand: 'mmctl config set PasskeySettings.EnableLogin false',
  recentChanges: 'Recent changes',
  // Polish 3: a session length row in Recent changes.
  changeLengthTag: (hours: number) => `${hours} hours`,
  changeLength: 'Session length set by',
  actorUnknown: 'Not recorded',

  // Actors (Q7). Item 5: one phrase for mmctl.
  actorConsole: (username: string) => `@${username} in the System Console`,
  actorTokenLead: 'the token',
  actorTokenOwner: (owner: string) => `(owner @${owner})`,
  actorMmctl: (username: string) => `@${username} using mmctl`,

  // Rule 6 support note (item 4: folded into a collapsed AdminPanel)
  supportTitle: 'Where the Passkey button may not show',
  supportBody:
    "Windows computers without Windows Hello set up. Firefox on Linux. The desktop app, when the passkey is saved in a browser other than the default one. Devices whose management policy blocks passkeys or Bluetooth, such as Managed Apple Accounts, iCloud Keychain sync turned off, Windows Hello for Business turned off, Edge or Chrome passkey policies, and Android's work-profile credential policy.",

  // S11: Coverage panel
  coverageTitle: 'Passkey coverage',
  coverageLine: (without: number, active: number) =>
    `${n(without)} of ${n(active)} active users haven't added a passkey.`,
  coverageNoneYet: (active: number) =>
    `None of the ${n(active)} active users has added a passkey yet.`,
  coverageAll: (active: number) =>
    `All ${n(active)} active users have added a passkey.`,
  lastEmailed: (when: string, count: number) =>
    `Last emailed ${when} to ${n(count)} users.`,
  // Item 3: nobody left to email inside the 7-day cool-down (Q61).
  allEmailedRecently: (again: string) =>
    `Everyone without a passkey was emailed in the last 7 days. You can email them again on ${again}.`,
  // Verify-1 item 3: one phrase, "users without a passkey", in set C.
  emailUsers: 'Email users without a passkey',
  // Verify-1 item 1: why the email action is disabled while passkeys aren't
  // available on this server (a setup link wouldn't work yet).
  emailUnavailable:
    "Passkeys aren't available on this server, so a setup link wouldn't work yet.",
  // Item 7: the label says the file holds every active user.
  downloadCsv: 'Download all users',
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
  // Polish 1: the "Has a passkey" filter when nobody has one.
  noneYetTitle: 'No passkeys yet',
  // Verify-1 item 3: the next step, the panel's email action.
  noneYetBody:
    'No active user has added a passkey. Email users without a passkey to send them a setup link.',
  noMatchTitle: 'No users match',
  noMatchBody: 'Try another name, username or email.',

  // Notify confirm and result
  notifyTitle: (count: number) => `Email ${n(count)} users without a passkey?`,
  notifyLink: `They get a link to ${SETUP_URL}.`,
  notifySkipped: (skipped: number) =>
    `${n(skipped)} users emailed in the last 7 days are skipped.`,
  sendEmail: 'Send email',
  notifySent: (count: number) => `Email sent to ${n(count)} users.`,

  // Turn on / off confirms (guest-access confirm grammar)
  confirmOnTitle: 'Save and turn on passkey login?',
  confirmOnLocked: (without: number) =>
    `${n(without)} active users haven't added a passkey and can't log in this way.`,
  confirmOnBound: (hours: number) =>
    `Passkey sessions end ${hours} hours after logging in.`,
  confirmOnAction: 'Turn on passkey login',
  confirmOffTitle: 'Save and turn off passkey login?',
  confirmOffBody: (bound: string) =>
    `Open login pages stop showing Passkey after they reload. Users logged in with a passkey stay logged in until their session ends, ${bound}. To end them sooner, revoke those users' sessions from the Users list or the API.`,
  confirmOffBoundBy: (when: string) => `by ${when} at the latest`,
  confirmOffBoundWithin: (hours: number) => `within ${hours} hours`,
  confirmOffAction: 'Turn off passkey login',
  // Polish 2: when a token turned it on and is still active.
  confirmOffTokenActive: (token: string) =>
    `The token ${token} that turned it on is still active, and its script can turn passkey login back on.`,
  savedOn: 'Saved. Passkey login is on.',
  savedOff: 'Saved. Passkey login is off.',
  // Verify-1 item 1: a session length saved in the same Save as a
  // held or blocked turn-on set back to off.
  sessionConfirmAlsoOff: 'Passkey login is also saved as off.',

  // HC3: admin-only bar
  barMessage: `${signinCopy.loginIsOnTitle}. While it's on, ${P}'s policy and device checks are skipped for passkey logins.`,
  // Verify-1 item 3: says what is reviewed when the bar shows over a channel.
  barAction: 'Review setting',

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
    `No passkeys. ${first} hasn't added one. Setup links are sent from the Passkeys page.`,
  deleteTitle: (name: string) => `Delete passkey "${name}"?`,
  deleteBody: (username: string) =>
    `@${username} can no longer log in with this passkey, and gets an email that it was removed.`,
  deleteSessions:
    "Deleting it doesn't end sessions it already started. You can revoke this user's sessions next.",
  // Item 7: after a delete, Revoke sessions is an action on this page.
  openSessionsTitle: 'Sessions this passkey started are still open',
  openSessionsBody:
    'Revoke sessions logs this user out on every device, not only the sessions started with this passkey.',
  revokeSessions: 'Revoke sessions', // admin.system_users.list.actions.menu.removeSessions
  revokeTitle: (username: string) => `Revoke Sessions for ${username}`, // revoke_user_sessions_modal.title
  revokeBody: (username: string) =>
    `This action revokes all sessions for ${username}. They will be logged out from all devices. Are you sure you want to revoke all sessions for ${username}?`, // revoke_user_sessions_modal.desc
  revokeAction: 'Revoke', // revoke_user_sessions_modal.revoke
  revokedToast: 'Sessions revoked',

  // Item 7: the token actor links to the shipped Manage tokens modal.
  tokensTitle: 'Manage Personal Access Tokens', // admin.manage_tokens.manageTokensTitle
  tokensDescription:
    'Personal access tokens function similarly to session tokens and can be used by integrations to interact with this Mattermost server. Tokens are disabled if the user is deactivated.', // admin.manage_tokens.userAccessTokensDescription (first two sentences, links as text)
  tokenDescriptionLabel: 'Token Description: ', // admin.manage_tokens.userAccessTokensNameLabel
  tokenIdLabel: 'Token ID: ', // admin.manage_tokens.userAccessTokensIdLabel
  tokenExpiry: 'Expires: ', // admin.manage_tokens.expiry
  tokenExpiryNever: 'Never', // admin.manage_tokens.expiry.never
  tokenActive: 'Active', // admin.manage_tokens.status.active
  tokenDelete: 'Delete', // admin.revoke_token_button.delete
  // Polish 2: the one line before Delete, from the Passkeys page.
  tokenDeleteNote:
    "If you delete this token, its script can't turn passkey login off. Passkey login stays as it is.",
  tokensNone: 'No personal access tokens.', // admin.manage_tokens.userAccessTokensNone
  close: 'Close', // generic.close (Modal close button)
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
    `Changing the host name stops every passkey on this server from working. ${n(count)} users will need to add a passkey again.`,
  // Item 2: an http Site URL while passkey login is saved as on.
  httpHeldHint:
    'Passkey login is saved as on. After the Site URL uses HTTPS, it stays off until you confirm it on the Passkeys page.',
  goToPasskeys: 'Go to Passkeys',
  hostConfirmTitle: 'Save and change the host name?',
  hostConfirmBody: (from: string, to: string, count: number) =>
    `The Site URL changes from ${from} to ${to}. Every passkey on this server stops working, and ${n(count)} users will need to add a passkey again. Passkey login stops working until they do.`,
  hostConfirmAction: 'Change host name',
} as const;
