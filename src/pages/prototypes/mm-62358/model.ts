import { copy } from './copy';

export type Role =
  | 'team-admin'
  | 'system-admin'
  | 'channel-admin'
  | 'member'
  | 'other-team-admin';

export type ChannelKind = 'public' | 'private' | 'direct' | 'group';

export type Channel = {
  id: string;
  name: string;
  kind: ChannelKind;
  /** Direct messages only. */
  avatar?: string;
};

export type CategoryKind =
  'managed' | 'favorites' | 'custom' | 'channels' | 'direct';

export type Category = {
  id: string;
  label: string;
  kind: CategoryKind;
  channelIds: string[];
};

export type SceneId =
  | 'team-admin-menu'
  | 'create-managed-empty'
  | 'create-managed-ready'
  | 'create-managed-loading'
  | 'create-managed-error'
  | 'new-channel'
  | 'channel-settings'
  | 'channel-admin-menu'
  | 'promote-menu'
  | 'promote-confirm'
  | 'system-admin-menu'
  | 'rename-category'
  | 'add-channels'
  | 'remove-channels'
  | 'member-sidebar'
  | 'team-admin-header'
  | 'other-team-admin';

export type CreatePhase = 'edit' | 'loading' | 'error';

export type InitialModal =
  | {
      type: 'create';
      phase: CreatePhase;
      name: string;
      channelIds: string[];
    }
  | { type: 'promote'; categoryId: string }
  | { type: 'rename'; categoryId: string; name: string }
  | { type: 'add'; categoryId: string; channelIds: string[] }
  | { type: 'remove'; categoryId: string; channelIds: string[] }
  | { type: 'new-channel'; name: string; managedName: string }
  | { type: 'settings'; channelId: string; managedName: string };

export type SceneSpec = {
  id: SceneId;
  label: string;
  manifest: string;
  role: Role;
  /** Sidebar before this scene's write. */
  snapshot: 'organizing' | 'shared';
  openCategoryId?: string;
  openChannelId?: string;
  modal?: InitialModal;
};

export const MANAGED_READY_NAME = 'Customer launch reviews';
export const MANAGED_CATEGORY_ID = 'customer-launch';
export const PROJECT_ORION = 'project-orion';
export const CHANNELS_CATEGORY = 'channels';
export const DIRECT_CATEGORY = 'direct';
export const FAVORITES_CATEGORY = 'favorites';
export const UNCHANGED_CHANNEL_ID = 'launch-pad';

/** Created on the new-channel scene. Shown once it has landed, on the member sidebar only. */
export const CREATED_CHANNEL: Channel = {
  id: 'weekly-status',
  name: 'Weekly status',
  kind: 'public',
};

export const CHANNELS: Channel[] = [
  { id: 'town-square', name: 'Town Square', kind: 'public' },
  { id: 'off-topic', name: 'Off-Topic', kind: 'public' },
  { id: 'launch-pad', name: 'Launch pad', kind: 'public' },
  { id: 'release-notes', name: 'Release notes', kind: 'public' },
  { id: 'design-crit', name: 'Design crit', kind: 'public' },
  { id: 'roadmap', name: 'Roadmap', kind: 'public' },
  { id: 'incident-room', name: 'Incident room', kind: 'private' },
  { id: 'budget', name: 'Budget', kind: 'public' },
  { id: 'aiko', name: 'Aiko Tan', kind: 'direct' },
  { id: 'design-sync', name: 'Design sync', kind: 'group' },
  { id: 'emma', name: 'Emma Novak', kind: 'direct' },
];

const CHANNEL_MAP = new Map(
  [...CHANNELS, CREATED_CHANNEL].map((channel) => [channel.id, channel]),
);

export function channelById(id: string): Channel {
  const channel = CHANNEL_MAP.get(id);
  if (!channel) {
    throw new Error(`Unknown channel ${id}`);
  }
  return channel;
}

/** Joined channels only. Private channels this role has not joined are omitted. */
export function joinedChannels(role: Role): Channel[] {
  switch (role) {
    case 'team-admin':
    case 'system-admin':
      return CHANNELS;
    case 'channel-admin':
    case 'member':
    case 'other-team-admin':
      return CHANNELS.filter(
        (channel) => channel.id !== 'incident-room' && channel.id !== 'budget',
      );
    default: {
      const neverRole: never = role;
      return neverRole;
    }
  }
}

