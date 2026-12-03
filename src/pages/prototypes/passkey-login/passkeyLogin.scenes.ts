/**
 * Scene registry for the shared passkey-login prototype.
 *
 * Three problem sets share one prototype:
 * - "Get ready" (set A, packet passkey-login-setup): enroll and manage passkeys.
 * - "Get in" (set B, packet passkey-login-signin): log in with a passkey.
 * - "Run it" (set C, packet passkey-login-admin): System Console.
 *
 * Sets B and C append their scenes to `SCENES` (and their components to
 * `scenes/index.ts`), and flip `disabled` on their set. Scene and state notes
 * are reviewer aids: they render in the review bar outside the product UI,
 * never inside it.
 */

export type SetId = 'get-ready' | 'get-in' | 'run-it';

/** Phone platforms (set A and set B mobile scenes). */
export type MobilePlatform = 'ios' | 'android';
/** Computer platforms (set B web and desktop scenes: the OS passkey dialog). */
export type ComputerPlatform = 'windows' | 'macos';
export type Platform = MobilePlatform | ComputerPlatform;

export interface PrototypeSet {
  id: SetId;
  label: string;
  disabled?: boolean;
}

export interface PrototypeState {
  id: string;
  label: string;
  /** Reviewer note: open questions, variants, owner. Never shown in product UI. */
  note?: string;
  /** A reviewer-only control that simulates something outside this screen. */
  simulate?: { label: string; to: string };
}

export interface PrototypeScene {
  id: string;
  set: SetId;
  label: string;
  /** Reviewer description of the scene (where it lives, which client). */
  description: string;
  /** When set, the review bar shows a platform switch. */
  platforms?: Platform[];
  states: PrototypeState[];
}

export const SETS: PrototypeSet[] = [
  { id: 'get-ready', label: 'Get ready' },
  { id: 'get-in', label: 'Get in' },
  { id: 'run-it', label: 'Run it' },
];

export const PLATFORMS: { id: Platform; label: string }[] = [
  { id: 'ios', label: 'iOS' },
  { id: 'android', label: 'Android' },
  { id: 'windows', label: 'Windows' },
  { id: 'macos', label: 'macOS' },
];

export function isMobilePlatform(p: string | null): p is MobilePlatform {
  return p === 'ios' || p === 'android';
}

export function isComputerPlatform(p: string | null): p is ComputerPlatform {
  return p === 'windows' || p === 'macos';
}

