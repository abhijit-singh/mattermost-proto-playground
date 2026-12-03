import type { PasskeyWalkthroughSet } from './passkeyLoginWalkthrough';

/**
 * [AI DRAFT] "Get ready" (set A) walkthrough steps: the primary path on a
 * laptop, then the phone, then the passkey list in Profile; then the states
 * where adding a passkey doesn't work; then the desktop and mobile apps.
 *
 * Section ids start with `get-ready-`, step ids with `ready-`. Focus ids are
 * stamped in SetupPage, PasskeysSection, PhoneBrowserScene, MobileAppScene and
 * DesktopAppScene (`data-wt-focus`). On web-setup and desktop-app the
 * SetupPage anchors sit inside the setup Modal, which portals into a frame
 * inside the stage, so the focus ring targets them directly.
 */
export const getReadyWalkthrough: PasskeyWalkthroughSet = {
  sections: [
    { id: 'get-ready-overview', label: 'Get ready: overview' },
    { id: 'get-ready-primary', label: 'Get ready: laptop, then phone' },
    { id: 'get-ready-recovery', label: "Get ready: when adding doesn't work" },
    { id: 'get-ready-apps', label: 'Get ready: desktop and mobile apps' },
  ],
  steps: [
    {
      id: 'ready-intro',
      section: 'get-ready-overview',
      title: 'Two devices, one sitting',
      lead: "[AI DRAFT] People add a passkey on each device they'd use to log in. A passkey is one way to log in, alongside the server's other login methods.\n\nUse Jump to to skip around. Back and Next step in order. Exit returns to free exploration.",
      bullets: [
        'First, the main path: Set up passkeys over the app on a laptop, then the phone through a QR code, then the passkey list in Profile.',
        "Then the states where adding a passkey doesn't work, and what each one offers next.",
        'Last, the desktop and mobile apps, which add the passkey in a browser.',
      ],
      scene: 'web-setup',
      sceneState: { state: 'start' },
    },
    {
      id: 'ready-laptop-start',
      section: 'get-ready-primary',
      title: 'Set up passkeys, right after log in',
      lead: 'After someone logs in on the web, they land in Mattermost and Set up passkeys opens as a window over the app. It has two numbered steps: This computer, then Your phone.',
      lookFor: [
        'Mattermost behind the Set up passkeys window',
        'Step 1, This computer, tagged Not yet',
        'Add passkey, with no name to fill in',
        "Skip for now in the window's footer, beside what skipping costs",
      ],
      bullets: [
        'It is optional. There is one Skip for now, in the footer, with the line "Without a passkey, you can\'t log in with your fingerprint, face or screen lock." The footer stays in view while the steps scroll.',
        'Closing the window, pressing Escape or clicking outside it also skips. A message then says where to add one later: Profile → Security.',
        'There is no "don\'t ask again". It comes back at the next log in on a device without a passkey.',
        'Use my phone instead skips this computer and goes straight to the phone. It is offered before a first attempt.',
      ],
      scene: 'web-setup',
      sceneState: { state: 'start' },
      focus: {
        id: 'setup-step-1',
        note: {
          title: 'Step 1: this computer',
          points: [
            "Add passkey opens the computer's own prompt (Windows Hello here).",
            'The passkey gets a default name from the browser and system. It can be renamed later in Profile.',
          ],
        },
      },
    },
    {
      id: 'ready-laptop-ready',
      section: 'get-ready-primary',
      title: 'This computer is Ready, the phone is next',
      lead: 'After Windows Hello, step 1 is tagged Ready and says "This computer can log you in." Step 2 opens and now holds the main action.',
      lookFor: [
        'Ready on step 1',
        'Set up your phone, the primary button',
        'Done in the footer, secondary for now',
      ],
      bullets: [
        'Done closes the window. It stays secondary until the phone is Ready.',
        'The list of passkeys waits until both devices are Ready; the Ready tags say what is done.',
      ],
      scene: 'web-setup',
      sceneState: { state: 'computer-ready' },
      focus: {
        id: 'setup-step-2',
        note: {
          title: 'Step 2 owns the next action',
          points: [
            '"Your phone can\'t log you in yet. Add a passkey there too."',
            'Set up your phone shows a code for the phone.',
          ],
        },
      },
    },
    {
      id: 'ready-phone-code',
      section: 'get-ready-primary',
      title: 'Scan the code with the phone',
      lead: "Set up your phone shows a QR code and the short address chat.example.com/passkeys/setup. The phone's camera opens the same page in the phone's browser.",
      lookFor: [
        'The QR code, the short address and Copy link',
        '"This code doesn\'t log you in."',
        'Waiting for a passkey from your phone…, right under the code',
      ],
      bullets: [
        'The code carries no sign-in. The phone logs in by itself, so a photo of the screen gets nobody in.',
        'Step 1 shrinks to one line, This computer, Ready, so the code fits.',
        '"Already logged in to the Mattermost app?" opens on request. It tells those people to scan the code anyway.',
        'Step 2 waits and updates by itself when the phone adds its passkey.',
      ],
      scene: 'web-setup',
      sceneState: { state: 'phone-code' },
      focus: {
        id: 'setup-phone-code',
        note: {
          title: 'No sign-in in the code',
          points: [
            'The phone logs in on its own, then adds its passkey.',
            'The address is the same one the setup emails link to.',
          ],
        },
      },
    },
    {
      id: 'ready-phone-login',
      section: 'get-ready-primary',
      title: 'The phone logs in on its own',
      lead: 'On the phone, the page asks for a normal log in first. On this single sign-on server, that is one button: Entra ID.',
      bullets: [
        '"After you log in, you\'ll come back here to set up passkeys."',
        'This is a second log in, on the phone. It gives the phone its own recent sign-in, which adding a passkey needs.',
      ],
      scene: 'phone-browser',
      sceneState: { state: 'login', platform: 'ios' },
      focus: {
        id: 'phone-login',
        note: {
          title: 'Log in, then come back',
          points: [
            'The full log in page is designed separately. It is shown here only as far as setup needs.',
          ],
        },
      },
    },
    {
      id: 'ready-phone-add',
      section: 'get-ready-primary',
      title: 'On the phone, one step',
      lead: 'Back on the setup page, the phone shows one step: This phone. Add passkey opens Face ID (on Android, the screen lock).',
      lookFor: ['This phone', 'Add passkey'],
      scene: 'phone-browser',
      sceneState: { state: 'phone-mode', platform: 'ios' },
      focus: {
        id: 'setup-step-1',
        note: {
          title: 'Phone mode',
          points: [
            "One step only: the phone doesn't send anyone to another device.",
          ],
        },
      },
    },
    {
      id: 'ready-phone-success',
      section: 'get-ready-primary',
      title: 'The phone is Ready',
      lead: 'The phone says "This phone can log you in from its web browser." Your passkeys lists both devices: the laptop and this phone.',
      lookFor: [
        'Ready on This phone',
        'The line about the Mattermost app',
        'Your passkeys: the laptop and the phone',
      ],
      bullets: [
        "The page doesn't claim that the Mattermost app on this phone can use this passkey. That is still being tested on real devices.",
        'Instead it says the app may ask for a passkey at its next log in, and to add one there too. The laptop shows the same line.',
        "Back to Mattermost opens Mattermost in the phone's browser.",
      ],
      scene: 'phone-browser',
      sceneState: { state: 'success', platform: 'ios' },
      focus: {
        id: 'setup-passkeys',
        note: {
          title: 'Which devices can let me in',
          points: [
            'The list shows what the server knows, not what the person remembers doing.',
          ],
        },
      },
    },
    {
      id: 'ready-both-ready',
      section: 'get-ready-primary',
      title: 'Back on the laptop, both devices are Ready',
      lead: 'Within a few seconds, step 2 updates by itself: "Added from your phone: Safari on iPhone · just now", tagged Ready. Done becomes the main action and closes the window.',
      lookFor: [
        'Ready on both steps',
        "The confirmation names the phone's passkey",
        'Your passkeys lists both devices',
        '"You can see and manage your passkeys in Profile → Security."',
      ],
      bullets: [
        'Step 2 turns Ready only for a passkey the phone added through this page. A passkey added some other way is listed, but step 2 stays Not yet and says what it saw.',
        "Screen readers hear the update from step 2's own status area.",
      ],
      scene: 'web-setup',
      sceneState: { state: 'phone-ready' },
      focus: {
        id: 'setup-step-2',
        note: {
          title: 'Confirmed from the server',
          points: [
            'Step 2 turns Ready from the passkey list, not from the person saying they are done.',
          ],
        },
      },
    },
    {
      id: 'ready-setup-page',
      section: 'get-ready-primary',
      title: 'The same steps, as a page, for links',
      lead: "The address chat.example.com/passkeys/setup opens the same two steps as a page. The phone's QR code, the admin's email, the \"Passkey added\" email and Profile's Set up another device all go here.",
      bullets: [
        'Someone who opens the link chose to come, so there is no Skip for now. Back to Mattermost is the way out.',
        "The page also covers what the window never opens for: a passkey session, or a browser that can't add passkeys. A link can still bring people here, so the page says why.",
      ],
      scene: 'setup-page',
      sceneState: { state: 'start' },
      focus: { id: 'setup-step-1' },
    },
    {
      id: 'ready-profile-list',
      section: 'get-ready-primary',
      title: 'Manage passkeys in Profile',
      lead: 'Later, Profile → Security has a Passkeys row in the same collapsed style as the rows around it. Edit opens the list in place.',
      lookFor: [
        "Each passkey's name, when it was added and when it was last used",
        'A pencil right after each name, and Delete at the end of the row',
        'Add a passkey on this device, and Set up another device',
      ],
      bullets: [
        "Passkeys are an extra way to log in. The row says they don't change the sign-in method.",
        'The pencil renames the passkey in place. Two laptops can both start as "Chrome on Windows", so this is where people tell them apart.',
        'Delete asks to confirm and names the passkey. Deleting the last one says what that costs.',
        'Set up another device opens the setup page.',
      ],
      scene: 'profile-security',
      sceneState: { state: 'list' },
      focus: {
        id: 'profile-passkey-list',
        note: {
          title: 'One place to check',
          points: [
            'Names and dates let people tell two passkeys apart before deleting one.',
          ],
        },
      },
    },
    {
      id: 'ready-profile-renamed',
      section: 'get-ready-primary',
      title: 'Renamed in place',
      lead: 'The pencil next to the name turns the row into a "Passkey name" field with Save and Cancel. After Save, the row shows the new name and a "Passkey renamed" message appears.',
      lookFor: ['"Work laptop" on the This device row', '"Passkey renamed"'],
      bullets: [
        'Enter saves and Escape cancels. Keyboard focus goes back to the pencil either way.',
        'An empty name is not saved: the field says "Enter a name."',
        'Renaming is on the web and desktop only. The mobile app has no passkey list, so someone with only a phone renames from a computer.',
      ],
      scene: 'profile-security',
      sceneState: { state: 'renamed' },
      focus: {
        id: 'profile-passkey-list',
        note: {
          title: 'Name it after adding',
          points: [
            'Adding stays one step. Naming happens here, when it matters.',
          ],
        },
      },
    },
    {
      id: 'ready-not-added',
      section: 'get-ready-recovery',
      title: 'Passkey not added',
      lead: 'If the person closes the Windows Hello prompt, or the device refuses, step 1 shows "Passkey not added" with Try again. The page can\'t tell a cancel from a block, so one message covers both.',
      lookFor: [
        'Try again',
        '"If your device said passkeys aren\'t allowed, ask your IT team."',
        'Step 2, already open',
      ],
      bullets: [
        "Step 2 stays open, so a computer that can't hold a passkey still leads to the phone.",
        'Skip for now stays in the footer.',
      ],
      scene: 'web-setup',
      sceneState: { state: 'not-added' },
      focus: {
        id: 'setup-step-1',
        note: {
          title: 'A way forward either way',
          points: ['Try again after a cancel. The phone after a block.'],
        },
      },
    },
    {
      id: 'ready-blocked',
      section: 'get-ready-recovery',
      title: 'Blocked by policy',
      lead: 'When the device reports that a policy blocks passkeys, Profile says so: "Passkeys are blocked on this device."',
      bullets: [
        'It says what to do next: add one on another device, or ask the IT team.',
        'When the device doesn\'t say why, the general "Passkey not added" message is shown instead.',
      ],
      scene: 'profile-security',
      sceneState: { state: 'blocked' },
      focus: {
        id: 'profile-passkeys-add',
        note: {
          title: 'Say why, then where to go',
          points: ['Another device, or the IT team.'],
        },
      },
    },
    {
      id: 'ready-recent-sign-in',
      section: 'get-ready-recovery',
      title: 'Log in again to add a passkey',
      lead: 'A passkey can be added only soon after logging in with Entra ID. When that time has passed, step 1 says so before the person tries.',
      lookFor: ['"Log in again to add a passkey"', 'Log out and log in again'],
      bullets: [
        'Logging in again brings the person back to Set up passkeys.',
        'The check comes before the Windows Hello prompt, so nobody gives a fingerprint only to be refused.',
      ],
      scene: 'web-setup',
      sceneState: { state: 'recent-sign-in' },
      focus: {
        id: 'setup-step-1',
        note: {
          title: 'A time limit with a way forward',
          points: ['One action, and it comes back here.'],
        },
      },
    },
    {
      id: 'ready-desktop-handoff',
      section: 'get-ready-apps',
      title: 'Desktop app: finish in the browser',
      lead: 'In the desktop app, Set up passkeys opens over the app the same way. Add passkey opens the default web browser beside the app window, which adds the passkey. Step 1 in the app says "Finish in your browser" and offers Open browser again.',
      lookFor: [
        'Finish in your browser and Open browser again, in the Set up passkeys window',
        'The browser window with its own Add passkey',
      ],
      bullets: [
        'Keyboard focus moves to "Finish in your browser" in the app, so it is announced.',
        'Return to the app brings them back, and step 1 shows Ready.',
        'If the add fails in the browser, the app shows "Passkey not added", with step 2 open.',
      ],
      scene: 'desktop-app',
      sceneState: { state: 'handoff' },
      focus: {
        id: 'enrollment-actions',
        note: {
          title: 'Two windows, one task',
          points: [
            'The add never starts by itself. The person presses Add passkey in the browser.',
          ],
        },
      },
    },
    {
      id: 'ready-expired',
      section: 'get-ready-apps',
      title: 'This setup page has expired',
      lead: 'The browser page the desktop app opens works only for a short time. If it runs out, the page says "This setup page has expired."',
      bullets: [
        'Try again starts over in one step, with no trip back to the app.',
        'This one-time page is called a setup page. "Link" means only the permanent setup address.',
      ],
      scene: 'desktop-app',
      sceneState: { state: 'ticket-expired' },
      focus: {
        id: 'desktop-browser',
        // The window fills most of the stage height, so a note would cover
        // it; the narrative carries the message.
        emphasis: 'lightbox',
      },
    },
    {
      id: 'ready-mobile-prompt',
      section: 'get-ready-apps',
      title: 'Mobile app: its own prompt',
      lead: 'The Mattermost app on a phone asks after log in, in a full-screen prompt: "Add a passkey on this phone".',
      lookFor: ['Add passkey', 'Skip for now', 'I already have a passkey'],
      bullets: [
        "Add passkey opens the phone's sign-in browser to add the passkey, then returns to the app.",
        "I already have a passkey closes the prompt, for someone who added one through the setup page in the phone's browser.",
        'After success, the app points to the computer: "Next: your computer", with the setup address.',
      ],
      scene: 'mobile-app',
      sceneState: { state: 'prompt', platform: 'ios' },
      focus: {
        id: 'mobile-prompt-actions',
        note: {
          title: 'Phone first works too',
          points: [
            'Someone who starts on the phone is sent to the computer next.',
          ],
        },
      },
    },
  ],
};