export function canAssign(channel: Channel): boolean {
  if (channel.kind === 'direct' || channel.kind === 'group') return false;
  if (channel.id === 'budget') return false;
  return true;
}

export function stayReason(channel: Channel): string | null {
  switch (channel.kind) {
    case 'direct':
      return copy.directMessage;
    case 'group':
      return copy.groupMessage;
    case 'public':
      return channel.id === 'budget' ? copy.accessDenied : null;
    case 'private':
      return null;
    default: {
      const neverKind: never = channel.kind;
      return neverKind;
    }
  }
}

export function canCreateOrPromote(role: Role): boolean {
  switch (role) {
    case 'team-admin':
    case 'system-admin':
      return true;
    case 'channel-admin':
    case 'member':
    case 'other-team-admin':
      return false;
    default: {
      const neverRole: never = role;
      return neverRole;
    }
  }
}

export function canManageHeader(role: Role): boolean {
  switch (role) {
    case 'system-admin':
      return true;
    case 'team-admin':
    case 'channel-admin':
    case 'member':
    case 'other-team-admin':
      return false;
    default: {
      const neverRole: never = role;
      return neverRole;
    }
  }
}

function cat(
  id: string,
  label: string,
  kind: CategoryKind,
  channelIds: string[],
): Category {
  return { id, label, kind, channelIds };
}

function adminOrganizing(): Category[] {
  return [
    cat(FAVORITES_CATEGORY, copy.favorites, 'favorites', ['design-crit']),
    cat(PROJECT_ORION, 'Project Orion', 'custom', [
      'roadmap',
      'incident-room',
      'budget',
      'aiko',
      'design-sync',
    ]),
    cat(CHANNELS_CATEGORY, copy.channels, 'channels', [
      'town-square',
      'off-topic',
      'launch-pad',
      'release-notes',
    ]),
    cat(DIRECT_CATEGORY, copy.directMessages, 'direct', ['emma']),
  ];
}

function limitedOrganizing(): Category[] {
  return [
    cat(FAVORITES_CATEGORY, copy.favorites, 'favorites', ['design-crit']),
    cat(PROJECT_ORION, 'Project Orion', 'custom', [
      'roadmap',
      'aiko',
      'design-sync',
    ]),
    cat(CHANNELS_CATEGORY, copy.channels, 'channels', [
      'town-square',
      'off-topic',
      'launch-pad',
      'release-notes',
    ]),
    cat(DIRECT_CATEGORY, copy.directMessages, 'direct', ['emma']),
  ];
}

function managedGroup(): Category {
  return cat(MANAGED_CATEGORY_ID, MANAGED_READY_NAME, 'managed', [
    'launch-pad',
    'off-topic',
    'town-square',
  ]);
}

function adminShared(): Category[] {
  return [
    managedGroup(),
    cat(FAVORITES_CATEGORY, copy.favorites, 'favorites', ['design-crit']),
    cat(PROJECT_ORION, 'Project Orion', 'custom', [
      'roadmap',
      'incident-room',
      'budget',
      'aiko',
      'design-sync',
    ]),
    cat(CHANNELS_CATEGORY, copy.channels, 'channels', ['release-notes']),
    cat(DIRECT_CATEGORY, copy.directMessages, 'direct', ['emma']),
  ];
}

function limitedShared(): Category[] {
  return [
    managedGroup(),
    cat(FAVORITES_CATEGORY, copy.favorites, 'favorites', ['design-crit']),
    cat(PROJECT_ORION, 'Project Orion', 'custom', [
      'roadmap',
      'aiko',
      'design-sync',
    ]),
    cat(CHANNELS_CATEGORY, copy.channels, 'channels', ['release-notes']),
    cat(DIRECT_CATEGORY, copy.directMessages, 'direct', ['emma']),
  ];
}

function memberShared(): Category[] {
  return [
    cat(MANAGED_CATEGORY_ID, MANAGED_READY_NAME, 'managed', [
      'launch-pad',
      'off-topic',
      'town-square',
      CREATED_CHANNEL.id,
    ]),
    cat(FAVORITES_CATEGORY, copy.favorites, 'favorites', ['design-crit']),
    cat('design-notes', 'Design notes', 'custom', ['release-notes']),
    cat(CHANNELS_CATEGORY, copy.channels, 'channels', ['roadmap']),
    cat(DIRECT_CATEGORY, copy.directMessages, 'direct', [
      'aiko',
      'design-sync',
      'emma',
    ]),
  ];
}

