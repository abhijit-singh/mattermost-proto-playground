import { SITE } from './passkeyLoginData';

/**
 * Product copy for set B ("Get in", packet passkey-login-signin), option A.
 * Mirrors `design/passkey-login-signin/copy.yaml`. Shipped strings win: the
 * comment after a string names the en.json key it reuses as is. Plain
 * strings are fine in the playground; production moves each to en.json.
 *
 * Rules (set A bindings): "Log in" for the action, "sign-in" for the noun;
 * "passkey" with the gloss "fingerprint, face or screen lock" at first
 * contact. Errors after a passkey assertion stay generic (G2 rule 5). No
 * string says attempts are limited or counted. Reviewer notes (Q-numbers,
 * assumptions) live in `passkeyLogin.scenes.ts`, never here.
 */
const P = SITE.provider;
const S = SITE.name;

/** Which client a string is shown on. */
export type SigninClient = 'web' | 'desktop' | 'ios' | 'android';

/**
 * Review item 1 (round 2): one provider name per client. Web and desktop show
 * the shipped "Entra ID" (`login.office365`); the mobile app's button says
 * "Microsoft", so every string on the mobile path says "Microsoft" too.
 */
export function providerFor(client: SigninClient): string {
  return client === 'ios' || client === 'android' ? 'Microsoft' : P;
}

/** R1 (24-hour cap from log in), shown only if Q1 and Q20 hold. */
export const SESSION_ENDS = 'tomorrow at 3:40 PM';

