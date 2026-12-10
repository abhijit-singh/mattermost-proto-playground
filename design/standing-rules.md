# Standing design rules

Rules Abhijit has decided. Frame, explore, build and critics follow them. A critic reports a broken rule as a finding; it doesn't fail the round. If a rule looks wrong for a case, ask at the top of the PR.

1. **Keep what ships.** Anything the change doesn't touch stays exactly as shipped: layout, copy, casing, emphasis.
2. **Be consistent.** Use the term the product already uses (search `en.json`). Show the same thing the same way everywhere: same words, same indicator, same severity.
3. **New elements use Compass.** Where the screen has no clear precedent, use the Compass component with its defaults.
4. **Extend before you add.** If a new option fits in a group that's already on the screen, put it there. Add a new row or section only when nothing fits.
5. **The brief suggests; it doesn't decide.** UI described in the ticket or brief is a suggestion. Check it against the screen, pick the best fit, and say why if you differ.
6. **Use the lightest signal that works.** Flag a problem with the lightest treatment the user will notice where they make the decision. Keep it forgiving: easy to fix or undo.
7. **Escalate only with a next step.** A notice, warning or error offers the next step right there. If that user has no next step they can take, don't escalate.
8. **Explain once, point exactly.** In the System Console, explain a problem once in a page-level section notice, and mark where it is with an indicator on the row or field.
9. **The product UI shows only what that user would really see.** Nothing they can't access (names, counts or details), and no notes for reviewers.
10. **One case isn't a rule.** Don't generalize from a one-off exception in a single PR.

## Area decisions

Product decisions for one area, in the words of the person who made them. A person adds a line, with who, when and where. A run never writes here. Research copies the lines that apply into `## Prior decisions`.

### Access policies and user attributes

System Console: attribute-based access policies, and the user attributes they use.

- **AP1.** Deleting a user attribute does not remove anyone's access. "We keep the assigned values and rules until the policy is updated or modified." The policy needs updating, and the notices and indicators say so. Do not tell an admin that members will lose access, and do not make the warning heavier on that ground. (Abhijit Singh, 2026-12-08, [MM-64635 trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/1))
- **AP2.** Removing a rule that uses a deleted attribute can widen access. There is no warning for that. It is out of scope. (Abhijit Singh, 2026-12-08, [MM-64635 trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/1))
- **AP3.** The confirmation for deleting an attribute stays as shipped. It does not name the policies that use the attribute. (Abhijit Singh, 2026-12-08, [MM-64635 trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/1))
- **AP4.** "This cannot be undone" stays as shipped. (Abhijit Singh, 2026-12-08, [MM-64635 trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/1))
- **AP5.** The row action is "Remove row", as shipped. (Abhijit Singh, 2026-12-08, [MM-64635 trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/1))

### Content review (Data Spillage)

Quarantine for Review, content reviewers, and the per-channel reviewer settings.

- **CR1.** Quarantine for Review stays hidden when the channel has no eligible reviewer. (Abhijit Singh, 2026-12-08, [Data Spillage trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/2))
- **CR2.** There is no notice for a report that cannot be delivered. "The case won't happen since we're hiding the quarantine message button in such cases." (Abhijit Singh, 2026-12-08, [Data Spillage trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/2))
- **CR3.** There is no alert when a channel loses its last reviewer. (Abhijit Singh, 2026-12-08, [Data Spillage trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/2))
- **CR4.** Manage Content Reviewers is given to channel admins by default. (Abhijit Singh, 2026-12-08, [Data Spillage trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/2))
- **CR5.** The reviewer picker in a channel offers only people who can read the channel: for a private channel, its members; for a public channel, anybody on the team. (Abhijit Singh, 2026-12-08, [Data Spillage trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/2))
- **CR6.** Turning the per-channel setting off keeps the stored values and ignores them, so turning it back on restores them. (Abhijit Singh, 2026-12-08, [Data Spillage trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/2))
- **CR7.** Backup reviewers are for later. Keep them in the prototype, apart from the main flow. (Abhijit Singh, 2026-12-08, [Data Spillage trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/2))
- **CR8.** A reviewer who cannot read the channel gets a direct message and then a 403. That is a shipped bug and out of scope for now. (Abhijit Singh, 2026-12-08, [Data Spillage trial](https://github.com/abhijit-singh/mattermost-proto-playground/pull/2))