export function initialCategories(spec: SceneSpec): Category[] {
  if (spec.snapshot === 'organizing') {
    switch (spec.role) {
      case 'team-admin':
      case 'system-admin':
        return adminOrganizing();
      case 'channel-admin':
      case 'other-team-admin':
      case 'member':
        return limitedOrganizing();
      default: {
        const neverRole: never = spec.role;
        return neverRole;
      }
    }
  }
  switch (spec.role) {
    case 'team-admin':
    case 'system-admin':
      return adminShared();
    case 'channel-admin':
    case 'other-team-admin':
      return limitedShared();
    case 'member':
      return memberShared();
    default: {
      const neverRole: never = spec.role;
      return neverRole;
    }
  }
}

const KIND_ORDER: Record<CategoryKind, number> = {
  managed: 0,
  favorites: 1,
  custom: 2,
  channels: 3,
  direct: 4,
};

export function orderedCategories(categories: Category[]): Category[] {
  return categories
    .map((category, index) => ({ category, index }))
    .sort((a, b) => {
      const byKind = KIND_ORDER[a.category.kind] - KIND_ORDER[b.category.kind];
      if (byKind !== 0) return byKind;
      if (a.category.kind === 'managed') {
        return a.category.label.localeCompare(b.category.label);
      }
      return a.index - b.index;
    })
    .map((entry) => entry.category);
}

function strip(categories: Category[], channelIds: string[]): Category[] {
  const drop = new Set(channelIds);
  return categories.map((category) => ({
    ...category,
    channelIds: category.channelIds.filter((id) => !drop.has(id)),
  }));
}

function sortManagedIds(ids: string[]): string[] {
  return [...ids].sort((a, b) =>
    channelById(a).name.localeCompare(channelById(b).name),
  );
}

function homeKind(channel: Channel): 'channels' | 'direct' {
  return channel.kind === 'direct' || channel.kind === 'group'
    ? 'direct'
    : 'channels';
}

function putBack(categories: Category[], channelIds: string[]): Category[] {
  const next = categories.map((category) => ({
    ...category,
    channelIds: [...category.channelIds],
  }));
  for (const id of channelIds) {
    const home = homeKind(channelById(id));
    const target = next.find((category) => category.kind === home);
    if (target && !target.channelIds.includes(id)) {
      target.channelIds.push(id);
    }
  }
  return next;
}

export function assignManaged(
  categories: Category[],
  name: string,
  channelIds: string[],
): Category[] {
  const label = name.trim();
  if (label.length < 2 || channelIds.length === 0) return categories;
  const stripped = strip(categories, channelIds);
  const existing = stripped.find(
    (category) => category.kind === 'managed' && category.label === label,
  );
  if (existing) {
    return stripped.map((category) =>
      category.id === existing.id
        ? {
            ...category,
            channelIds: sortManagedIds([...category.channelIds, ...channelIds]),
          }
        : category,
    );
  }
  const created: Category = {
    id: `managed:${label}`,
    label,
    kind: 'managed',
    channelIds: sortManagedIds(channelIds),
  };
  return [created, ...stripped];
}

export function promoteCategory(
  categories: Category[],
  categoryId: string,
  name: string,
): Category[] {
  const source = categories.find((category) => category.id === categoryId);
  if (!source) return categories;
  const moving = source.channelIds.filter((id) => canAssign(channelById(id)));
  const staying = new Set(
    source.channelIds.filter((id) => !moving.includes(id)),
  );
  const next = assignManaged(categories, name, moving);
  return next.map((category) =>
    category.id === categoryId
      ? {
          ...category,
          channelIds: category.channelIds.filter((id) => staying.has(id)),
        }
      : category,
  );
}

export function renameManaged(
  categories: Category[],
  categoryId: string,
  name: string,
): Category[] {
  const label = name.trim();
  const source = categories.find((category) => category.id === categoryId);
  if (!source || label.length < 2 || label === source.label) return categories;
  const without = categories.filter((category) => category.id !== categoryId);
  return assignManaged(without, label, source.channelIds);
}

