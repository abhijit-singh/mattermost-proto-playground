import { SETUP_URL, SITE } from './passkeyLoginData';

/**
 * Product copy for set A. Mirrors `design/passkey-login-setup/copy.yaml`
 * (keys, sources, reused en.json ids). Plain strings are fine in the
 * playground; production moves each to en.json.
 *
 * Rules: "Log in" for the action, "sign-in" for the noun; "passkey" with the
 * gloss "fingerprint, face or screen lock" at first contact.
 */
const P = SITE.provider;

export type DeviceWord = 'computer' | 'phone' | 'tablet';

export const copy = {
  // Shared
  skipForNow: 'Skip for now', // cloud_preview_modal.skip
  addPasskey: 'Add passkey',
  tryAgain: 'Try again', // error_modal.try_again
  cancel: 'Cancel', // generic_modal.cancel
  done: 'Done', // generic.done
  close: 'Close', // user.settings.general.close
  copyLink: 'Copy link', // channel_bookmarks.copy
  linkCopied: 'Link copied', // threading.threadMenu.linkCopied
  logOut: 'Log out', // userAccountMenu.logoutMenuItem.label
  waiting: 'Waiting for your device…',
  ready: 'Ready',
  notYet: 'Not yet',
  alreadyHave: 'I already have a passkey',
  /**
   * The page's exit: the destination is the server's site name, as in the
   * page header. The modal's exit is `done` (it already sits over the app).
   */
  // Shipped pattern for leaving a standalone page for the app:
  // `error.generic.siteLink` / `backstage_navbar.backToMattermost`, "Back to {siteName}".
  goToApp: `Back to ${SITE.name}`,

  // Prompt (mobile native prompt)
  promptHeading: (d: DeviceWord) => `Add a passkey on this ${d}`,
  promptBody: (d: DeviceWord) =>
    `A passkey lets you log in with your fingerprint, face or screen lock. It's saved on this ${d}, so add one on each device you use.`,

  // Setup page (/passkeys/setup)
  setupTitle: 'Set up passkeys',
  setupPurpose: "Add a passkey on each device you'd use to log in.",
  step1Title: 'This computer',
  step1PhoneTitle: 'This phone',
  step2Title: 'Your phone',
  step2Later: 'After this computer, add a passkey on your phone.',
  skippedTag: 'Skipped',
  notSupportedTag: "Can't add here",
  computerReady: 'This computer can log you in.',
  phoneReadyHere: 'This phone can log you in from its web browser.',
  /**
   * The one statement about the app, used on the laptop's step 2 and on the
   * phone's result (fix 3). It does not say whether the app can use the
   * browser's passkey (A-5 is unverified).
   */
  appNextLogin:
    'The Mattermost app may ask you to add a passkey the next time you log in to it. If it does, add one there too.',
  skipCost:
    "Without a passkey, you can't log in with your fingerprint, face or screen lock.",
  // Step-level: skips step 1 and goes to the phone step. Worded apart from the
  // page-level "Skip for now" (leave the page) so the two don't read as one.
  skipThisDevice: 'Use my phone instead',
  skippedThisDevice:
    'Skipped on this computer. You can add one later in Profile → Security.',
  scanTitle: "Scan this code with your phone's camera",
  orGoTo: (url = SETUP_URL) => `Or go to ${url} on your phone.`,
  scanHelp:
    "You'll log in on your phone, then add a passkey there. This code doesn't log you in.",
  qrAlt: `QR code that opens ${SETUP_URL}`,
  appPathTitle: 'Already logged in to the Mattermost app?',
  appPathBody: 'Scan the code anyway.',
  waitingForPhone: 'Waiting for a passkey from your phone…',
  step2NotYet: "Your phone can't log you in yet. Add a passkey there too.",
  setUpPhone: 'Set up your phone',
  phonePasskeyAdded: (name: string) =>
    `Added from your phone: ${name} · just now`,
  otherPasskeyTitle: 'A passkey was added on another device',
  otherPasskeyBody: (name: string) =>
    `${name} was added just now, but not from your phone. Your phone still needs its own passkey, so scan the code with your phone.`,
  // A way out if the person didn't add it (G5·A·4 polish 7; IA-5). The
  // question ends the notice; its action opens Profile → Security
  // (verify-2 leftover 3). The earlier text-only line is under `stashed:`.
  otherPasskeyNotYou: "Didn't add it?",
  deleteInProfile: 'Delete in Profile → Security',
  // The finished state says where passkeys live afterwards (polish 5).
  finishedWhere: 'You can see and manage your passkeys in Profile → Security.',
  // Toast after the setup modal is skipped (Skip for now, ×, Escape or a
  // backdrop click): where to add one later (polish 5).
  // Nothing done yet. Type `info`: a skip is not a success (verify-2).
  addLaterToast: 'You can add a passkey later in Profile → Security.',
  // Step 1 is Ready and the phone isn't (verify-2 leftover 2).
  phoneLaterToast: 'You can set up your phone later from Profile → Security.',
  yourPasskeys: 'Your passkeys',
  addedOn: (date: string) => `Added ${date}`,
  finishInBrowser: 'Finish in your browser',
  finishInBrowserBody:
    'Your browser opened to add the passkey. Come back here when it says the passkey was added.',
  openBrowserAgain: 'Open browser again',

  // Recent sign-in (tech spec §2.3)
  recentTitle: 'Log in again to add a passkey',
  recentBody: `For your security, you can add a passkey only soon after logging in with ${P}. Log in again and you'll come back here.`,
  recentAction: 'Log out and log in again',
  recentInlineBody: `For your security, you can add a passkey only soon after logging in with ${P}.`,
  recentInlineAction: `Log in with ${P}`,

  // Couldn't add (SC-5)
  notAddedTitle: 'Passkey not added',
  notAddedBody: 'Try again, or add one on another device.',
  notAddedPolicy:
    "If your device said passkeys aren't allowed, ask your IT team.",
  notSupported: "This browser can't add passkeys. Add one on another device.",

  // Limit (SC-6)
  limit:
    'You have 10 passkeys, the most allowed. Delete one you no longer use to add another.',
  limitTitle: 'You have the most passkeys allowed',
  managePasskeys: 'Manage passkeys',
  limitMobile: 'Delete one in Profile → Security on your computer.',

  // Already registered (Q2)
  alreadyTitle: (d: DeviceWord) => `This ${d} already has a passkey`,
  alreadyBody: `You can use it to log in to ${SITE.name}.`,

  // Restriction (SC-4)
  restrictionTitle: 'You logged in with a passkey',
  restrictionBody: `You can't add passkeys or change your sign-in method right now. Log out, then log in with ${P} to make these changes.`,
  restriction24h: 'This session ends within 24 hours.',

  // System-browser enrollment page (SC-1)
  accountSlot: (name: string) => `Adding a passkey for ${name}`,
  purpose: "You'll confirm with your fingerprint, face or screen lock.",
  cancelReturn: 'Cancel and return to the app',
  addedTitle: 'Passkey added',
  addedBody: (name: string) => `${name} can now log you in to ${SITE.name}.`,
  // The one-time ticket is "this setup page"; "link" stays for the
  // permanent /passkeys/setup address (round 3 polish 4).
  expiredTitle: 'This setup page has expired',
  expiredBody:
    'For your security, this page works only for a short time. Try again to add your passkey.',
  errorTitle: 'Something went wrong', // desktop_auth_token.tsx:193
  errorBody: 'Try again, or return to the app and start over.',
  returnToApp: 'Return to the app',
  closeTab: "You can close this tab if the app doesn't open.",
  desktopPrompt:
    'Click on Open Mattermost in the browser prompt to launch the desktop app', // desktop_auth_token.complete.openMattermost
  helpTitle: 'Where are passkeys saved?',
  helpBody:
    "Your device's passkey manager saves it, such as Windows Hello, iCloud Keychain or your Google account. Some sync to your other devices that use the same account.",

  // Phone browser log in (set B owns the login page; minimal here)
  phoneLoginTitle: 'Log in', // login.logIn
  phoneLoginHint: "After you log in, you'll come back here to set up passkeys.",

  // Mobile in-app success
  phoneNowReady: 'This phone can now log you in',
  nextComputer: 'Next: your computer',
  nextComputerBody: `On your computer, go to ${SETUP_URL}.`,

  // Profile → Security (S8)
  profileTitle: 'Profile', // user.settings.modal.title
  signInMethodTitle: 'Sign-in Method', // user.settings.security.method
  oneSignIn:
    'You may only have one sign-in method at a time. Switching sign-in method will send an email notifying you if the change was successful.', // user.settings.security.oneSignin
  passkeysTitle: 'Passkeys',
  passkeysDescription:
    "Log in with your fingerprint, face or screen lock. Passkeys are an extra way to log in. They don't change your sign-in method.",
  passkeysSummary: (n: number) =>
    n === 0
      ? 'No passkeys yet'
      : `${n} passkey${n === 1 ? '' : 's'} · last added today`,
  edit: 'Edit', // setting_item_min.edit
  editPasskeysLabel: 'Edit passkeys',
  neverUsed: 'Never used',
  lastUsed: (date: string) => `Last used ${date}`,
  thisDevice: 'This device',
  profileSettingsTab: 'Profile Settings', // user.settings.modal.profile
  securityTab: 'Security', // user.settings.modal.security
  addOnThisDevice: 'Add a passkey on this device',
  // Shown when a row is tagged "This device": Add steps down (verify-2).
  thisDeviceHasOne:
    'This device already has a passkey. Add another only if that one stops working.',
  setUpAnother: 'Set up another device',
  emptyList:
    "No passkeys yet. Add one on each device you use to log in.",
  delete: 'Delete', // user.settings.tokens.delete
  deleteLabel: (name: string) => `Delete ${name}`,
  rename: 'Rename', // rename_category_modal.rename
  renameLabel: (name: string) => `Rename ${name}`,
  nameLabel: 'Passkey name',
  nameRequired: 'Enter a name.',
  save: 'Save', // generic_btn.save
  renamedToast: 'Passkey renamed',

  // Profile: OS sheet closed or blocked (SC-5 in Profile)
  blockedTitle: 'Passkeys are blocked on this device',
  blockedBody:
    "Your organization's settings don't allow passkeys here. Add one on another device, or ask your IT team.",

  // Delete confirm (SC-3)
  deleteTitle: 'Delete passkey?',
  deleteBody: (name: string) =>
    `You won't be able to log in with "${name}" anymore. This can't be undone.`,
  deleteLast:
    "This is your only passkey. Without it, you can't log in with a passkey.",
  deleteThisDevice: "This computer won't be able to log you in with a passkey.",
  deleteAction: 'Delete passkey',
  deletedToast: 'Passkey deleted',
  addedToast: 'Passkey added',

  // Email (SC-2)
  emailSubject: `[${SITE.name}] A passkey was added to your account`,
  emailTitle: 'Passkey added to your account',
  emailBody: (name: string) =>
    `A passkey named "${name}" was added to your account on https://${SITE.host} on November 26, 2026 at 9:42 AM. You can use it to log in with your fingerprint, face or screen lock on the device that saved it.`,
  emailSecurity:
    "If you didn't add this passkey, delete it in Profile → Security and tell your system administrator.",
  emailButton: 'Set up your devices',
  emailRemovedSubject: `[${SITE.name}] A passkey was removed from your account`,
  emailRemovedTitle: 'Passkey removed from your account',
  emailRemovedBody: (name: string) =>
    `A passkey named "${name}" was removed from your account on https://${SITE.host} on November 26, 2026 at 10:05 AM. It can no longer log you in.`,
  emailRemovedSecurity:
    "If you didn't remove this passkey, tell your system administrator.",
} as const;
