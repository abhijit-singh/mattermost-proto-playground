import type { PasskeyWalkthroughSet } from './passkeyLoginWalkthrough';

/**
 * [AI DRAFT] "Get in" (set B) walkthrough steps: the outage-day primary path
 * on the web (Windows), then the desktop app's hand-off to the browser, then
 * the mobile app; then the other server layout and the states where logging
 * in with a passkey doesn't work.
 *
 * Section ids start with `get-in-`, step ids with `in-`. Focus ids are
 * stamped (`data-wt-focus`) in LoginCard (`login-options`, `login-result`),
 * ProviderErrorStandIn (`provider-error-panel`), OsPasskeySheet
 * (`os-passkey-sheet`, the dialog inside the stand-in), ToastHost
 * (`passkey-session-toast`, passed by the three set B scenes), SignInPage
 * (`signin-actions`, `signin-return`, `signin-other-browser`),
 * BrowserPromptStandIn (`browser-prompt`), DesktopAuthScreen
 * (`desktop-auth-bottom`), MobileLoginScreen (`login-options`,
 * `mobile-login-notice`) and MobileConnectScreen (`mobile-connect-form`).
 */
export const getInWalkthrough: PasskeyWalkthroughSet = {
  sections: [
    { id: 'get-in-overview', label: 'Get in: overview' },
    { id: 'get-in-web', label: 'Get in: web' },
    { id: 'get-in-desktop', label: 'Get in: desktop app' },
    { id: 'get-in-mobile', label: 'Get in: mobile app' },
    {
      id: 'get-in-recovery',
      label: "Get in: other servers, and when it doesn't work",
    },
  ],
  steps: [
    {
      id: 'in-intro',
      section: 'get-in-overview',
      title: 'Log in with a passkey.',
      lead: '[AI DRAFT] Someone who added a passkey can log in with it from the usual log in page. Passkey sits next to Entra ID. Their fingerprint, face or screen lock does the rest.',
      bullets: [
        'First, the main path on a Windows laptop in the browser: Passkey beside Entra ID, then Windows Hello.',
        'Then the same log in from the desktop app, which finishes in the browser, and from the mobile app.',
        'Last, the other kind of log in page, and what each failure says and offers next.',
      ],
      scene: 'login-web',
      sceneState: { state: 'sso-only', platform: 'windows' },
    },
    {
      id: 'in-web-sso-only',
      section: 'get-in-web',
      title: 'Passkey, beside Entra ID',
      lead: 'On a server that uses single sign-on only, the shipped page says "Log in with one of the following:" and lists the providers. While passkey login is on, Passkey is one more button in that list, under Entra ID.',
      lookFor: [
        'Entra ID and Passkey, stacked, both outlined',
        'The key icon on Passkey',
      ],
      bullets: [
        'Nothing else on the page changes. The page, the card and Entra ID are as they ship today.',
        'Screen readers hear what Passkey will ask for: "You\'ll confirm with your fingerprint, face or screen lock."',
      ],
      scene: 'login-web',
      sceneState: { state: 'sso-only', platform: 'windows' },
      focus: {
        id: 'login-options',
        note: {
          title: 'One more way to log in',
          points: ['A peer of Entra ID, in the same list.'],
        },
      },
    },
    {
      id: 'in-web-entra-error',
      section: 'get-in-web',
      title: 'Entra ID first, and it fails',
      lead: "Most people press the button they always press. Entra ID opens Microsoft's page, which says sign-in isn't available. That page is Microsoft's, not Mattermost's.",
      bullets: ["The browser's Back arrow returns to the same log in page."],
      scene: 'login-web',
      sceneState: { state: 'entra-error', platform: 'windows' },
      focus: {
        id: 'provider-error-panel',
        note: {
          title: 'Out of our hands',
          points: ["The way back is the browser's own Back."],
        },
      },
    },
    {
      id: 'in-web-back',
      section: 'get-in-web',
      title: 'Back on the log in page',
      lead: 'Back lands on the same card. The session has ended, so the shipped warning says "Your session has expired. Please log in again." Passkey is still there, under Entra ID.',
      lookFor: [
        'The session-expired warning above the providers',
        'Passkey under Entra ID',
      ],
      bullets: [
        'The page reads whether passkey login is on each time it loads, so a bookmark opened on the day shows Passkey.',
      ],
      scene: 'login-web',
      sceneState: { state: 'session-expired', platform: 'windows' },
      focus: { id: 'login-options' },
    },
    {
      id: 'in-web-waiting',
      section: 'get-in-web',
      title: 'Passkey opens Windows Hello',
      lead: 'Passkey opens the computer\'s own passkey dialog: Windows Security, "Making sure it\'s you", with the Windows Hello PIN, face or fingerprint. On the card, Passkey shows "Logging in…" with a spinner.',
      lookFor: ['The site and account the dialog names', 'OK and Cancel'],
      bullets: [
        'On a Mac, the same step is the "Sign In" sheet with Touch ID.',
        'Cancel or Escape returns to the card with a message that says what to do next.',
      ],
      scene: 'login-web',
      sceneState: { state: 'waiting', platform: 'windows' },
      focus: {
        id: 'os-passkey-sheet',
        note: {
          title: "The computer's own prompt",
          points: ['Mattermost never sees the fingerprint, face or PIN.'],
        },
      },
    },
    {
      id: 'in-web-success',
      section: 'get-in-web',
      title: 'In, and told how',
      lead: 'After Windows Hello, the person is in Mattermost. A message says "Passkey session ends tomorrow at 3:40 PM" with Details.',
      lookFor: ['The message, and Details'],
      bullets: [
        'The message stays until it is dismissed, so nobody loses Details to a timer.',
        "Details opens Profile → Security, which says what a passkey session can and can't do.",
        'There is no extra step and no setup prompt after a passkey log in.',
      ],
      scene: 'login-web',
      sceneState: { state: 'success', platform: 'windows' },
      focus: {
        id: 'passkey-session-toast',
        notePlacement: 'above',
        note: {
          title: 'A passkey session',
          points: ['It says so, and when it ends.'],
        },
      },
    },
    {
      id: 'in-desktop-handoff',
      section: 'get-in-desktop',
      title: 'Desktop app: finish in the browser',
      lead: 'The desktop app shows the same log in page. Passkey switches the app to the shipped "Redirecting to browser..." screen and opens a Mattermost page in the default browser beside it.',
      lookFor: [
        '"Log in to Mattermost" in the browser',
        'Log in with passkey, and Cancel and return to the app',
      ],
      bullets: [
        'Windows Hello opens only when the person presses Log in with passkey. It never starts by itself.',
        'The page repeats the fingerprint, face or screen lock line, and "No passkey on this device?" opens on request.',
      ],
      scene: 'login-desktop',
      sceneState: { state: 'redirecting', platform: 'windows' },
      focus: {
        id: 'signin-actions',
        note: {
          title: 'One press in the browser',
          points: ['Then Windows Hello, as on the web.'],
        },
      },
    },
    {
      id: 'in-desktop-open',
      section: 'get-in-desktop',
      title: 'Open Mattermost',
      lead: 'After Windows Hello, the browser page says "You are now logged in" and the browser asks to open Mattermost, as it does for single sign-on in the desktop app today.',
      bullets: [
        'If the prompt is dismissed, Return to the app stays on the page.',
        'The app must be opened within 3 minutes. After that, both the app and the page say "Your sign-in timed out", and Try again starts over in one step.',
      ],
      scene: 'login-desktop',
      sceneState: { state: 'browser-success', platform: 'windows' },
      focus: { id: 'browser-prompt' },
    },
    {
      id: 'in-desktop-app',
      section: 'get-in-desktop',
      title: 'Back in the app',
      lead: 'The desktop app opens on Mattermost with the same message as the web: "Passkey session ends …" and Details.',
      scene: 'login-desktop',
      sceneState: { state: 'app-success', platform: 'windows' },
      focus: { id: 'passkey-session-toast', notePlacement: 'above' },
    },
    {
      id: 'in-desktop-back',
      section: 'get-in-desktop',
      title: 'A way back after Entra ID fails',
      lead: 'When Entra ID fails in the browser, the app is left waiting. Its bottom line is the shipped "Having trouble logging in? Open Mattermost in your browser", and while passkey login is on, Back to log in sits beside it.',
      lookFor: [
        'Back to log in, beside the shipped line',
        'Click the app window to bring it in front of the browser',
      ],
      bullets: [
        "Back to log in returns to the app's log in page, where Passkey is.",
        'On a passkey hand-off the same line appears after 10 seconds, as the shipped line does.',
      ],
      scene: 'login-desktop',
      sceneState: { state: 'entra-failed', platform: 'windows' },
      focus: {
        id: 'desktop-auth-bottom',
        notePlacement: 'below',
        note: {
          title: 'Not stuck waiting',
          points: ['One link back to the log in page.'],
        },
      },
    },
    {
      id: 'in-mobile-login',
      section: 'get-in-mobile',
      title: 'Mobile app: Passkey under Microsoft',
      lead: 'On the phone, the app\'s log in screen lists Microsoft and, under it, Passkey, both full width. The app calls Entra ID "Microsoft", so every message on the phone does too.',
      lookFor: ['Microsoft, then Passkey', 'The server line and Change'],
      bullets: [
        'With one sign-in provider, the app usually goes straight to Microsoft. While passkey login is on, it shows this screen instead.',
        'Passkey is in view without scrolling, even on a small phone.',
      ],
      scene: 'login-mobile',
      sceneState: { state: 'login', platform: 'ios' },
      focus: { id: 'login-options' },
    },
    {
      id: 'in-mobile-browser',
      section: 'get-in-mobile',
      title: 'The sign-in browser',
      lead: "Passkey opens the phone's sign-in browser over the app with the same Mattermost page as the desktop app. One tap on Log in with passkey starts it.",
      lookFor: ['"Log in to Mattermost"', 'Log in with passkey'],
      bullets: [
        'The page names the site and server, because the sign-in browser may hide the address.',
        'Cancel and return to the app goes back to the log in screen.',
      ],
      scene: 'login-mobile',
      sceneState: { state: 'browser-ready', platform: 'ios' },
      focus: { id: 'signin-actions' },
    },
    {
      id: 'in-mobile-face-id',
      section: 'get-in-mobile',
      title: 'Face ID',
      lead: 'The phone asks for Face ID (on Android, the screen lock). The page underneath says "Waiting for your device…".',
      scene: 'login-mobile',
      sceneState: { state: 'browser-waiting', platform: 'ios' },
      focus: { id: 'os-passkey-sheet', emphasis: 'lightbox' },
    },
    {
      id: 'in-mobile-return',
      section: 'get-in-mobile',
      title: 'Return to the app',
      lead: 'The page says "You are now logged in" and "Return to the app to finish logging in." Return to the app is a button the person can always see.',
      bullets: [
        'On Android the automatic return can be missed, so the button never goes away.',
      ],
      scene: 'login-mobile',
      sceneState: { state: 'browser-success', platform: 'ios' },
      focus: { id: 'signin-return' },
    },
    {
      id: 'in-mobile-app',
      section: 'get-in-mobile',
      title: 'In the app',
      lead: 'The app opens on the team with the same words as the web: "Passkey session ends …".',
      bullets: [
        'The app has no Profile → Security, so the message has no Details.',
      ],
      scene: 'login-mobile',
      sceneState: { state: 'app-success', platform: 'ios' },
    },
    {
      id: 'in-email-sso',
      section: 'get-in-recovery',
      title: 'Servers with email and single sign-on',
      lead: 'On a server that also takes an email or username, the shipped form comes first, with Log in as the one main button. Under "or log in with", Passkey sits beside Entra ID in the provider row.',
      lookFor: ['Entra ID and Passkey, side by side'],
      bullets: [
        'While waiting, "Logging in…" shows on the form\'s Log in button, and the form waits too.',
        "A login ID typed before choosing Passkey stays in the field if the passkey doesn't work.",
      ],
      scene: 'login-web',
      sceneState: { state: 'email-sso', platform: 'windows' },
      focus: { id: 'login-options' },
    },
    {
      id: 'in-not-logged-in',
      section: 'get-in-recovery',
      title: 'No passkey here',
      lead: 'If the dialog is closed, or this device has no passkey, the card says "You\'re not logged in yet" and gives the cause once.',
      lookFor: [
        'Another device that has a passkey',
        'Profile → Security, once logged in',
        'The line about a passkey saved in another browser',
      ],
      bullets: [
        'Try again is offered, but not as the main action: it fails the same way when the passkey is on another device.',
        'Keyboard focus moves to the message, so it is read out.',
      ],
      scene: 'login-web',
      sceneState: { state: 'not-logged-in', platform: 'windows' },
      focus: {
        id: 'login-result',
        note: {
          title: 'The cause, then where to go',
          points: ['Another device first. Try again second.'],
        },
      },
    },
    {
      id: 'in-desktop-other-browser',
      section: 'get-in-recovery',
      title: 'Passkey saved in another browser',
      lead: 'In the desktop app, the default browser may not hold the passkey. The page says so and offers Copy link, to open the same page in the browser that does.',
      lookFor: ['Copy link and Try again, side by side'],
      bullets: ['Return to the app leads. Copy link and Try again are equal.'],
      scene: 'login-desktop',
      sceneState: { state: 'browser-not-logged-in', platform: 'windows' },
      focus: { id: 'signin-other-browser' },
    },
    {
      id: 'in-refused',
      section: 'get-in-recovery',
      title: "Couldn't log you in",
      lead: 'When the server refuses the passkey, for any reason, the card shows one message: "Couldn\'t log you in." It suggests a passkey on another device, or Entra ID.',
      bullets: [
        'It never names the account or says why, so it tells nobody whether an account exists.',
        'There is no Try again: the same passkey would be refused again.',
      ],
      scene: 'login-web',
      sceneState: { state: 'refused', platform: 'windows' },
      focus: { id: 'login-result' },
    },
    {
      id: 'in-timed-out',
      section: 'get-in-recovery',
      title: 'This page timed out',
      lead: 'If the page waits too long before the passkey is used, the card says "This page timed out" and "Nothing was sent." Try again starts over in one step.',
      scene: 'login-web',
      sceneState: { state: 'timed-out', platform: 'windows' },
      focus: { id: 'login-result' },
    },
    {
      id: 'in-hidden',
      section: 'get-in-recovery',
      title: "Where passkeys aren't available",
      lead: "When passkey login is off, or this browser can't use passkeys, there is no Passkey button. The card is the shipped card.",
      bullets: [
        "The page doesn't explain the missing button. Any explanation would itself be a passkey option.",
      ],
      scene: 'login-web',
      sceneState: { state: 'hidden', platform: 'windows' },
      focus: { id: 'login-options' },
    },
    {
      id: 'in-mobile-return-missed',
      section: 'get-in-recovery',
      title: "Didn't finish logging in?",
      lead: 'On Android, the browser may not bring the person back to the app. Back in the app with no result, the log in screen says "Didn\'t finish logging in?" and Open again reopens the passkey page in one tap.',
      scene: 'login-mobile',
      sceneState: { state: 'return-missed', platform: 'android' },
      focus: { id: 'mobile-login-notice' },
    },
    {
      id: 'in-mobile-site-mismatch',
      section: 'get-in-recovery',
      title: "This server address doesn't match",
      lead: 'If the app is set up for a different server address than the page that logged in, it refuses and says so: "This server address doesn\'t match." It names the server, not an account.',
      lookFor: ['Change server'],
      scene: 'login-mobile',
      sceneState: { state: 'site-mismatch', platform: 'ios' },
      focus: { id: 'mobile-login-notice' },
    },
    {
      id: 'in-mobile-connect',
      section: 'get-in-recovery',
      title: 'Check the server, then connect',
      lead: "Change server opens the app's server screen with the address filled in. Connect returns to the log in screen, where Passkey is.",
      bullets: [
        'Back and Change on the log in screen open the same server screen.',
      ],
      scene: 'login-mobile',
      sceneState: { state: 'connect', platform: 'ios' },
      focus: { id: 'mobile-connect-form' },
    },
  ],
};