export function renamePersonal(
  categories: Category[],
  categoryId: string,
  name: string,
): Category[] {
  const label = name.trim();
  if (!label || label.length > 22) return categories;
  return categories.map((category) =>
    category.kind === 'custom' && category.id === categoryId
      ? { ...category, label }
      : category,
  );
}

export function removeFromManaged(
  categories: Category[],
  categoryId: string,
  channelIds: string[],
): Category[] {
  const source = categories.find((category) => category.id === categoryId);
  if (!source) return categories;
  const removed = source.channelIds.filter((id) => channelIds.includes(id));
  const remaining = source.channelIds.filter((id) => !channelIds.includes(id));
  const without = categories.flatMap((category) => {
    if (category.id !== categoryId) return [category];
    if (remaining.length === 0) return [];
    return [{ ...category, channelIds: remaining }];
  });
  return putBack(without, removed);
}

export function moveChannel(
  categories: Category[],
  channelId: string,
  targetId: string,
): Category[] {
  const target = categories.find((category) => category.id === targetId);
  if (!target || target.kind === 'managed') return categories;
  const stripped = strip(categories, [channelId]);
  return stripped.map((category) =>
    category.id === targetId
      ? { ...category, channelIds: [...category.channelIds, channelId] }
      : category,
  );
}

export function toggleFavorite(
  categories: Category[],
  channelId: string,
): Category[] {
  const current = categories.find((category) =>
    category.channelIds.includes(channelId),
  );
  if (!current || current.kind === 'managed') return categories;
  if (current.kind === 'favorites') {
    return putBack(strip(categories, [channelId]), [channelId]);
  }
  return moveChannel(categories, channelId, FAVORITES_CATEGORY);
}

export function leaveChannel(
  categories: Category[],
  channelId: string,
): Category[] {
  return strip(categories, [channelId]);
}

export function deleteCustomCategory(
  categories: Category[],
  categoryId: string,
): Category[] {
  const source = categories.find((category) => category.id === categoryId);
  if (!source || source.kind !== 'custom') return categories;
  const rest = categories.filter((category) => category.id !== categoryId);
  return putBack(rest, source.channelIds);
}

export function createPersonalCategory(
  categories: Category[],
  name: string,
): Category[] {
  const label = name.trim();
  if (!label || label.length > 22) return categories;
  const created: Category = {
    id: `custom:${label}`,
    label,
    kind: 'custom',
    channelIds: [],
  };
  const favoritesIndex = categories.findIndex(
    (category) => category.kind === 'favorites',
  );
  const next = [...categories];
  next.splice(favoritesIndex + 1, 0, created);
  return next;
}

export function addCreatedChannel(
  categories: Category[],
  name: string,
  managedName: string,
): { categories: Category[]; channel: Channel } {
  const channel: Channel = {
    id: `new:${name.trim()}`,
    name: name.trim(),
    kind: 'public',
  };
  CHANNEL_MAP.set(channel.id, channel);
  const label = managedName.trim();
  if (label.length >= 2) {
    return {
      categories: assignManaged(categories, label, [channel.id]),
      channel,
    };
  }
  return {
    categories: putBack(categories, [channel.id]),
    channel,
  };
}

export function categoryForChannel(
  categories: Category[],
  channelId: string,
): Category | undefined {
  return categories.find((category) => category.channelIds.includes(channelId));
}

export function isManagedChannel(
  categories: Category[],
  channelId: string,
): boolean {
  return categoryForChannel(categories, channelId)?.kind === 'managed';
}

export function managedNames(categories: Category[]): string[] {
  return categories
    .filter((category) => category.kind === 'managed')
    .map((category) => category.label);
}

export function assignableChannels(role: Role): Channel[] {
  return joinedChannels(role).filter(canAssign);
}

const READY_CHANNELS = ['town-square', 'off-topic', 'launch-pad'];

