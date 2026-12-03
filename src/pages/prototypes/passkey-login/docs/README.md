# Passkey login — docs

**[AI DRAFT]** One prototype shared by three Design Pass packets. Read the packet for the set you are working on first.

| Item                                                                                                                    | Link                                                               | Type        |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------- |
| Build prompt, set A round 1                                                                                             | `passkey-login-prompt.md`                                          | requirement |
| Parent frame, Gate G2 decisions                                                                                         | `design/passkey-login/frame.md`                                    | requirement |
| Set A frame (shell contract, fixed choices)                                                                             | `design/passkey-login-setup/frame.md`                              | requirement |
| Set A options, option B chosen at G4·A·1                                                                                | `design/passkey-login-setup/options.md`                            | requirement |
| Set A options review                                                                                                    | `design/passkey-login-setup/rounds/options-1/review.md`            | requirement |
| Set A state matrix                                                                                                      | `design/passkey-login-setup/state-matrix.yaml`                     | requirement |
| Set A copy                                                                                                              | `design/passkey-login-setup/copy.yaml`                             | requirement |
| Set A options critique                                                                                                  | `design/passkey-login-setup/critique-options.md`                   | background  |
| Shared research and control table                                                                                       | `design/passkey-login/research.md`                                 | background  |
| Web login base: David's build, email + OpenID + Passkey (2026-11-25)                                                    | `shots/login-web-base-email-openid-passkey.png`                    | requirement |
| Web login base, waiting: macOS passkey sheet over the card; the card's Log in button shows "Logging in..." (2026-11-25) | `shots/login-web-base-passkey-waiting-macos.png`                   | requirement |
| Mobile login base: shipped app, email + Microsoft (2026-12-01)                                                          | `shots/login-mobile-base-email-microsoft.png`                      | requirement |
| Admin base: David's System Console → Passkeys page (2026-11-24)                                                         | `shots/admin-base-system-console-passkeys.jpg`                     | requirement |
| Admin base: User Configuration page today (2026-11-24)                                                                  | `shots/admin-base-user-configuration.jpg`                          | requirement |
| David's placeholder mocks (01 prompt, 03 Profile list)                                                                  | Kept outside this repo with the spec references; placeholders only | background  |
| Tech spec, passkey login                                                                                                | Kept outside this repo with the spec references                    | background  |

## Sets and scenes

| Set           | Packet                 | Scenes                                                                                                                                                                              |
| ------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Get ready (A) | `passkey-login-setup`  | Web setup, Phone browser, Desktop app, Mobile app, Profile, Email                                                                                                                   |
| Get in (B)    | `passkey-login-signin` | Web log in, Desktop log in, Mobile log in. The login screens start from the three base shots above and change only what passkey needs (reviewer, 2026-12-01).                       |
| Run it (C)    | `passkey-login-admin`  | Passkeys page, Admin bar, Admin user page, Notify email, Site URL warning. Option A on the two admin base shots above (G4·C·1), plus the HC3 admin bar; S13 from shipped code (HC5) |

To add a set: append scenes to `SCENES` in `passkeyLogin.scenes.ts`, add components to `scenes/index.ts`, and clear `disabled` on the set in `SETS`.

## Stand-ins

OS passkey dialogs, browser chrome, the desktop app title bar and the QR code are stand-ins. Each is labeled in code; OS dialogs carry a visible "Stand-in" caption. Reviewer notes (David questions, variants) render only in the review bar above the stage, never in product UI.
