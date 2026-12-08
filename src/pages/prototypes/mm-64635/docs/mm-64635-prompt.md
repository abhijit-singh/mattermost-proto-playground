# Deleted attribute warnings

Tweak of System Console Membership Policies. Desktop only. Every page is built
on the compass-design admin-console layout and matches the shipped screens,
except for the deleted-attribute marks below.

Starting state: Clearance was deleted from Attribute Management (shipped flow,
unchanged), and the Mission rooms policy still has a rule that uses it.

Scenes:

1. `policy-list-deleted-attribute` — Membership Policies. Mission rooms has a warning icon beside its name; the tooltip names Clearance. The row opens the policy.
2. `policy-detail-deleted-attribute` — Edit Membership Policy for Mission rooms. A warning notice in the rules panel names Clearance. The Clearance rule shows a warning icon in place of its type icon. Removing that rule clears the notice. The warning does not say members gained or lost access.
