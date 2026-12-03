import type { PasskeyWalkthroughSet } from './passkeyLoginWalkthrough';

/**
 * [AI DRAFT] "Run it" (set C) walkthrough steps: the admin's story on
 * System Console → Passkeys. Setup day first (coverage and the email), then
 * outage day (turn on, the admin bar, who turned it on, turn off and the
 * session window), then the states where passkey login can't run, the
 * session length, one user's passkeys and the Site URL host warning.
 *
 * Section ids start with `run-it-`, step ids with `run-`. Set C scenes have
 * no platform switch. Focus ids are stamped (`data-wt-focus`) in
 * ConsolePasskeysScene (`console-login-state`, `console-page-notice`,
 * `console-coverage`, `console-login-setting`), ChangeList
 * (`console-recent-changes`), AdminConfirmModal (`admin-confirm`, the open
 * confirm), ManageTokensModal (`manage-tokens-token`), AdminPasskeyBar
 * (`admin-passkey-bar`), EmailPreview via NotifyEmailScene
 * (`notify-email-body`), AdminUserScene (`admin-user-passkeys`,
 * `admin-user-sessions-notice`) and SiteUrlScene (`site-url-field`,
 * `site-url-held-notice`).
 */
export const runItWalkthrough: PasskeyWalkthroughSet = {
  sections: [
    { id: 'run-it-overview', label: 'Run it: overview' },
    { id: 'run-it-coverage', label: 'Run it: who has no passkey' },
    { id: 'run-it-on', label: 'Run it: turn passkey login on' },
    { id: 'run-it-trace', label: 'Run it: who turned it on' },
    { id: 'run-it-off', label: 'Run it: turn it off' },
    { id: 'run-it-blocked', label: "Run it: when it can't run" },
    { id: 'run-it-session', label: 'Run it: passkey session length' },
    { id: 'run-it-user', label: "Run it: one user's passkeys, the Site URL" },
  ],
  steps: [
    {
      id: 'run-intro',
      section: 'run-it-overview',
      title: 'One page to run passkey login',
      lead: '[AI DRAFT] System Console → Authentication → Passkeys is where an admin sees whether passkey login is on, who or what turned it on and when, how long passkey sessions last, and who has no passkey yet. Here it is on setup day: enrollment is on, login is off.',
      lookFor: [
        'The two settings, as True / False radios behind the page Save',
        'The line under "Enable passkey login": off since Nov 24, 2026, set by @sam.ops using mmctl',
      ],
      bullets: [
        'First, who has no passkey and how to reach them by email.',
        'Then turning login on, what every admin sees, and how to trace who turned it on.',
        "Then turning it off, the states where it is blocked, the session length, and one user's passkeys.",
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'default' },
      focus: {
        id: 'console-login-setting',
        note: {
          title: 'State, actor and time',
          points: ['Every change to the login setting says who made it.'],
        },
      },
    },

    {
      id: 'run-coverage',
      section: 'run-it-coverage',
      title: 'Who has no passkey',
      lead: 'Passkey coverage sits below the settings: "360 of 1,600 active users haven\'t added a passkey."',
      lookFor: [
        'Email users without a passkey, and Download all users, in the panel header',
        'Search, and No passkey / Has a passkey / All',
      ],
      bullets: [
        'Each row shows the number of passkeys, the latest one by name, when it was last used and when the user was last emailed.',
        'Download all users saves every active user with a Passkeys column, whatever the filter.',
        'The actions stay in the header so they show while the list is collapsed.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'coverage-list' },
      focus: { id: 'console-coverage' },
    },
    {
      id: 'run-notify-confirm',
      section: 'run-it-coverage',
      title: 'Email them a setup link',
      lead: 'Most people who haven\'t added a passkey rarely open Mattermost, so the reminder goes by email. The confirm says who gets it and who is skipped: "Email 320 users without a passkey?"',
      bullets: [
        'Users emailed in the last 7 days are skipped (40 here), so nobody is emailed twice in a week.',
        "The link goes only to this server's own setup page.",
        "The confirm opens over the page as it is. Send keeps the page's state and any unsaved edits.",
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'notify-confirm' },
      focus: { id: 'admin-confirm' },
    },
    {
      id: 'run-notify-sent',
      section: 'run-it-coverage',
      title: 'Sent, and not sent twice',
      lead: 'After Send, a message says "Email sent to 320 users." The panel says when they were last emailed, and the Last emailed column fills in.',
      lookFor: [
        'Last emailed Dec 1, 2026 to 320 users.',
        'The email action, disabled, with when it opens again',
      ],
      bullets: [
        'Everyone without a passkey is now inside the 7-day wait, so the action is disabled and the panel says the date it opens again.',
        'The disabled button stays reachable by keyboard and is read with its reason.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'notify-sent' },
      focus: { id: 'console-coverage' },
    },
    {
      id: 'run-notify-email',
      section: 'run-it-coverage',
      title: 'What they get',
      lead: 'The email asks the user to add a passkey on their computer and their phone, and says it takes a few minutes. Set up your devices opens the setup page from setup day.',
      bullets: [
        'It says the email came from the System Console and to ask the system administrator with questions.',
        'It says nothing about outages. It only asks people to get ready.',
      ],
      scene: 'notify-email',
      sceneState: { state: 'email' },
      focus: { id: 'notify-email-body' },
    },

    {
      id: 'run-confirm-on',
      section: 'run-it-on',
      title: 'Turn it on, knowing what it skips',
      lead: 'The admin sets "Enable passkey login" to True and saves. Before anything changes, the confirm says what turning it on means.',
      lookFor: [
        "While it's on, Entra ID's policy and device checks are skipped for passkey logins.",
        'Users disabled in Entra ID but still active in Mattermost can log in with a passkey.',
        "360 active users can't log in this way, and passkey sessions end 24 hours after logging in",
      ],
      bullets: [
        'The confirm follows the shipped "Save and Disable Guest Access?" pattern: a question, what happens, then "Turn on passkey login" or Cancel.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'confirm-on' },
      focus: {
        id: 'admin-confirm',
        note: {
          title: 'The cost, before Save',
          points: ['Checks skipped, who can still get in, who is left out.'],
        },
      },
    },
    {
      id: 'run-on',
      section: 'run-it-on',
      title: 'On, and said so',
      lead: 'Once it is on, the line under the setting says who turned it on, when, and how long passkey sessions last: "Turned on by @alex.admin in the System Console on Dec 1, 2026 at 3:02 PM EST. Passkey sessions end 24 hours after logging in."',
      lookFor: [
        'The warning bar across the top',
        'The notice "Who can log in with a passkey"',
        'The command to turn it off from a script',
      ],
      bullets: [
        'Screen readers hear "Saved. Passkey login is on.", and keyboard focus moves to this line.',
        'The notice repeats the sentence about users disabled in Entra ID once on this page. The bar carries the skipped checks.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'on' },
      focus: { id: 'console-login-state' },
    },
    {
      id: 'run-bar',
      section: 'run-it-on',
      title: 'Every admin sees it',
      lead: 'While passkey login is on, every system admin sees a bar above the app on every page: "Passkey login is on. While it\'s on, Entra ID\'s policy and device checks are skipped for passkey logins."',
      lookFor: ['Review setting'],
      bullets: [
        "It can't be dismissed while login is on, so a script that turned it on with nobody watching is still seen.",
        'Review setting opens the Passkeys page.',
      ],
      scene: 'admin-bar',
      sceneState: { state: 'admin' },
      focus: {
        id: 'admin-passkey-bar',
        note: {
          title: 'Admins only',
          points: ['Shown on every page while login is on.'],
        },
      },
    },
    {
      id: 'run-bar-regular',
      section: 'run-it-on',
      title: 'Members and guests see nothing',
      lead: "The same app, for someone who isn't a system admin: no bar. Members and guests don't need to know which way the System Console is set.",
      scene: 'admin-bar',
      sceneState: { state: 'regular-user' },
    },

    {
      id: 'run-by-token',
      section: 'run-it-trace',
      title: 'Turned on by a script',
      lead: 'This is where Review setting lands. A monitor script turned it on with a personal access token: "Turned on by the token idp-monitor (owner @sam.ops)". The token name is a link.',
      lookFor: ['The token name, as a link'],
      bullets: [
        'When mmctl does it, the line says "@sam.ops using mmctl". From the System Console, it names the admin.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'on-by-token' },
      focus: { id: 'console-login-setting' },
    },
    {
      id: 'run-token-manage',
      section: 'run-it-trace',
      title: 'The token, one click away',
      lead: 'The token name opens the shipped Manage Personal Access Tokens view for its owner. Delete revokes the token at once, as it does today.',
      lookFor: [
        "If you delete this token, its script can't turn passkey login off. Passkey login stays as it is.",
      ],
      bullets: [
        "Deleting the token doesn't turn passkey login off. The line says so before Delete, so nobody mistakes one for the other under pressure.",
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'token-manage' },
      focus: { id: 'manage-tokens-token' },
    },
    {
      id: 'run-actor-unknown',
      section: 'run-it-trace',
      title: "When it isn't recorded",
      lead: 'If the server didn\'t record who turned it on, the line gives the time and where to look: "Who turned it on isn\'t recorded; check the server audit log."',
      bullets: [
        "Where a Shared Cloud admin can read and export that log is still being confirmed. The pointer changes if they can't.",
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'actor-unknown' },
      focus: { id: 'console-login-state' },
    },

    {
      id: 'run-confirm-off',
      section: 'run-it-off',
      title: 'Turn it off',
      lead: 'Entra ID is back. Setting login to False and saving opens a confirm that says what happens to people already in: nobody is logged out, and their sessions end "by Dec 2, 2026 at 4:10 PM EST at the latest".',
      lookFor: [
        'Open login pages stop showing Passkey after they reload',
        "To end sessions sooner: revoke users' sessions from the Users list or the API",
        'The token that turned it on is still active',
      ],
      bullets: [
        "When a token turned it on and hasn't been deleted, the confirm warns that its script can turn passkey login back on.",
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'confirm-off' },
      focus: { id: 'admin-confirm' },
    },
    {
      id: 'run-off-after',
      section: 'run-it-off',
      title: 'The window, with an end',
      lead: 'After the save, the line says who turned it off and when the last passkey session ends: "Passkey sessions started before it was turned off end by Dec 2, 2026 at 4:10 PM EST."',
      lookFor: ['Who turned it off, and when the last passkey session ends'],
      bullets: [
        'The state line carries the window: who turned it off, and when the last passkey session ends.',
        'Where the latest session start isn\'t known, the line says sessions end "within 24 hours" instead.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'off-after-cycle' },
      focus: {
        id: 'console-login-setting',
        note: {
          title: 'A bounded window',
          points: ['Who turned it on, who turned it off, and when it ends.'],
        },
      },
    },

    {
      id: 'run-unavailable',
      section: 'run-it-blocked',
      title: 'Blocked: the Site URL uses http',
      lead: 'Passkeys need an HTTPS Site URL. Here the monitor saved login as on while the Site URL uses http, so the page says "Passkeys aren\'t available on this server" and what to change.',
      lookFor: [
        'Go to Web Server',
        'The line: "Saved as on, but blocked… it stays off until you confirm it here."',
      ],
      bullets: [
        'There is no bar: nothing is running.',
        "Email users without a passkey is disabled, with its reason: a setup link wouldn't work yet.",
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'unavailable' },
      focus: { id: 'console-page-notice' },
    },
    {
      id: 'run-site-url-http',
      section: 'run-it-blocked',
      title: 'Fix the Site URL',
      lead: "Go to Web Server opens the shipped Web Server page. A hint under Site URL says passkey login is saved as on and won't turn on by itself once the address uses HTTPS.",
      bullets: [
        'Changing http to https keeps the host name, so Save applies at once.',
      ],
      scene: 'site-url-warning',
      sceneState: { state: 'http-blocked' },
      focus: { id: 'site-url-field' },
    },
    {
      id: 'run-https-saved',
      section: 'run-it-blocked',
      title: "It doesn't turn on by itself",
      lead: 'After the HTTPS save, passkey login stays off. The page says it is waiting for confirmation and links back to Passkeys.',
      lookFor: [
        'Passkey login is waiting for your confirmation',
        'Go to Passkeys',
      ],
      bullets: [
        "Turning it on skips Entra ID's checks, so it never starts without an admin reading what that means.",
        'The notice is announced, and keyboard focus moves to it.',
      ],
      scene: 'site-url-warning',
      sceneState: { state: 'https-saved' },
      focus: { id: 'site-url-held-notice' },
    },
    {
      id: 'run-blocked-cleared',
      section: 'run-it-blocked',
      title: 'Review and turn on',
      lead: 'Back on Passkeys, the notice says why it is waiting. Review and turn on opens the same confirm as before, with the skipped checks, who can still get in and the session bound.',
      bullets: [
        'Confirming records the admin who confirmed, at that time.',
        'Setting it to False instead saves without the wind-down confirm, because no passkey session could have started. The line then says it never turned on.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'blocked-cleared' },
      focus: { id: 'console-page-notice' },
    },
    {
      id: 'run-unavailable-flag',
      section: 'run-it-blocked',
      title: 'Not available on this server',
      lead: 'When passkeys aren\'t turned on for this server at all, the page says "Contact Mattermost support to make passkeys available on this server."',
      bullets: [
        'The login radios are disabled, and the line under them says why.',
        'The email action is disabled too, with the same reason as before.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'unavailable-flag' },
      focus: { id: 'console-page-notice' },
    },

    {
      id: 'run-confirm-session',
      section: 'run-it-session',
      title: 'Change the session length',
      lead: 'Passkey session length sets how long a passkey session lasts, with no upper limit. The field starts at 24. Saving a new length opens a confirm: "Passkey sessions started from now on end 12 hours after logging in, instead of 24."',
      bullets: [
        'It also says sessions already open keep their end time. That behavior is still being confirmed.',
        'A number below 1 is refused at the field, and focus moves to the error.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'confirm-session' },
      focus: { id: 'admin-confirm' },
    },
    {
      id: 'run-session-saved',
      section: 'run-it-session',
      title: 'Recorded, with who and when',
      lead: 'The length bounds every passkey session. After the save, the field shows 12 and the state line says passkey sessions end 12 hours after logging in.',
      bullets: [
        'The line under passkey login says passkey sessions end 12 hours after logging in.',
      ],
      scene: 'console-passkeys',
      sceneState: { state: 'session-saved' },
      focus: { id: 'console-login-state' },
    },

    {
      id: 'run-user-passkeys',
      section: 'run-it-user',
      title: "One user's passkeys",
      lead: "On a user's System Console page, a Passkeys panel sits under the shipped card. It lists each passkey by the name the user gave it, with when it was added and last used.",
      lookFor: [
        '"Work laptop", renamed from Edge on Windows',
        'Delete on each passkey',
      ],
      bullets: [
        "Authentication Method stays OpenID Connect. A passkey is an extra way to log in. It doesn't change the sign-in method.",
      ],
      scene: 'admin-user',
      sceneState: { state: 'has-passkeys' },
      focus: { id: 'admin-user-passkeys' },
    },
    {
      id: 'run-user-delete',
      section: 'run-it-user',
      title: 'Delete a lost passkey',
      lead: "Delete names the passkey and says what it does and doesn't do: the user can no longer log in with it, but sessions it already started stay open.",
      bullets: [
        "It says the next step is on this same page: revoke the user's sessions.",
      ],
      scene: 'admin-user',
      sceneState: { state: 'delete-confirm' },
      focus: { id: 'admin-confirm' },
    },
    {
      id: 'run-user-deleted',
      section: 'run-it-user',
      title: 'Then revoke sessions',
      lead: 'After the delete, a notice in the panel offers Revoke sessions, and says it logs the user out on every device, not only the sessions this passkey started.',
      bullets: [
        'Revoke sessions opens the shipped Revoke Sessions confirm, with its shipped words.',
        'Keyboard focus moves to the notice after the delete.',
      ],
      scene: 'admin-user',
      sceneState: { state: 'deleted' },
      focus: { id: 'admin-user-sessions-notice' },
    },
    {
      id: 'run-site-url-host',
      section: 'run-it-user',
      title: 'Changing the host name',
      lead: "A passkey works only for the host name it was made for. On Web Server, changing the Site URL's host shows a warning under the field: every passkey stops working, and 1,240 users will need to add one again.",
      lookFor: ['The warning under Site URL'],
      bullets: [
        'Save opens "Save and change the host name?" with Change host name as a destructive action.',
        'A change that keeps the host name, such as http to https, saves at once as it does today.',
      ],
      scene: 'site-url-warning',
      sceneState: { state: 'host-changed' },
      focus: { id: 'site-url-field' },
    },
  ],
};