const GET_READY_SCENES: PrototypeScene[] = [
  {
    id: 'web-setup',
    set: 'get-ready',
    label: 'Web setup',
    description:
      'Hybrid (G7·A notes): modal over the app; option C entry + option B steps. Web, right after log in (after MFA and terms), on a Windows laptop in Edge: the person is in Mattermost and "Set up passkeys" opens as a Compass modal holding the setup page\'s two steps. The exit is in the modal footer, pinned while the body scrolls: Skip for now (with the skip-cost line beside it) or Done (G5·A·4 polish 1, 5). Skip for now, Escape, the close button and a backdrop click all skip, and an info toast names what is missing: "You can add a passkey later in Profile → Security." when nothing is done, "You can set up your phone later from Profile → Security." once step 1 is Ready (polish 3, 5; verify-2 leftover 2). The toast is announced through a status region that is mounted before the message arrives. Per frame A-9 the modal never shows in a passkey session or on a device that can\'t create passkeys: those ids render the app with no modal, and the page versions are on setup-page (polish 2). The full-page interstitial and the round-4 body footer are stashed (stash/README.md).',
    states: [
      {
        id: 'start',
        label: 'Start (no passkeys yet)',
        note: 'Empty state: nothing enrolled. One "Skip for now", in the modal footer with what skipping costs beside it; Escape, the close button and a backdrop click skip too, then an info toast points to Profile → Security (G5·A·4 polish 1, 3, 5; verify-2 leftover 2). No "don\'t ask again" (G2 rule 1). Step 1 also offers "Use my phone instead" before a first attempt.',
      },
      {
        id: 'waiting',
        label: 'Waiting for device',
        note: 'Loading: the OS sheet is up (stand-in). aria-live announces "Waiting for your device…".',
      },
      {
        id: 'computer-ready',
        label: 'Step 1 ready, step 2 next',
        note: 'Step 2 owns the primary ("Set up your phone"); the footer\'s "Done" is tertiary until step 2 is Ready (round 3, fix 5). In the modal, "Your passkeys" waits until both steps are Ready (G5·A·4 polish 6). Skipping from here (or from phone-code) shows the phone toast: "You can set up your phone later from Profile → Security." (verify-2 leftover 2).',
      },
      {
        id: 'phone-code',
        label: 'Step 2: code for the phone',
        simulate: {
          label: 'Simulate: phone adds a passkey',
          to: 'phone-ready',
        },
        note: 'Step 1 is a one-line Ready row; the waiting notice sits right under the QR and short link; "Already logged in to the Mattermost app?" is a closed disclosure (G5·A·4 polish 6). Use "Simulate: phone adds a passkey" for the live confirmation. Needs David Q33 (poll the list or a websocket event within ~10 s).',
      },
      {
        id: 'other-passkey',
        label: 'Step 2: passkey from another device',
        simulate: {
          label: 'Simulate: phone adds a passkey',
          to: 'phone-ready',
        },
        note: 'A new passkey arrived that did not come through the setup link in phone mode, so step 2 stays Not yet and says what was seen (fix 4). The notice ends "Didn\'t add it?" with a "Delete in Profile → Security" action that opens Profile → Security with that passkey listed (profile-security other-passkey; G5·A·4 polish 7, IA-5, verify-2 leftover 3). Needs the server to mark passkeys added from /passkeys/setup in phone mode (new ask, with Q33).',
      },
      {
        id: 'phone-ready',
        label: 'Both devices ready',
        note: 'Ready only for a passkey added from the phone through the setup link (fix 4); the line names it. "Done" is the primary in the footer; "Your passkeys" shows with "You can see and manage your passkeys in Profile → Security." (G5·A·4 polish 5), so the toast is never the only pointer. Closing from here shows no toast: nothing is missing (verify-2 leftover 2). Needs Q33 and the phone-mode marker; the device type is still read from the name (A-8, Q16).',
      },
      {
        id: 'not-added',
        label: "Can't create / blocked",
        note: 'SC-5: cancel and policy block look the same to the page (NotAllowedError). Step 1 offers only Try again: step 2 is already open, and the one "Skip for now" stays in the footer (round 3 polish 1). Page version: setup-page not-added.',
      },
      {
        id: 'skipped-device',
        label: 'Skipped this device',
        note: 'After "Use my phone instead" (start, before a first attempt): step 2 still sends the user to the phone (round 3 polish 1).',
      },
      {
        id: 'not-supported',
        label: 'Not supported here (no prompt)',
        note: "Prompt not shown: device can't create passkeys (A-9). The app shows with no modal. The page's version is setup-page not-supported (G5·A·4 polish 2). Kept so old links work.",
      },
      {
        id: 'recent-sign-in',
        label: 'Recent sign-in limit',
        note: 'Q25 lets the modal check the 10-minute window before the OS sheet. "Log out and log in again" returns here via redirect_to. Page version: setup-page recent-sign-in.',
      },
      {
        id: 'recent-sign-in-inline',
        label: 'Recent sign-in (inline option)',
        note: 'Option only (G2 rule 2): inline re-authentication with the provider, pending David Q4.',
      },
      {
        id: 'limit',
        label: 'Limit of 10',
        note: 'SC-6. "Manage passkeys" opens Profile → Security. Page version: setup-page limit.',
      },
      {
        id: 'already-registered',
        label: 'Already registered',
        note: 'Treated as success, pending David Q2.',
      },
      {
        id: 'restriction',
        label: 'Passkey session (no prompt)',
        note: "Prompt not shown: passkey session (A-9). The app shows with no modal. The page's version is setup-page restriction (G5·A·4 polish 2). Kept so old links work.",
      },
      {
        id: 'restriction-24h',
        label: 'Passkey session, 24 h (no prompt)',
        note: 'Prompt not shown: passkey session (A-9). Page version: setup-page restriction-24h (David Q20).',
      },
    ],
  },
  {
    id: 'setup-page',
    set: 'get-ready',
    label: 'Setup page',
    description:
      'The page the phone, notify email and Profile open: /passkeys/setup as a page in the browser (computer). Same steps as the modal. The person chose to come, so there is no "Skip for now"; the exit is "Back to Mattermost". Profile\'s "Set up another device" and the email buttons open it; the phone opening the same address is the phone-browser scene. It holds the states a link can reach and the modal never shows (A-9): not supported and passkey session (G5·A·4 polish 2).',
    states: [
      {
        id: 'start',
        label: 'Start (from email or Profile)',
        note: 'Reached from the admin\'s notify email (set C), the "Passkey added" email, or Profile with no passkey on this computer. Add passkey plays through in the scene (Windows Hello stand-in, then step 1 Ready); the web-setup scene holds every step-1 state.',
      },
      {
        id: 'phone-code',
        label: 'Step 2: code for the phone',
        simulate: {
          label: 'Simulate: phone adds a passkey',
          to: 'phone-ready',
        },
        note: 'Where Profile\'s "Set up another device" lands when this computer already has a passkey: step 1 Ready, the QR and short link shown. Needs David Q33 for the live update.',
      },
      {
        id: 'phone-ready',
        label: 'Both devices ready',
        note: 'Back to Mattermost becomes the primary. "Your passkeys" says where passkeys live: Profile → Security.',
      },
      {
        id: 'not-added',
        label: "Can't create / blocked",
        note: 'SC-5 on the page: Try again, the IT-team line, step 2 open (G5·A·4 polish 2).',
      },
      {
        id: 'recent-sign-in',
        label: 'Recent sign-in limit',
        note: 'Q25. "Log out and log in again" returns to /passkeys/setup via redirect_to (G5·A·4 polish 2).',
      },
      {
        id: 'limit',
        label: 'Limit of 10',
        note: 'SC-6. "Manage passkeys" opens Profile → Security (G5·A·4 polish 2).',
      },
      {
        id: 'not-supported',
        label: 'Not supported here',
        note: 'Rule 6 interpretation, needs David Q18. Only the page shows it: the post-log-in prompt never opens on such a device (A-9). The page is reachable by link, so it says why and keeps step 2 (G5·A·4 polish 2).',
      },
      {
        id: 'restriction',
        label: 'Passkey session',
        note: 'SC-4, David Q1. Only the page shows it: the prompt never opens in a passkey session (A-9). Steps hidden; Log out (G5·A·4 polish 2).',
      },
      {
        id: 'restriction-24h',
        label: 'Passkey session (24 h line)',
        note: 'Variant pending David Q20 (R1, 24-hour cap).',
      },
    ],
  },
  {
    id: 'phone-browser',
    set: 'get-ready',
    label: 'Phone browser',
    description:
      'Step 2, phone side: the camera opens /passkeys/setup in the phone\'s browser, the phone logs in on its own (the code carries no ticket, Q27), then phone mode has one step. The person chose to open the page, so, like setup-page, there is no "Skip for now" and no skip-cost line: the exit is "Back to Mattermost" (verify-2 leftover 1; the Skip version is stashed). Depends on customer conditional access allowing browser log in (Q32).',
    platforms: ['ios', 'android'],
    states: [
      {
        id: 'login',
        label: 'Log in on the phone',
        note: 'Set B owns the login page; shown minimally (SSO-only server).',
      },
      {
        id: 'phone-mode',
        label: 'Phone mode, one step',
        note: 'No "Skip for now": the exit is "Back to Mattermost", tertiary until the phone is Ready (verify-2 leftover 1).',
      },
      { id: 'waiting', label: 'Waiting for device' },
      {
        id: 'success',
        label: 'Phone ready',
        note: 'No claim that the app can use this passkey (A-5 pending the device test). The app line matches the laptop\'s step 2 word for word (round 3, fix 3). "Your passkeys" lists the laptop\'s passkey and this phone\'s (verify-1 fix 3). "Back to Mattermost" lands in the app in the browser.',
      },
      { id: 'not-added', label: "Can't create / blocked" },
      {
        id: 'recent-sign-in',
        label: 'Recent sign-in limit',
        note: 'Q25. Phone mode shows the web state; "Log out and log in again" returns to the phone log in.',
      },
    ],
  },
  {
    id: 'desktop-app',
    set: 'get-ready',
    label: 'Desktop app',
    description:
      'Hybrid (G7·A notes): modal over the app; option C entry + option B steps. Desktop app (macOS): after log in, the app window shows Mattermost with the "Set up passkeys" modal over it. Step 1 gets a ticket and hands off to the default browser, which opens beside the app window with the enrollment page in ticket mode (SC-1 shell), while the modal says "Finish in your browser". Ticket mode depends on David Q23 (webapp route or server-rendered) and Q24 (when the ticket is redeemed). The full-page version is stashed (stash/README.md).',
    states: [
      { id: 'app-start', label: 'Setup modal in the app' },
      {
        id: 'handoff',
        label: 'Hand-off to browser',
        note: 'Ticket mode (Q23, Q24). The ceremony never starts by itself. Focus moves to step 1, so "Finish in your browser" is announced (round 3 polish 3).',
      },
      { id: 'browser-waiting', label: 'Waiting for device' },
      {
        id: 'browser-success',
        label: 'Added, return to app',
        note: 'Return through a mattermost:// link records this install as enrolled (A-11, David Q29).',
      },
      { id: 'back-in-app', label: 'Back in the app' },
      {
        id: 'phone-code',
        label: 'Step 2: code for the phone',
        simulate: {
          label: 'Simulate: phone adds a passkey',
          to: 'phone-ready',
        },
        note: 'Use "Simulate: phone adds a passkey" for the finished state. Needs David Q33.',
      },
      {
        id: 'phone-ready',
        label: 'Both devices ready',
        note: 'Desktop finished state (verify-2 leftover 4): both steps Ready, "Added from your phone: Safari on iPhone · just now" in step 2\'s live region, "Done" the footer primary, "Your passkeys" lists this Mac and the phone with "You can see and manage your passkeys in Profile → Security." Needs Q33 and the phone-mode marker.',
      },
      {
        id: 'ticket-expired',
        label: 'Expired ticket',
        note: 'WCAG 2.2.1: "This setup page has expired" ("link" is kept for /passkeys/setup). "Try again" gets a new ticket and starts the add in one step (round 3 polish 4). Ticket length and how the page gets the new ticket: David Q24.',
      },
      {
        id: 'browser-not-added',
        label: "Can't create / blocked",
        note: '"Return to the app" lands on "Passkey not added" in the app, with step 2 open (round 3, fix 1).',
      },
      {
        id: 'browser-error',
        label: 'Generic failure',
        note: '"Return to the app" also lands on "Passkey not added" in the app.',
      },
      {
        id: 'browser-already',
        label: 'Already registered (browser)',
        note: 'Treated as success, pending David Q2. "Return to the app" shows step 1 Ready.',
      },
      {
        id: 'app-not-added',
        label: 'Back in the app: not added',
        note: 'After a failed, blocked or cancelled add in the browser. Try again issues a new ticket; step 2 is already open (round 3 polish 1).',
      },
      {
        id: 'skipped-device',
        label: 'Skipped this device',
        note: 'After "Use my phone instead" on app-start, before a first attempt: a computer blocked by policy still reaches the phone code (round 3 polish 1).',
      },
    ],
  },
  {
    id: 'mobile-app',
    set: 'get-ready',
    label: 'Mobile app',
    description:
      'Mobile app: the native full-screen prompt after log in, the system sign-in browser in ticket mode (one tap starts the ceremony; iOS needs it), "Return to the app", then in-app success with "Next: your computer". Ticket mode depends on David Q23 and Q24.',
    platforms: ['ios', 'android'],
    states: [
      { id: 'prompt', label: 'Native prompt' },
      { id: 'ticket-page', label: 'Browser, ticket mode' },
      { id: 'waiting', label: 'Waiting for device' },
      {
        id: 'result',
        label: 'Added, return to app',
        note: 'Android drops the automatic return after ~15 s, so "Return to the app" is always a visible button.',
      },
      { id: 'in-app-success', label: 'In-app success' },
      {
        id: 'ticket-expired',
        label: 'Expired ticket',
        note: 'WCAG 2.2.1: "Try again" restarts in one step with a new ticket (round 3 polish 4). David Q24.',
      },
      { id: 'not-added', label: "Can't create / blocked" },
      {
        id: 'limit',
        label: 'Limit of 10',
        note: 'SC-6: the app has no passkey list (David Q22).',
      },
      {
        id: 'already-registered',
        label: 'Already registered',
        note: 'After Add passkey, when the device already holds one (David Q2). "I already have a passkey" on the prompt closes it without opening the browser (fix 8).',
      },
    ],
  },
  {
    id: 'profile-security',
    set: 'get-ready',
    label: 'Profile',
    description:
      'Profile → Security → Passkeys in shipped collapsed-row grammar; Edit expands in place. "Set up another device" opens the /passkeys/setup page (setup-page scene). Round 3: the shipped left nav is back, built from Compass MenuItem rows (as the video-calls Settings modal does). The shipped Sign-in Method row is hidden in every state but sign-in-method: per parent A2 the anchor server doesn\'t allow switching, and shipped hides the row then (verify-1 fix 1).',
    states: [
      {
        id: 'collapsed',
        label: 'Collapsed row',
        note: "No Sign-in Method row: this SSO-only server doesn't allow switching, so shipped hides it (parent A2). See sign-in-method for servers that do.",
      },
      {
        id: 'sign-in-method',
        label: 'Sign-in Method (switching allowed)',
        note: 'Stands for a server that allows switching sign-in method: the only state that shows the shipped Sign-in Method row. Every other Profile state hides it, as shipped does on the anchor customer\'s SSO-only server (parent A2). Opens expanded with the shipped string (user.settings.security.oneSignin), so the Passkeys line "They don\'t change your sign-in method" can be read against it; Close collapses it in place (verify-1 fix 1).',
      },
      {
        id: 'list',
        label: 'List',
        note: 'The setup-day pair: this laptop and the phone (G5·A·4 polish 7). "This device" tag needs David Q30. Default names are browser + OS (G3). Adding never asks for a name; each row has a pencil (Rename, small + compact, polish 4) right after the name, and Delete at the end (parent G2 rule 8, amended 2026-11-30; pencil per G7·A notes). Rename needs a rename endpoint (new David question, next to Q16). This laptop\'s row is tagged "This device", so "Add passkey" is tertiary, under "This device already has a passkey. Add another only if that one stops working." (verify-2 leftover 3). With no "This device" row (empty, add-waiting, not-added, blocked) Add stays primary.',
      },
      {
        id: 'empty',
        label: 'Empty',
        note: '"Set up another device" opens the setup page (setup-page scene) at start, since this computer has no passkey (verify-1 fix 2).',
      },
      {
        id: 'add-waiting',
        label: 'Adding (waiting)',
        simulate: {
          label: 'Simulate: device blocks passkeys',
          to: 'blocked',
        },
        note: 'Closing the OS sheet goes to "Passkey not added". Focus returns to the Add button when the sheet closes.',
      },
      { id: 'added', label: 'Added (toast)' },
      {
        id: 'not-added',
        label: 'Passkey not added',
        note: 'SC-5 in Profile (fix 2). The Add button becomes "Try again". Like add-waiting, only the phone\'s passkey is listed: this computer has none yet.',
      },
      {
        id: 'blocked',
        label: 'Blocked by policy',
        note: 'Shown only when the device reports a policy block distinctly; otherwise "Passkey not added" covers both (cancel and block look alike to the page).',
      },
      {
        id: 'delete-confirm',
        label: 'Delete confirm',
        note: 'SC-3. Removed email pending David Q28.',
      },
      {
        id: 'delete-last',
        label: 'Delete last passkey',
        note: "SC-3 last-passkey warning. Clearing this device's enrolled record is David Q34.",
      },
      {
        id: 'deleted',
        label: 'Deleted (toast)',
        note: "After a confirmed delete, focus moves to the next row's pencil, or to the Passkeys heading if there is no next row (G5·A·4 polish 7). Drive it from list → Delete → Delete passkey.",
      },
      {
        id: 'limit',
        label: 'Limit of 10',
        note: 'Add disabled with the limit message. "Set up another device" opens setup-page limit, not the phone code (verify-2 leftover 3).',
      },
      {
        id: 'rename',
        label: 'Rename (editing)',
        note: 'The "This device" row in inline edit: "Passkey name" field (1–64 characters, name selected), Save and Cancel. Enter saves, Escape cancels; an empty name shows "Enter a name." and is not saved. Focus returns to the pencil. Needs a rename endpoint: new David question, next to Q16. Mobile has no Profile → Security (Q22), so rename is web and desktop only; phone-only users rename from a computer. Replaces naming while adding (parent G2 rule 8, amended 2026-11-30).',
      },
      {
        id: 'renamed',
        label: 'Renamed (toast)',
        note: 'After Save: the row shows the chosen name ("Work laptop") and the toast "Passkey renamed". Delete confirm uses the new name. Needs a rename endpoint: new David question, next to Q16. Mobile has no Profile → Security (Q22), so rename is web and desktop only.',
      },
      { id: 'recent-sign-in', label: 'Recent sign-in limit', note: 'Q25.' },
      {
        id: 'restriction',
        label: 'Passkey session',
        note: 'SC-4, David Q1. Delete stays available. Rename stays available too: it changes only the label, like Delete changes only the list, and adds no way to log in (G5·A·4 polish 7). "Set up another device" is hidden: setup would only refuse, and the notice says why (verify-2 leftover 3).',
      },
      {
        id: 'restriction-24h',
        label: 'Passkey session (24 h line)',
        note: 'David Q20. "Set up another device" hidden, as in restriction.',
      },
      {
        id: 'not-supported',
        label: 'Not supported here',
        note: 'Rule 6 interpretation: list and Delete stay; Add is replaced. Needs David Q18.',
      },
      {
        id: 'aaguid-names',
        label: 'Names: provider variant',
        note: 'Option: default names from the authenticator (AAGUID), David Q16. The delete confirm names the passkey as the row does (fix 6). Three passkeys here (an older Mac one too) so the provider names can be compared.',
      },
      {
        id: 'other-passkey',
        label: "Passkey you didn't add",
        note: 'Where the setup modal\'s "Delete in Profile → Security" lands (web-setup other-passkey; verify-2 leftover 3): this laptop and "Firefox on Windows", the passkey the person may not know. Delete names it before acting.',
      },
    ],
  },
  {
    id: 'email',
    set: 'get-ready',
    label: 'Email',
    description:
      'SC-2: server email sent on every add. Links only to the server address; no outage instructions. The button opens the setup-page scene.',
    states: [
      { id: 'added', label: 'Passkey added' },
      {
        id: 'removed',
        label: 'Passkey removed',
        note: 'Variant pending David Q28.',
      },
    ],
  },
];

