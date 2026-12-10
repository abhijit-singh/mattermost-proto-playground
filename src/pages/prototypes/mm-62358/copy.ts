/**
 * Strings for the managed-category prototype.
 * `enKey` is a shipped webapp catalog id. New strings have no key yet.
 */

export const copy = {
  channels: 'CHANNELS',
  directMessages: 'DIRECT MESSAGES',
  favorites: 'FAVORITES',
  createNewCategory: 'Create New Category',
  deleteCategory: 'Delete Category',
  muteCategory: 'Mute Category',
  unmuteCategory: 'Unmute Category',
  renameCategory: 'Rename Category',
  markAsRead: 'Mark category as read',
  sort: 'Sort',
  sortManually: 'Manually',
  sortAlpha: 'Alphabetically',
  sortRecent: 'Recent activity',
  sortSubmenu: 'Sort submenu',
  categoryOptions: (name: string) => `${name} category options`,
  create: 'Create',
  cancel: 'Cancel',
  delete: 'Delete',
  nameYourCategory: 'Name your category',
  dragHelp: 'Drag channels into this category to organize your sidebar.',
  deleteTitle: 'Delete this category?',
  deleteHelp: (name: string) =>
    `Channels in ${name} will move back to the Channels and Direct messages categories. You're not removed from any channels.`,
  createManagedCategory: 'Create Managed Category',
  promoteToManaged: 'Promote to Managed Category',
  promote: 'Promote',
  addChannels: 'Add Channels to Category',
  removeChannels: 'Remove Channels',
  add: 'Add',
  remove: 'Remove',
  rename: 'Rename',
  categoryName: 'Category name',
  channelsField: 'Channels',
  chooseChannels: 'Choose channels',
  selectOrType: 'Select category or type a new one',
  createNewPrefix: 'Create new category: ',
  createBody:
    "Everyone in the channels you add will see those channels in this category. They can't drag them out. To change it later, edit Managed category in Channel Settings.",
  promoteBody: (category: string) =>
    `Everyone in the channels below will see them in this category. They can't drag them out. Anything listed as staying remains in ${category}. A name already used by a managed category adds these channels to that category. To change it later, edit Managed category in Channel Settings.`,
  renameBody:
    'This renames the category on the channels you can see. A channel you have not joined keeps its current category name. A member who is in both a channel you rename and a channel you have not joined will see two categories.',
  removeBody: (name: string) =>
    `Everyone in a channel you remove will see it leave ${name} and return to their own sidebar. You're not removing anyone from a channel. If you remove every channel you can see, ${name} leaves your sidebar. To put a channel back, set Managed category in Channel Settings.`,
  unchanged: (channel: string) =>
    `${channel} is unchanged. Choose Create to try again.`,
  stayingIn: (category: string) => `Staying in ${category}`,
  moving: 'Moving',
  channelsYouCanSee: 'Channels you can see',
  directMessage: 'Direct message',
  groupMessage: 'Group message',
  accessDenied: 'An access policy denies changing this channel',
  moveTo: 'Move to...',
  moveToDisabled:
    "Channels in managed categories can't be moved from here. Edit the Channel Settings to change its category.",
  favorite: 'Favorite',
  removeFromFavorites: 'Remove from Favorites',
  favoriteDisabled: 'Channels in managed categories cannot be favorited.',
  muteChannel: 'Mute Channel',
  unmuteChannel: 'Unmute',
  markChannelRead: 'Mark as Read',
  leaveChannel: 'Leave Channel',
  closeConversation: 'Close Conversation',
  newCategory: 'New Category',
  channelOptions: 'Channel options',
  createChannelTitle: 'Create a new channel',
  createChannel: 'Create channel',
  channelName: 'Channel name',
  channelNamePlaceholder: 'Enter a name for your new channel',
  managedLabel: 'Managed category (optional)',
  managedPlaceholder: 'Choose a managed category (optional)',
  channelSettingsTitle: 'Channel Settings',
  info: 'Info',
  unsaved: 'You have unsaved changes',
  save: 'Save',
  undo: 'Undo',
  noChannels: 'No channels',
  assignBody: (channel: string, category: string) =>
    channel
      ? `Everyone in the ${channel} channel will see it in the ${category} category. They can't drag it out.`
      : `Everyone in this channel will see it in the ${category} category. They can't drag it out.`,
} as const;