export const SCENES: SceneSpec[] = [
  {
    id: 'team-admin-menu',
    label: 'Team admin menu',
    manifest: '1',
    role: 'team-admin',
    snapshot: 'organizing',
    openCategoryId: CHANNELS_CATEGORY,
  },
  {
    id: 'create-managed-empty',
    label: 'Create, empty',
    manifest: '1',
    role: 'team-admin',
    snapshot: 'organizing',
    modal: { type: 'create', phase: 'edit', name: '', channelIds: [] },
  },
  {
    id: 'create-managed-ready',
    label: 'Create, ready',
    manifest: '1',
    role: 'team-admin',
    snapshot: 'organizing',
    modal: {
      type: 'create',
      phase: 'edit',
      name: MANAGED_READY_NAME,
      channelIds: READY_CHANNELS,
    },
  },
  {
    id: 'create-managed-loading',
    label: 'Create, saving',
    manifest: '1',
    role: 'team-admin',
    snapshot: 'organizing',
    modal: {
      type: 'create',
      phase: 'loading',
      name: MANAGED_READY_NAME,
      channelIds: READY_CHANNELS,
    },
  },
  {
    id: 'create-managed-error',
    label: 'Create, error',
    manifest: '1',
    role: 'team-admin',
    snapshot: 'organizing',
    modal: {
      type: 'create',
      phase: 'error',
      name: MANAGED_READY_NAME,
      channelIds: READY_CHANNELS,
    },
  },
  {
    id: 'new-channel',
    label: 'New channel',
    manifest: '2',
    role: 'channel-admin',
    snapshot: 'shared',
    modal: {
      type: 'new-channel',
      name: 'Weekly status',
      managedName: MANAGED_READY_NAME,
    },
  },
  {
    id: 'channel-settings',
    label: 'Channel settings',
    manifest: '2',
    role: 'channel-admin',
    snapshot: 'shared',
    modal: {
      type: 'settings',
      channelId: 'roadmap',
      managedName: MANAGED_READY_NAME,
    },
  },
  {
    id: 'channel-admin-menu',
    label: 'Channel admin',
    manifest: '1, 3',
    role: 'channel-admin',
    snapshot: 'organizing',
    openCategoryId: PROJECT_ORION,
  },
  {
    id: 'promote-menu',
    label: 'Promote menu',
    manifest: '3',
    role: 'team-admin',
    snapshot: 'organizing',
    openCategoryId: PROJECT_ORION,
  },
  {
    id: 'promote-confirm',
    label: 'Promote',
    manifest: '3',
    role: 'team-admin',
    snapshot: 'organizing',
    modal: { type: 'promote', categoryId: PROJECT_ORION },
  },
  {
    id: 'system-admin-menu',
    label: 'System admin',
    manifest: '4',
    role: 'system-admin',
    snapshot: 'shared',
    openCategoryId: MANAGED_CATEGORY_ID,
  },
  {
    id: 'rename-category',
    label: 'Rename',
    manifest: '4',
    role: 'system-admin',
    snapshot: 'shared',
    modal: {
      type: 'rename',
      categoryId: MANAGED_CATEGORY_ID,
      name: 'Launch program',
    },
  },
  {
    id: 'add-channels',
    label: 'Add channels',
    manifest: '4',
    role: 'system-admin',
    snapshot: 'shared',
    modal: {
      type: 'add',
      categoryId: MANAGED_CATEGORY_ID,
      channelIds: ['roadmap'],
    },
  },
  {
    id: 'remove-channels',
    label: 'Remove channels',
    manifest: '4',
    role: 'system-admin',
    snapshot: 'shared',
    modal: {
      type: 'remove',
      categoryId: MANAGED_CATEGORY_ID,
      channelIds: ['off-topic'],
    },
  },
  {
    id: 'member-sidebar',
    label: 'Member',
    manifest: '5',
    role: 'member',
    snapshot: 'shared',
    openChannelId: CREATED_CHANNEL.id,
  },
  {
    id: 'team-admin-header',
    label: 'Team admin header',
    manifest: '4, 5',
    role: 'team-admin',
    snapshot: 'shared',
  },
  {
    id: 'other-team-admin',
    label: 'Other team',
    manifest: '1, 3',
    role: 'other-team-admin',
    snapshot: 'organizing',
    openCategoryId: PROJECT_ORION,
  },
];

export function sceneSpec(id: SceneId): SceneSpec {
  const spec = SCENES.find((scene) => scene.id === id);
  if (!spec) {
    throw new Error(`Unknown scene ${id}`);
  }
  return spec;
}