export const signinCopy = {
  // Login page (S1), shipped
  pageTitle: 'Log in to your account', // login.title
  pageSubtitle: 'Collaborate with your team in real-time', // login.subtitle
  cardTitleSso: 'Log in with one of the following:', // login.cardtitle.external
  cardTitle: 'Log in', // login.cardtitle
  logIn: 'Log in', // login.logIn
  loggingIn: 'Logging in…', // login.logingIn
  orLogInWith: 'or log in with', // login.or
  loginIdLabel: 'Email or Username', // login.email + login.placeholderOr + login.username
  /**
   * The shipped second field of the email + SSO form, drawn unchanged
   * (`widget.passwordInput.password`). It is the only place the credential
   * word shows, and it is not new copy: set B adds nothing to the form.
   */
  credentialField: 'Password', // widget.passwordInput.password
  /** Shipped link under the second field, unchanged (base screenshots). */
  forgotLink: 'Forgot your password?', // login.forgot
  sessionExpired: 'Your session has expired. Please log in again.', // login.session_expired
  dismiss: 'Dismiss', // compass-ui default

  /**
   * The passkey provider button on the login screens (web, desktop, mobile),
   * as in David's build (base screenshots). Carryover 1's "Log in with
   * passkey" is withdrawn for these buttons (Abhijit Singh, 2026-12-01).
   */
  passkey: 'Passkey',
  /** SB-1's primary on the system-browser page (not a login-screen button). */
  logInWithPasskey: 'Log in with passkey',

  // Mobile app login screen, shipped (base: login-mobile-base-email-microsoft.png).
  // Mobile repo unseen: its i18n keys are not checked.
  mobileServer: `${S} · ${SITE.host}`,
  mobileChange: 'Change',
  mobileSubtitle: 'Enter your login details below.',
  mobileLoginIdLabel: 'Email or username',
  /** Round 2 (item 2): the SSO-only screen's subtitle (no form). */
  mobileSubtitleSso: 'Select a login option below.',
  /** The mobile app's label for the Entra ID button (= providerFor mobile). */
  mobileProvider: providerFor('ios'),
  back: 'Back',

  // Results on the card (one notice slot)
  notLoggedInTitle: "You're not logged in yet",
  notLoggedInBody: `The passkey window closed, or this device doesn't have a passkey for ${S}.`,
  // Round 2 (item 7): the no-passkey cause is stated once, in
  // notLoggedInBody; the next step is helpBody (H1, plain, not featured).
  // Round 1's "No passkey on this device? …" line is in stash/SigninRound1.
  refusedTitle: "Couldn't log you in",
  refusedBody: (provider: string) =>
    `${S} didn't accept this passkey. Try a passkey on another device, or log in with ${provider}.`,
  timedOutTitle: 'This page timed out',
  timedOutBody: 'Nothing was sent. Try again to log in.',
  tryAgain: 'Try again', // error_modal.try_again

  // After log in (option A: toast + set A's SC-4 in Profile)
  // Compass Toast is one line; keep it short so the end time never truncates.
  // "Passkey session" carries "you logged in with a passkey"; Details opens
  // Profile → Security for the rest (set A SC-4).
  passkeySessionToast: `Passkey session ends ${SESSION_ENDS}`,
  passkeySessionToastNoTime: 'Logged in with a passkey',
  details: 'Details',

  // System-browser page, sign-in mode (SB-1)
  signInHeading: `Log in to ${S}`,
  purpose: "You'll confirm with your fingerprint, face or screen lock.",
  cancelReturn: 'Cancel and return to the app',
  waiting: 'Waiting for your device…',
  loggedInTitle: 'You are now logged in', // desktop_auth_token.complete.youAreNowLoggedIn
  desktopPrompt:
    'Click on Open Mattermost in the browser prompt to launch the desktop app', // desktop_auth_token.complete.openMattermost
  mobileReturnBody: 'Return to the app to finish logging in.',
  returnToApp: 'Return to the app',
  closeTab: "You can close this tab if the app doesn't open.",
  helpTitle: 'No passkey on this device?',
  /**
   * H1: the outage-day reading of D2. Plain, not featured. verify-1 item 2:
   * nothing on the login card or SB-1 adds a passkey, so the line points to
   * set A's path, Profile → Security once logged in ("on your computer" on
   * mobile, which has no Profile → Security, Q22). Verify-1's "add one here"
   * is in stash/SigninVerifyLeftoversRound2.
   */
  helpBody: (client: SigninClient) =>
    client === 'ios' || client === 'android'
      ? "Log in on another device that has a passkey. Once you're logged in, you can add one from Profile → Security on your computer."
      : "Log in on another device that has a passkey. Once you're logged in, you can add one in Profile → Security.",
  otherBrowser:
    'If your passkey is saved in another browser, open this page there.',
  copyLink: 'Copy link', // channel_bookmarks.copy
  linkCopied: 'Link copied', // threading.threadMenu.linkCopied

  // Desktop app hand-off (S3), shipped
  redirecting: 'Redirecting to browser...', // desktop_auth_token.polling.redirectingToBrowser
  awaitingToken: 'Authenticating in the browser, awaiting valid token.', // desktop_auth_token.polling.awaitingToken
  /**
   * The shipped bottom message, split at its <a> tag
   * (desktop_auth_token.complete.havingTrouble). G5·B·2 polish 1: shown on
   * the app's waiting state too (shipped 10 s timer). Round 2's "Not
   * working?" lead is in stash/DesktopBackLineRound2.
   */
  havingTrouble: 'Having trouble logging in?', // desktop_auth_token.complete.havingTrouble
  openInBrowser: 'Open Mattermost in your browser', // desktop_auth_token.complete.havingTrouble (<a>)
  /** Q44: beside the shipped line, only while passkey login is on. */
  backToLogIn: 'Back to log in',
  tokenExpiredTitle: 'Your sign-in timed out',
  tokenExpiredBody:
    'Open Mattermost within 3 minutes of logging in through your browser. Try again to start over.',
  /**
   * Round 2 (item 5): the passkey page after the 3-minute desktop token has
   * expired, so the browser and the app say the same thing. verify-1 item 4:
   * the same verb as its button, "Return to the app".
   */
  handoffExpiredBody: 'Return to the app to start over.',

  // Mobile app (S4)
  returnMissedTitle: "Didn't finish logging in?",
  returnMissedBody:
    "If the browser didn't bring you back, open the passkey page again.",
  openAgain: 'Open again',
  // Round 2 (item 7): its own title, not the generic refusal.
  siteMismatchTitle: "This server address doesn't match",
  siteMismatchBody: (address: string) =>
    `This app is set up for ${address}. Check the server address and try again.`,
  /** verify-1 item 3: the site-mismatch notice's action, to the connect screen. */
  changeServer: 'Change server',

  /**
   * Mobile connect screen (verify-1 item 3), shipped mobile app strings
   * RECALLED, not checked: the mobile repo is unseen (keys in comments are
   * the recalled mattermost-mobile keys). Title Case is the app's own.
   */
  connectTitle: 'Let’s Connect to a Server', // mobile.components.select_server_view.msg_connect
  connectDescription:
    "A Server is your team's communication hub accessed using a unique URL", // mobile.components.select_server_view.msg_description
  connectUrlLabel: 'Enter Server URL', // mobile.components.select_server_view.enterServerUrl
  connectNameLabel: 'Display Name', // mobile.components.select_server_view.displayName
  connectNameHelp: 'Choose a display name for your server', // mobile.components.select_server_view.displayHelp
  connect: 'Connect', // mobile.components.select_server_view.connect

  /**
   * H3: the shared "passkey login is on" words. Set B drafts them; set C
   * adopts them for the System Console and the notify email. Per carryover
   * 1 they are not a notice on the login card.
   */
  loginIsOnTitle: 'Passkey login is on',
  loginIsOnBody:
    'People who added a passkey can log in with their fingerprint, face or screen lock.',
} as const;