/**
 * Set B, "Get in" (packet passkey-login-signin), option A "One more way to
 * log in" (G4·B·1, Abhijit Singh). Scene ids: `login-web`, `login-desktop`,
 * `login-mobile`. Every state id is kebab-case and listed in
 * `design/passkey-login-signin/state-matrix.yaml`.
 */
const GET_IN_SCENES: PrototypeScene[] = [
  {
    id: 'login-web',
    set: 'get-in',
    label: 'Web log in',
    platforms: ['windows', 'macos'],
    description:
      'Built on the bases (Abhijit Singh, 2026-12-01: "use it as a base and only change things as needed"): docs/shots/login-web-base-email-openid-passkey.png and login-web-base-passkey-waiting-macos.png, David\'s build. The page is the shipped logged-out page: logo, hexagon-dot background (the shipped image), "Log in to your account" on two lines, and the shipped card for the server\'s configuration (G2): email + SSO ("Log in", the shipped fields and link, "or log in with", providers in a row) or SSO-only ("Log in with one of the following:", a column). The one passkey change: a "Passkey" button with a key icon in the provider row, as in the base (carryover 1\'s "Log in with passkey" withdrawn). Entra ID is the shipped Entra button (neutral outline, brand mark); the base\'s orange is OpenID\'s admin-set color. Waiting shows the OS passkey dialog (stand-in) with "Logging in…" on the card, as in the waiting base. Platform switch (round 2, item 3): Windows (default, set A\'s laptop story: Windows Security "Making sure it\'s you", Windows Hello PIN, face or fingerprint) or macOS (the waiting base\'s "Sign In" sheet). The browser frame follows the switch: minimize, maximize and close on Windows, window dots on macOS (G5·B·2 polish 5). IA-2(1): the pre-sheet line "You\'ll confirm with your fingerprint, face or screen lock." stays off screen, as in the base, and is the Passkey button\'s screen-reader description. Results use the shipped AlertBanner slot (Compass SectionNotice). After log in: a toast with "Details" to set A\'s Profile → Security SC-4. Errors after an assertion stay generic (rule 5). The round-1 layout is in stash/LoginPageRound1.',
    states: [
      {
        id: 'sso-only',
        label: 'SSO-only, passkey on',
        note: "B-1: the anchor customer's card, the shipped SSO-only card on the base page. Column [Entra ID] [Passkey]. No primary button on this card; the provider buttons are outlined, as shipped. Entra ID opens the provider error stand-in (entra-error).",
      },
      {
        id: 'session-expired',
        label: 'Session expired (outage-day entry)',
        note: 'Bookmark after the session ended: the shipped warning "Your session has expired. Please log in again." (login.session_expired) above the providers, and the shipped tab title "* Session Expired - Mattermost". B-3 assumes passkey availability is read on each load. Stale page left open from before passkey login was turned on: reload only (Q38).',
      },
      {
        id: 'entra-error',
        label: 'After the Entra failure',
        simulate: { label: 'Simulate: browser Back', to: 'session-expired' },
        note: 'Parent A8: the user presses Entra ID first. Microsoft\'s page is out of Mattermost\'s reach; it is a labeled stand-in. Back (or the bookmark) returns to the same card, where "Passkey" is waiting (B-2). The browser\'s Back arrow works here (round 2, item 6), as does "Simulate: browser Back". Risk to watch at the build review: a persona that never sees the passkey button on return (option A weakness).',
      },
      {
        id: 'waiting',
        label: 'Waiting for device',
        simulate: { label: 'Simulate: server refuses', to: 'refused' },
        note: 'Matches the waiting base: the OS passkey dialog stand-in over the page (Windows Security "Making sure it\'s you" by default; the base\'s macOS "Sign In" sheet on macOS). This card has no form, so the Passkey button carries the shipped "Logging in…" (login.logingIn) with a spinner. The round-1 gloss line under the buttons is gone (the base has none); a screen-reader status still announces "Logging in…". OK (Windows) or Touch ID to Use Passkey (macOS) confirms → success; Cancel or Escape → not-logged-in. "Simulate: server refuses" shows the generic refusal.',
      },
      {
        id: 'success',
        label: 'Logged in (passkey session)',
        note: 'Option A axis 6a: a toast "Passkey session ends tomorrow at 3:40 PM" (shortened 2026-12-01 so the one-line Compass Toast never truncates) with "Details" → Profile → Security (set A SC-4, restriction-24h). The toast has an action, so it stays until dismissed (WCAG 2.2.1). The end time needs Q20 (R1, 24-hour cap) and, after a reload, Q1; without them the toast reads "Logged in with a passkey". No MFA step, no set A setup prompt in a passkey session (A-9). redirect_to returns to where the session ended.',
      },
      {
        id: 'not-logged-in',
        label: 'Not logged in (cancel / no passkey)',
        note: 'B-7: cancel, dismissed sheet, no passkey here and a policy block are one browser error, before any server call, so the card explains fully (parent Q10). Round 2 (item 7): the no-passkey cause is said once ("The passkey window closed, or this device doesn\'t have a passkey for Mattermost."), then the H1 next step, plain, not featured: "Log in on another device that has a passkey, or add one here once Entra ID works again." No add action while Entra is down. G5·B·2 polish 2 (persona Sophia), matching SB-1 desktop: then "If your passkey is saved in another browser, open this page there.", and "Try again" is the notice\'s secondary, not the primary, since it fails the same way when the passkey is elsewhere. Focus moves to the notice slot, a group named by the notice title (polish 6).',
      },
      {
        id: 'refused',
        label: 'Generic refusal',
        note: 'G2 rule 5, Q36: one message for every server refusal (deactivated, bot, remote, locked, unverified, unknown passkey, counter regression). It names no account and says nothing about attempts. Shipped login.userNotFound and login.invalidCredentials are not reused. Assumes a new generic error id (Q36). No retry action: the same passkey would be refused again; the passkey button stays.',
      },
      {
        id: 'timed-out',
        label: 'Challenge timed out',
        note: 'Q37: assumes a distinct expired-challenge error. It happens before any account is involved, so the card says what expired and restarts in one step (WCAG 2.2.1).',
      },
      {
        id: 'hidden',
        label: 'Hidden (rule 6 / login off)',
        note: 'H2 confirmed: no passkey button where the browser fails the capability check (rule 6), and none when passkey login is off. The card is the shipped SSO-only card. The UI does not explain the absence (any explanation would itself be a passkey option); the System Console notes unsupported browsers (set C). Q18 is still open on whether the sign-in side could stay visible wherever WebAuthn exists.',
      },
      {
        id: 'email-sso',
        label: 'Email + SSO, passkey on',
        note: 'The web base, with Entra ID in place of the base\'s OpenID: shipped form, "Forgot your password?" and "Log in" (the one primary), "or log in with", row [Entra ID] [Passkey]. The second field and its link are shipped strings, unchanged. Focus the Email or Username field to see the autofill option (Q45).',
      },
      {
        id: 'email-sso-autofill',
        label: 'Email + SSO, passkey autofill',
        note: 'Q45 option, depends on David\'s answer: the field asks for passkey autofill (WebAuthn conditional mediation, autocomplete "username webauthn"). The list is browser-owned (stand-in). Choosing the passkey runs the ceremony with no button press. Off in the desktop app, where the ceremony runs in the browser, and never on the iOS sign-in browser. Must not disturb the magic-link flow on the same page.',
      },
      {
        id: 'email-sso-waiting',
        label: 'Email + SSO, waiting',
        note: 'The waiting base: the card\'s "Log in" shows the shipped "Logging in…" with a spinner, the form and providers are disabled, and the OS dialog stand-in (Windows or macOS) names our fixture account. On email + SSO "Logging in…" sits on the form\'s "Log in", not on Passkey, as in the base (options.md after-flow).',
      },
      {
        id: 'email-sso-not-logged-in',
        label: 'Email + SSO, not logged in',
        note: 'Carryover 4: the form\'s "Log in" stays the one primary, so the notice\'s "Try again" is its secondary (tertiary) action. Same body as not-logged-in, with the other-browser line (G5·B·2 polish 2).',
      },
      {
        id: 'email-sso-not-logged-in-id',
        label: 'Email + SSO, not logged in (login ID kept)',
        note: 'Round 2 (item 7): the user typed their login ID, then chose Passkey and cancelled (or had no passkey here). The card keeps what they typed: the field is not cleared by the attempt, so falling back to the form costs nothing. "Try again" stays tertiary under the form\'s primary.',
      },
      {
        id: 'email-sso-hidden',
        label: 'Email + SSO, hidden',
        note: 'Rule 6 or login off: the base with no Passkey button; Entra ID fills the row, as shipped.',
      },
    ],
  },
  {
    id: 'login-desktop',
    set: 'get-in',
    label: 'Desktop log in',
    platforms: ['windows', 'macos'],
    description:
      'Option A, desktop app (Windows by default; macOS on the platform switch, round 2 item 3; the app and browser frames follow it, G5·B·2 polish 5): the login page in the app window, the same base page as web (SSO-only). "Passkey" → the shipped "Redirecting to browser..." screen → SB-1 (set A\'s SC-1 shell in sign-in mode, thin per axis 5a) opens in the default browser beside the app → Windows Hello (Windows Security "Making sure it\'s you") or Touch ID stand-in → "You are now logged in" with the browser\'s "Open Mattermost" prompt (stand-in) → the app with the passkey-session toast. SB-1 has an empty account slot, a primary that never starts by itself, "Cancel and return to the app", a polite status line, focus on the result heading, and the D2 help line in place of "Where are passkeys saved?".',
    states: [
      {
        id: 'app-login',
        label: 'Login page in the app',
        note: 'The web base page and SSO-only card in the app window. Autofill is off here (Q45). Entra ID shows entra-failed.',
      },
      {
        id: 'redirecting',
        label: 'Redirecting to browser',
        note: 'Shipped desktop_auth_token polling screen, built on Compass EmptyState + Spinner. SB-1 opens in the default browser, ready (one tap). Q44: wait 10 s and the shipped "Having trouble logging in? Open Mattermost in your browser" appears, with "Back to log in" beside it while passkey login is on (G5·B·2 polish 1). The shipped timer, 10 s after each status change.',
      },
      {
        id: 'browser-waiting',
        label: 'Browser: waiting for device',
        note: 'SB-1 status "Waiting for your device…" (aria-live). OS dialog stand-in (Windows Hello by default, Touch ID on macOS): confirm → browser-success; Cancel → browser-not-logged-in.',
      },
      {
        id: 'browser-success',
        label: 'Browser: logged in, Open Mattermost',
        note: 'Shipped "You are now logged in" + "Click on Open Mattermost in the browser prompt…" (desktop_auth_token.complete.*). The browser\'s own prompt is a stand-in; "Return to the app" stays visible if the prompt is dismissed. Q41 assumes the 3-minute token starts here.',
      },
      {
        id: 'app-success',
        label: 'Back in the app (passkey session)',
        note: 'Same toast as web, with "Details" → Profile → Security SC-4. Needs Q1 and Q20 for the end time.',
      },
      {
        id: 'entra-failed',
        label: 'After the Entra failure (Back to log in)',
        note: 'Q44 / SB-3: the user pressed Entra ID; Microsoft\'s page (stand-in) dies in the browser while the app waits. G5·B·2 polish 1: the bottom line is the shipped "Having trouble logging in? Open Mattermost in your browser" (desktop_auth_token.complete.havingTrouble; in the webapp it sits on the browser-side logged-in state, set B adds it to the app-side waiting state, SB-3), with "Back to log in" beside it only while passkey login is on. On this SSO hand-off it shows once the provider has failed; the passkey hand-off keeps the 10 s timer, because SB-1 has its own "Cancel and return to the app". From the hidden login page (passkey login off), the shipped line shows alone after 10 s. "Open Mattermost in your browser" goes to the web log in. Assumes the desktop app has no back control of its own (Q44).',
      },
      {
        id: 'browser-not-logged-in',
        label: 'Browser: passkey not here (Copy link)',
        note: 'B-8, Q40: the default browser lacks the passkey (for example, saved in another browser\'s password manager). Round 2 (item 5): the result leads with the H1 next step, another device that has a passkey, then "If your passkey is saved in another browser, open this page there." Copy link and Try again sit side by side as equal (tertiary) actions, with no primary: retrying here fails the same way when the passkey is elsewhere. Assumes the link and the mattermost:// hand-back work from any browser on the same computer (Q40).',
      },
      {
        id: 'browser-refused',
        label: 'Browser: generic refusal',
        note: 'Rule 5, Q36. "Return to the app" lands on the login page.',
      },
      {
        id: 'browser-timed-out',
        label: 'Browser: page timed out',
        note: 'Q37. Try again restarts the ceremony in one step (WCAG 2.2.1).',
      },
      {
        id: 'token-expired',
        label: 'Sign-in timed out (token)',
        note: 'Q41: the user logged in in the browser but did not open Mattermost within 3 minutes. The app\'s shipped error state with set B\'s words ("Your sign-in timed out"); "Try again" reopens the passkey page in one step. Round 2 (item 5): the passkey page in the browser agrees: once the token has expired it says "Your sign-in timed out" and "Go back to the app to start over.", not "You are now logged in". Assumes the token starts at success, the page knows when it expires, and the retry reopens the passkey page.',
      },
      {
        id: 'app-hidden',
        label: 'Hidden (rule 6 / login off)',
        note: 'The shipped card with Entra ID only. Older desktop apps show whatever they show today (Q39).',
      },
    ],
  },
  {
    id: 'login-mobile',
    set: 'get-in',
    label: 'Mobile log in',
    description:
      'Built on the base (Abhijit Singh, 2026-12-01): docs/shots/login-mobile-base-email-microsoft.png, the shipped app\'s login screen (email + Microsoft). Round 2 (item 2): the default state is the anchor customer\'s SSO-only server, drawn from the base minus the form (the fields, "Forgot your password?", "Log in" and the "or log in with" divider go), leaving Microsoft and Passkey; the email + Microsoft base is the login-email variant. Round 2 (item 1): every string on the mobile path names the provider "Microsoft", as the app\'s button does. Stand-in (the mobile repo is unseen) with the same order, words and dark theme: back, "Mattermost · chat.example.com" with Change, "Log in to your account", "Enter your login details below.", the two fields, "Forgot your password?", "Log in" (disabled until both fields are filled), "or log in with", full-width Microsoft. The one passkey change: a second full-width outlined "Passkey" button with a key icon under Microsoft. Single-SSO servers show this screen instead of skipping to Microsoft while passkey login is on (SB-4, B-9). "Passkey" opens the sign-in browser (iOS ASWebAuthenticationSession, Android Custom Tab) with SB-1; the user taps "Log in with passkey" there (iOS needs the tap) → Face ID or screen-lock stand-in → "Return to the app" → the app with a snackbar (Compass Toast stands in). Mobile has no Profile → Security (Q22), so the snackbar has no Details action.',
    platforms: ['ios', 'android'],
    states: [
      {
        id: 'login',
        label: 'SSO-only, passkey on',
        note: 'Round 2 (item 2), the default: the anchor customer\'s SSO-only server. The mobile base minus the form: back, server line, "Log in to your account", "Select a login option below." (recalled from the shipped mobile app, not verified: the mobile repo is unseen; David Q54), then Microsoft and Passkey, full width. Today a single-SSO server skips this screen; while passkey login is on it shows it (SB-4, B-9). Passkey is visible without scrolling on a small phone. After session expiry the app returns to the connect screen with the address filled, then this screen (tech spec §3.2). Microsoft shows Microsoft\'s error page in the sign-in browser (entra-error).',
      },
      {
        id: 'login-email',
        label: 'Email + Microsoft, passkey on',
        note: "Round 1's default, kept as a variant: the mobile base (email + Microsoft) plus the Passkey button under Microsoft. Type in both fields to see Log in enable.",
      },
      {
        id: 'entra-error',
        label: 'After the Entra failure',
        note: "Microsoft's page (stand-in) in the sign-in browser. Cancel or close returns to the login screen (SSO-only here), where the passkey button is.",
      },
      {
        id: 'browser-ready',
        label: 'Sign-in browser (one tap)',
        note: 'SB-1 in the sign-in browser. The ceremony never starts by itself: iOS needs the tap. The page repeats the site name and host because the sheet may hide the address.',
      },
      {
        id: 'browser-waiting',
        label: 'Waiting for device',
        note: 'Face ID (iOS) or screen lock (Android) stand-in. Q11: allowed passkey storage per device type is still being tested by the customer.',
      },
      {
        id: 'browser-success',
        label: 'Logged in, return to the app',
        note: '"Return to the app" is always a visible button: Android may drop the automatic return after about 15 s.',
      },
      {
        id: 'app-success',
        label: 'In the app (snackbar)',
        note: 'Option A axis 6a on mobile: snackbar only (no Profile → Security in the app, Q22). Same words as the web toast; the end time needs Q1 and Q20.',
      },
      {
        id: 'browser-not-logged-in',
        label: 'Not logged in',
        note: 'B-7: the cause once, then the H1 next step, plain, naming Microsoft (round 2, items 1 and 7). "Return to the app" goes back to the login screen.',
      },
      {
        id: 'browser-refused',
        label: 'Generic refusal',
        note: "Rule 5, Q36. Names Microsoft, as the app's button does (round 2, item 1).",
      },
      {
        id: 'browser-timed-out',
        label: 'Page timed out',
        note: 'Q37. Try again restarts in one step.',
      },
      {
        id: 'return-missed',
        label: 'Return missed (Android)',
        note: 'Q43: Android may not return to the app after about 15 s. Back in the app without a result, the login screen shows "Didn\'t finish logging in?" with "Open again" under the subtitle, which reopens the passkey page in one tap. "Open again" is the primary: the SSO-only screen has no other (G5·B·2 polish 3). Round 2 (item 4): the notice region is always mounted and focus moves to it; it is a group named by the notice title (polish 6). Drawn on both platforms; expected on Android.',
      },
      {
        id: 'site-mismatch',
        label: 'Site URL mismatch',
        note: 'Q43: the app refuses a hand-back whose Site URL (srv) doesn\'t match. It names the server, not an account. Round 2 (item 7): its own title, "This server address doesn\'t match", not the generic refusal; focus moves to the notice (item 4). verify-1 item 3: the notice\'s "Change server" (the primary: no form in view) opens the connect screen, as do back and "Change".',
      },
      {
        id: 'connect',
        label: 'Connect to a server',
        note: 'verify-1 item 3: the app\'s server screen, a stand-in with no base screenshot, in the login base\'s dark look: "Enter Server URL" and "Display Name" filled with the current server, then Connect (the one primary) back to the login screen. Strings are recalled from the shipped mobile app, not checked (mobile repo unseen). Reached from back, "Change" and the site-mismatch notice. Nothing passkey-specific.',
      },
      {
        id: 'hidden-mam',
        label: 'Hidden (Intune MAM)',
        note: "Q17 (G3): on servers with Intune MAM, mobile passkey sign-in is hidden: the email + Microsoft base with no Passkey button. On an SSO-only server the app skips to Microsoft, as it does today, so there is no screen to draw. The phone's web browser may still work (depends on Q17). Older apps without passkey support also show nothing new (Q39).",
      },
    ],
  },
];

