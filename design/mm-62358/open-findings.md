# Open findings: mm-62358, round 3

Reviewer suggestions from this round, not tasks. Take one when it fits the frame and the chosen option and makes the design better; otherwise leave it.

## Line 2: Grounded in shipped behavior

- defect: when a channel is muted, use "Unmute Channel" (`sidebar_left.sidebar_channel_menu.unmuteChannel`), not "Unmute" (`copy.ts:66`). (critique.sample-2)

## Line 3: Compass fidelity

- defect: use --spacing-xxl between floating-label fields, and set headerDivider and footerDivider off on NewChannelModal and ChannelSettingsModal (critique.sample-1)
- defect: set `.form` gap to `var(--spacing-xxl)` so floating-label fields use the 24px form rhythm (`forms.module.scss:4`). (critique.sample-2)
- defect: pass headerDivider={false} and footerDivider={false} from ModalFrame for New channel, personal create, personal rename, and delete, whose bodies stay short (critique.sample-3)

## Line 5: Accessibility

- add: when create, promote, rename, add, or remove finishes, announce the sidebar change with a status live region (`Workspace.tsx:297`). (critique.sample-2)
- defect: drop padding="compact" on the category IconButton in CategorySidebar.tsx so the menu target stays 24px (critique.sample-3)

## Line 6: Copy

- add: when Create is disabled, say the name needs at least 2 characters and at least one channel (critique.sample-1)
- add: when Create, Promote, or Rename stays disabled because the trimmed name is shorter than 2 characters, say the name needs at least 2 characters (`Modals.tsx:186`). (critique.sample-2)

## Line 10: Trust and safety

- add: on "An access policy denies changing this channel" (`copy.ts:58`), say who can make the change. (critique.sample-2)
