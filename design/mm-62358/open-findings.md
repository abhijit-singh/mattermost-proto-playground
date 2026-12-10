# Open findings: mm-62358, verify attempt 1

Reviewer suggestions from this round, not tasks. Take one when it fits the frame and the chosen option and makes the design better; otherwise leave it.

## Line 2: Grounded in shipped behavior

- add: show the shipped Default category field, unchanged, on scene:new-channel and scene:channel-settings so those dialogs do not read as removing it. Standing rule: keep what ships. (verify.sample-1)
- remove: the Category name label on the personal create and rename modals, so they keep the shipped placeholder Name your category. (verify.sample-2)

## Line 4: State coverage

- defect: Create on scene:create-managed-error still assigns Launch pad and closes the modal (Workspace.tsx:297). Leave that channel unchanged and keep the modal open. (verify.sample-1)
- defect: New channel and Channel Settings accept a managed name shorter than 2 characters, then close. A 1-character name is ignored on create and, when the channel is already managed, Channel Settings clears it (Workspace.tsx:401). Keep the modal open and say the name needs at least 2 characters, or disable the commit until the name is empty or at least 2 characters. (verify.sample-3)

## Line 5: Accessibility

- defect: return focus to the menu button when a menu item closes the menu without opening a dialog. AnchoredMenu.tsx restores focus only on Escape. (verify.sample-1)

## Line 6: Copy

- add: when Create, Promote, or Rename stays disabled because the trimmed name is under 2 characters, say that next to the field. (verify.sample-1)
- defect: When a channel is muted, the sidebar channel menu says Unmute. Use the shipped string Unmute Channel (sidebar_left.sidebar_channel_menu.unmuteChannel). (verify.sample-3)

## Line 10: Trust and safety

- defect: renaming onto an existing managed name merges the categories (model.ts renameManaged calls assignManaged) without saying so. Block that name, or show the merge before Rename. (verify.sample-1)
- defect: Rename joins another managed category when the typed name matches, and the body does not say so (model.ts:437). Disable Rename when that name is already in use, or say the channels join that category. (verify.sample-3)