const RUN_IT_SCENES: PrototypeScene[] = [
  {
    id: 'console-passkeys',
    set: 'run-it',
    label: 'Passkeys page',
    description:
      "Option A, \"One Passkeys page\" (G4·C·1), build round 2 (G5·C·1). System Console → Authentication → Passkeys, built on mock 02 (docs/shots/admin-base-system-console-passkeys.jpg) by adding to it. Round 2 order: the admin-only bar while on (HC3), ONE page notice (mock 02's HTTPS notice; or the on state; or a block, Q58; or a turn-on waiting for confirmation), the Coverage panel moved up so its count shows without scrolling (item 4), mock 02's two True/False radios behind the page Save (carryover 2), the login setting's state line, the script off command and recent changes (Q7, Q59), the session length (HC2, Q20), and the support note folded into a collapsed panel at the bottom (item 4). The System Console is desktop-only, as shipped; the coverage table reflows below a 640px container instead of scrolling sideways (item 6). Changes from mock 02 are listed in design/passkey-login-admin/copy.yaml.",
    states: [
      {
        id: 'default',
        label: 'Default (enrollment on, login off)',
        note: 'Setup day. Login off, never on: an Off tag, then "Since Nov 24, 2026 at 10:12 AM EST, set by @sam.ops using mmctl." Enforce passkey enrollment defaults to false and is available while enrollment is on. Coverage sits below the settings. The support note is a section notice. Help text and the state line are tied to their controls with aria-describedby (item 8).',
      },
      {
        id: 'confirm-on',
        label: 'Turning on (confirm)',
        note: 'Save with login set to True asks first, in the shipped "Save and Disable Guest Access?" grammar (carryover 2). Body: H3 body ("users", item 5), the HC1 bypass sentence plus the leaver sentence (item 1: users disabled in Entra ID but still active in Mattermost can log in; said once here), who is locked out (C-7, Q56), the R1 bound (HC2, Q20). Cancel keeps the unsaved change. Verify-1 item 1: after "Turn on passkey login", focus moves to the state line on the on state.',
      },
      {
        id: 'on',
        label: 'Login on (by the console)',
        note: 'After "Turn on passkey login": the bar (HC3, with the bypass sentence) and ONE page notice, titled "Who can log in with a passkey" so it doesn\'t repeat the bar\'s "Passkey login is on" (G5·C·2 polish 7), with the H3 body + the leaver sentence (the HTTPS notice is not repeated while on). Item 4: the bypass sentence shows once on this page, in the bar. State line: "On · Turned on by @alex.admin in the System Console on Dec 1, 2026 at 3:02 PM EST. Passkey sessions end 24 hours after logging in." (item 8: end bound, year and time zone). The script off command shows under it (item 7). "Saved. Passkey login is on." is announced (4.1.3). Verify-1 item 1: once the confirm closes, focus moves to the state line (Save is disabled again).',
      },
      {
        id: 'on-by-token',
        label: 'Login on (by a script token)',
        note: 'The script case HC3 closes: a personal access token turned it on, no admin watching (Q7). Item 7: the token name "idp-monitor" in the state line and Recent changes is a link to the shipped Manage Personal Access Tokens view for its owner, where it can be deleted (see token-manage). The admin-bar scene\'s "Review setting" lands here. Push alerts when a script flips the setting are out of this build (Q55).',
      },
      {
        id: 'token-manage',
        label: 'Token: manage (revoke)',
        note: 'Item 7: the token link opens the shipped admin "Manage Personal Access Tokens" view (ManageTokensModal; Users → Manage tokens) for @sam.ops, shipped strings, Delete as shipped (RevokeTokenButton, no confirm). Deleting the token stops the script; it does not change passkey login. Polish 2: one plain line before Delete says so ("If you delete this token, its script can\'t turn passkey login off. Passkey login stays as it is."), and Delete is described by it. After Delete, focus moves to the "No personal access tokens." result. Whether the console can link straight to one token: Q66.',
      },
      {
        id: 'on-by-mmctl',
        label: 'Login on (by mmctl)',
        note: 'Item 3: on, set by mmctl ("Turned on by @sam.ops using mmctl…", one actor phrase, item 5). Same bar and notice as any other source.',
      },
      {
        id: 'actor-unknown',
        label: 'Login on (actor not recorded)',
        note: 'Item 3, Q7 fallback: the time is recorded, the actor is not. "Turned on Dec 1, 2026 at 3:02 PM EST. Who turned it on isn\'t recorded; check the server audit log." Recent changes says "Not recorded". Verify-1 item 2: "the server audit log" depends on Q68 (where a Shared Cloud admin reads the audit records); if Q68 says they can\'t, the pointer changes.',
      },
      {
        id: 'confirm-off',
        label: 'Turning off (confirm)',
        note: 'Save with login set to False. States that nobody is logged out, the latest end ("by Dec 2, 2026 at 4:10 PM EST", Q64) and how to end sessions sooner: the users\' shipped Revoke sessions or the API (G2 rule 3). mmctl has no session-revoke command today, so the confirm no longer says "or mmctl" (Q67). The script off command is on the page while on (item 7). Polish 2: a token turned it on here, so the confirm adds that the token is still active and its script can turn passkey login back on; the line drops once the token is deleted from token-manage. Which users logged in with a passkey during the window, and how many sessions are open: Q71. Verify-1 item 1: "Turn off passkey login" lands on off-after-cycle with the record this state started from, and focus moves to the state line.',
      },
      {
        id: 'off-after-cycle',
        label: 'Turned off: sessions end by',
        note: 'Carryover 3: "Passkey sessions started before it was turned off end by {time}" needs the latest passkey session start, which no API returns (Q64). Recent changes shows the whole on → off cycle (Q59, AU-2). Opened directly, the cycle is the token\'s; reached by turning off from another on state (on, on-by-mmctl, actor-unknown, session-saved), the On row names whoever turned it on there (verify-1 item 1). Full audit history and export are out of this build; where a Shared Cloud admin reads and exports the audit records: Q68.',
      },
      {
        id: 'sessions-end-fallback',
        label: 'Turned off: fallback (no time)',
        note: 'Carryover 3 fallback if Q64 is refused: "…end within 24 hours", from the session length (HC2).',
      },
      {
        id: 'unavailable',
        label: 'Blocked (http Site URL)',
        note: 'Q58 (C-5), item 2: the console names the unmet precondition, and the state line says passkey login is saved as on but blocked, and that it stays off when the block clears until an admin confirms it here (no silent turn-on). No bar or on notice. "Go to Web Server" opens site-url-warning http-blocked. Polish 1: setting it to False and saving needs no wind-down confirm (no passkey session could have started) and lands on blocked-off with the token\'s row kept. Verify-1 item 1: if the session length also changed in that Save, the session confirm opens first (it adds "Passkey login is also saved as off.") and both changes are kept, each with a Recent changes row; after the save, focus moves to the state line. "Email users without a passkey" is disabled while blocked, described by "Passkeys aren\'t available on this server, so a setup link wouldn\'t work yet." (a send would start the 7-day cool-down for a link that can\'t work). Whether the server can hold the setting this way: Q65; whether the audit record can tell "saved as on" from "running": Q70.',
      },
      {
        id: 'blocked-cleared',
        label: 'Block cleared: confirm to turn on',
        note: 'Item 2: the Site URL now uses HTTPS. Passkey login is still saved as on, but held off: one warning notice asks for confirmation and "Review and turn on" opens the same turn-on confirm (bypass, leaver, locked out, bound). Setting it to False and saving needs no confirm (it never ran) and lands on held-off, keeping the token\'s row in Recent changes (polish 1); with a session length change in the same Save, the session confirm opens first and both are kept (verify-1 item 1). No bar until confirmed. Depends on Q65 (and Q70 for the record).',
      },
      {
        id: 'held-off',
        label: 'Block cleared: set back to off',
        note: 'G5·C·2 polish 1: from blocked-cleared, False → Save. No wind-down confirm, because the turn-on never ran. State line: "Off · Turned off by @alex.admin in the System Console on Dec 1, 2026 at 3:20 PM EST. It never turned on, so no passkey sessions started." Recent changes keeps the token\'s held turn-on row under the new Off row (it is not rewritten into the setup-day mmctl record). Whether the record marks that row as "saved as on" rather than running: Q70. Verify-1 item 1: after the save, focus moves to the state line.',
      },
      {
        id: 'blocked-off',
        label: 'Blocked: set back to off',
        note: 'G5·C·2 polish 1: from unavailable (http Site URL still), False → Save, with no wind-down confirm; the token\'s row stays. The page still names the block. The login radios are now disabled: while blocked, passkey login can\'t be saved as on from the console, and the state line says why. "Go to Web Server" opens site-url-warning http-off (no held hint). Verify-1 item 1: the email action stays disabled while blocked, with its reason.',
      },
      {
        id: 'unavailable-flag',
        label: 'Unavailable (feature flag)',
        note: 'Item 3, Q58: the feature flag is off for this server. Same danger notice grammar with the flag sentence (polish 5: "Contact Mattermost support to make passkeys available on this server.", not "turned on"); no action. Polish 1: the login radios are disabled while blocked, so Save can\'t land in "on" while the flag still blocks it; the state line says why. The other settings stay editable. Verify-1 item 1: "Email users without a passkey" is disabled with the reason "Passkeys aren\'t available on this server, so a setup link wouldn\'t work yet." (aria-disabled, still focusable). The license variant uses the same notice with its own sentence (not drawn, matrix n/a).',
      },
      {
        id: 'coverage-list',
        label: 'Coverage list',
        note: 'The Coverage panel expanded: search, No passkey / Has a passkey / All (SegmentedControl), the table (Q21, Q60; C-7 count) and the pager. Polish 1: only Emma, the user with a drawn admin page, is a link, and it opens her own details (has-passkeys, or none where she has no passkey); other names are plain text, so no name opens someone else\'s card. The pager pages the sample rows (All shows 11–16 of 1,600) and Next is disabled where the sample ends. Item 7: "Download all users" downloads every active user with a Passkeys column (Q62), whatever the filter. Item 6: narrow the window to see the table reflow.',
      },
      {
        id: 'notify-confirm',
        label: 'Notify (confirm)',
        note: 'One action for everyone without a passkey (axis 4a). "Email 320 users without a passkey?"; 40 users emailed in the last 7 days are skipped (Q61 cool-down). The link is the server\'s own /passkeys/setup (set A). Verify-1 item 1: from the page, "Email users without a passkey" opens this confirm over whatever state the page is in (on, off-after-cycle, …), and Send keeps that state and any unsaved edits; this state shows it over setup day.',
      },
      {
        id: 'notify-sent',
        label: 'Notify sent (toast)',
        note: 'Toast "Email sent to 320 users.", announced; the page keeps the state the send started from (verify-1 item 1); once the confirm closes, focus moves to the "Last emailed" line (polish 4). "Last emailed Dec 1, 2026 to 320 users." and the Last emailed column fill (Q21). Item 3: everyone without a passkey is now inside the 7-day cool-down, so "Email users without a passkey" is disabled and the subtitle says when they can be emailed again (polish 4: the button stays focusable with aria-disabled and is described by that sentence); it never offers to re-send to the same users. The email itself is the notify-email scene.',
      },
      {
        id: 'notify-all-recent',
        label: 'Notify: everyone emailed recently',
        note: 'Item 3, Q61: everyone without a passkey was emailed in the last 7 days (here by another admin). The email action is disabled (it would reach 0 users) and the panel subtitle gives the reason and the date it opens again. Download stays.',
      },
      {
        id: 'coverage-empty',
        label: 'Coverage: no passkeys yet',
        note: 'Enrollment just turned on: nobody has a passkey, so the count is everyone and nobody is inside the cool-down. Every row says No passkey (warning Tag, polish 7). Polish 1: the "Has a passkey" filter shows "No passkeys yet", not "Everyone has a passkey". Verify-1 item 3: its body points to the next step, "Email users without a passkey to send them a setup link."',
      },
      {
        id: 'everyone-covered',
        label: 'Coverage: everyone covered',
        note: 'Empty state for the No passkey filter: "Everyone has a passkey". The email action is hidden (it would reach 0 users); Download all users stays.',
      },
      {
        id: 'limit-fixed',
        label: 'Session length fixed (Q20 fallback)',
        note: 'Item 3, R3 (Q20 refused as a setting): the 24-hour cap is hard-coded, so the third row shows "24 hours" as read-only text with its reason, not a field. Every bound line still says 24 hours. Whether changing the length affects sessions already open: Q69.',
      },
      {
        id: 'save-error',
        label: 'Save error',
        note: 'Session length 0 is below 1: the field error and the shipped footer status "There are errors in the form above." (AdminConsoleFooter status error). There is no upper limit. Polish 4: Save with an invalid value moves focus to the field and announces the error (alert region).',
      },
      {
        id: 'confirm-session',
        label: 'Session length change (confirm)',
        note: 'G5·C·2 polish 3 (Victoria\'s main condition): login is on (by the token) and the length goes from 24 to 12. Save asks first: "Save and change the passkey session length?", what changes, and "Passkey sessions already open keep their end time." That last sentence is an ASSUMPTION pending David (Q69). Cancel keeps the unsaved value.',
      },
      {
        id: 'session-saved',
        label: 'Session length changed (recorded)',
        note: 'Polish 3: after "Change session length": the state line says "Passkey sessions end 12 hours after logging in." and Recent changes gains "12 hours · Session length set by @alex.admin in the System Console · Dec 1, 2026 at 3:40 PM EST", newest first. The result is announced. Any length saved on the page records a row the same way; with a login change in the same Save, the login confirm states the new bound and both rows are kept, and the announcement names both (verify-1 item 1).',
      },
    ],
  },
  {
    id: 'admin-bar',
    set: 'run-it',
    label: 'Admin bar',
    description:
      "HC3: the admin-only app-wide bar, added to option A (G4·C·1). Shown to system admins on every page, System Console included, while passkey login is on, whoever or whatever turned it on. Compass GlobalBanner (warning, not dismissible while on, Q63); production is the webapp's AnnouncementBar in configuration_bar.tsx (canViewSystemErrors). Adds touches_global_chrome (+2 risk, score 10).",
    states: [
      {
        id: 'admin',
        label: 'System admin: bar shown',
        note: 'Words: set B\'s H3 title + the HC1 sentence ("passkey logins", item 5). It is the one place the bypass sentence shows on the Passkeys page (item 4). No actor in the bar (it is on the page). "Review setting" (verify-1 item 3: says what is reviewed over a channel) opens console-passkeys on-by-token. Rank against other bars: Q63.',
      },
      {
        id: 'admin-off',
        label: 'System admin: login off',
        note: 'Item 8: the admin\'s own app (Alex Morgan) with passkey login off, so no bar. The console\'s "Back to Mattermost" lands here while login is off, and on the bar state while it is on.',
      },
      {
        id: 'regular-user',
        label: 'Regular user: no bar',
        note: "Members and guests never see the bar; their login page is set B's.",
      },
    ],
  },
  {
    id: 'admin-user',
    set: 'run-it',
    label: 'Admin user page',
    description:
      'S12 (SC-C1, SC-C2): User Configuration on mock 04 (docs/shots/admin-base-user-configuration.jpg), unchanged, plus a Passkeys AdminPanel below the card in the shipped Team Membership grammar. Names as the user set them, renamed names marked "Renamed from {default}" (G2 rule 8 amended; Q50 must keep the default name). Created and last used dates; Delete with a confirm (IA-5). Round 2 (item 7): after a delete, Revoke sessions is a real action with the shipped confirm. Mock 04\'s user is replaced by set A\'s Emma Novak, so the stories join.',
    states: [
      {
        id: 'has-passkeys',
        label: 'Has passkeys',
        note: 'Two passkeys: "Work laptop" (renamed from Edge on Windows) and Safari on iPhone. No rename here: the user renames (rule 8 amended).',
      },
      {
        id: 'none',
        label: 'No passkeys',
        note: 'Empty: "{First name} hasn\'t added one." Then the next step: "Setup links are sent from the Passkeys page." with a "Go to Passkeys" link to console-passkeys coverage-list (verify-1 item 3; it no longer names a button on another page). The card is unchanged; Authentication Method stays "OpenID Connect". A passkey is an extra way to log in. It doesn\'t change the sign-in method.',
      },
      {
        id: 'delete-confirm',
        label: 'Delete (confirm)',
        note: "HC4: the confirm says deleting doesn't end sessions the passkey started, and that revoking comes next on this page (item 7). The body says the user gets set A's \"removed\" email. Verify-1 item 2: that email is an ASSUMPTION pending David (Q28, email on passkey removal; the control table's IA-5 row has it only if David agrees). If Q28 says no, the clause is dropped.",
      },
      {
        id: 'deleted',
        label: 'Deleted: sessions still open',
        note: 'Toast "Passkey deleted"; the row is gone. Item 7: a warning notice in the panel says the passkey\'s sessions are still open and offers "Revoke sessions" (the shipped per-user action, admin.system_users.list.actions.menu.removeSessions), which ends all of the user\'s sessions. Admin deletes are attributable in the audit log (AU-2). A count of open passkey sessions is out of this build (Q71). Polish 4: once the confirm closes, focus moves to this notice (the deleted row\'s Delete is gone).',
      },
      {
        id: 'revoke-confirm',
        label: 'Revoke sessions (confirm)',
        note: 'Item 7: the shipped confirm, word for word (revoke_user_sessions_modal.*): "Revoke Sessions for emma.novak", all sessions, logged out from all devices; destructive "Revoke".',
      },
      {
        id: 'revoked',
        label: 'Sessions revoked',
        note: 'Toast "Sessions revoked"; the open-sessions notice is gone. Polish 4: focus moves to the Passkeys heading.',
      },
    ],
  },
  {
    id: 'notify-email',
    set: 'run-it',
    label: 'Notify email',
    description:
      'E: the email a user without a passkey gets from "Email users without a passkey". Set A\'s EmailPreview and button "Set up your devices", linking only to the server\'s own /passkeys/setup (set A setup-page scene). No outage instructions (A9). Delivery depends on the customer\'s mail filter (Q19).',
    states: [
      {
        id: 'email',
        label: 'Email',
        note: 'Subject uses the site name, as set A\'s emails do (the sample site is "Mattermost", not options.md\'s "Team Chat"). The button opens setup-page start.',
      },
    ],
  },
  {
    id: 'site-url-warning',
    set: 'run-it',
    label: 'Site URL warning',
    description:
      'S13 (SC-C3), built from shipped code (HC5; no screenshot): Environment → Web Server with the shipped restart banner, Site URL, Test Live URL and Listen Address. Passkeys add a warning under Site URL when its host name changes and passkeys exist, and a confirm on Save (CM-3). Round 2: Save applies a same-host change at once (item 8); with passkey login saved as on behind an http Site URL, the page says it stays off until confirmed (item 2). Only self-hosted admins see this page (Q57, C-9).',
    states: [
      {
        id: 'default',
        label: 'Default',
        note: 'The shipped page; nothing passkey-specific shows until the host changes. Type a different host to see the warning live; a path or port change on the same host saves at once (item 8).',
      },
      {
        id: 'host-changed',
        label: 'Host changed (warning)',
        note: 'Warning under the field with the passkey count (1,240 users). A path-only or port change on the same host shows nothing.',
      },
      {
        id: 'confirm',
        label: 'Save (confirm)',
        note: 'Guest-access confirm grammar; destructive primary "Change host name".',
      },
      {
        id: 'saved',
        label: 'Saved',
        note: 'Saved with the new host. Every passkey on the old host stops working; users add one again from set A. Verify-1 item 1: once the confirm closes, focus moves to the Site URL field (Save is disabled).',
      },
      {
        id: 'http-blocked',
        label: 'http Site URL, login saved as on',
        note: 'Item 2: reached from console-passkeys unavailable. The Site URL is http://chat.example.com and passkey login is saved as on. An info hint under the field says it stays off after the change until confirmed on the Passkeys page. Change it to https://chat.example.com and Save.',
      },
      {
        id: 'https-saved',
        label: 'Saved as HTTPS: confirm on Passkeys',
        note: 'Item 2: the Site URL now uses HTTPS. Passkey login did not turn on by itself; a warning notice says it waits for confirmation and "Go to Passkeys" opens console-passkeys blocked-cleared. Polish 4: the notice appears in an always-mounted status region, so it is announced. Verify-1 item 1: after the Save, focus moves to the notice. Q65.',
      },
      {
        id: 'http-off',
        label: 'http Site URL, login off',
        note: 'G5·C·2 polish 1: reached from console-passkeys blocked-off. The Site URL is http and passkey login is off, so no held hint shows; an HTTPS save applies at once, as shipped.',
      },
    ],
  },
];

/** Every scene in the prototype. Sets B and C append here. */
export const SCENES: PrototypeScene[] = [
  ...GET_READY_SCENES,
  ...GET_IN_SCENES,
  ...RUN_IT_SCENES,
];

export function scenesForSet(set: SetId): PrototypeScene[] {
  return SCENES.filter((s) => s.set === set);
}

export function findScene(id: string): PrototypeScene | undefined {
  return SCENES.find((s) => s.id === id);
}
