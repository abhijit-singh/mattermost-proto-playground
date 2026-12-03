# Build prompt — set A "Get ready", round 1

**Requirement.** Design Pass build stage for child packet `passkey-login-setup`. Gated, compliance on, tier prototype. The decider picked option B, "One setup page, computer then phone", at gate G4·A·1.

Summary of the ask:

- One shared prototype at `src/pages/prototypes/passkey-login/` with `PrototypeTopNav` + `SceneSwitcher`; scenes grouped by set ("Get ready" built; "Get in" and "Run it" left for sets B and C) and a scenes registry the later sets append to.
- Shared primitives in `components/`: the system-browser page shell (SC-1), the Profile → Security tab, a desktop app window, OS passkey sheet stand-ins (macOS Touch ID, Windows Hello, iOS Face ID, Android), and the email preview.
- Scenes: the web setup page `/passkeys/setup` (skippable interstitial, step 1 "This computer", step 2 "Your phone" with QR, short link, app path and live confirmation); the phone browser side of step 2; the desktop app with the hand-off to the default browser in ticket mode; the mobile app native prompt, ticket-mode browser, "Return to the app" and in-app success; Profile → Security → Passkeys; the "passkey added" email.
- States: happy path, empty, can't create / blocked by policy, not supported (needs a David answer), recent-sign-in limit (and the inline re-auth option), expired ticket, limit of 10, already registered, passkey-session restriction (and the 24-hour line), the email.
- Copy from the options "Key copy" table and SC-1 to SC-6. "Log in" for the action, "sign-in" for the noun. Product copy never uses the forbidden credential word. Provider label "Entra ID". Neutral sample server "Team Chat" at chat.example.com; no customer name or branding.
- Accessibility: keyboard and screen reader on the setup page and browser pages; `aria-live` for "Waiting for your device…" and the live confirmation; focus moves to the result; a single column that works at 320 px. Designed for conformance, never claimed as compliant.
- Reviewer aids (David questions, Q-numbers, variants) stay out of product UI.
