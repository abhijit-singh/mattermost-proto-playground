# mm-62358

Tier: prototype
Size: large
Compliance: true
Chosen option: A
Chosen by: autopilot
Risk: 5 (designer)

## Approval

Decider: Cursor Agent. The person who started this run is the decider and may assign the pull request to someone else.

A designer should be involved. Team-wide categories change the channel sidebar for every member, and the source leaves open who may create or promote them. That touches global chrome and a who-can-do-what decision, so the risk is at least 2 and compliance is on. This is a recommendation, not a gate.

## Needs confirmation

- outcome_headline: [INFERRED] Allow admins to create default sidebar categories and assign channels to them (added_by: triage)
- lighthouse_name: [AI DRAFT] No lighthouse customer is named in the source (added_by: unspecified)
- verified: [AI DRAFT] Not verified (added_by: unspecified)
- question: Who can promote an existing personal category to team-wide? The source marks this TBD. Answer: Team admins and system admins. Channel admins keep the shipped per-channel Managed category field and cannot promote a whole personal category. Members cannot promote. (added_by: frame)
- question: Does "team-wide category" mean the shipped managed category, or a new kind of category? Answer: The shipped managed category. This run does not add a second type, and it does not change Default category or the System Console Channel category sorting toggle. (added_by: frame)
- question: What does "manage all categories in the channels view" include? Answer: In the current team's channel sidebar, a system admin sees every team-wide category built from channels they can already read, and can rename it, add a channel, or remove a channel. They do not see private channels they have not joined. There is no separate delete-category control. The category leaves the sidebar when its last visible channel is removed, which is how managed categories already disappear. (added_by: frame)
- question: Can a team-wide category exist with no channels? Answer: No. Create names the category and assigns at least one channel. The sidebar shows the category only when a visible channel is in it. (added_by: frame)
- question: Is the unread Figma file "Default Channels - Team Settings" the spec? Answer: No. The issue lists it as a related design. This run follows the issue's proposed solution and the shipped category screens. A team-settings page for default channels is out of scope unless research opens that file and it is this same feature. (added_by: frame)
- baseline_images: not compared with shipped screens (added_by: frame)

This draft was not posted.
