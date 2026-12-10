import { useRef, useState, type RefObject } from 'react';
import BellOutlineIcon from '@mattermost/compass-icons/components/bell-outline';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import DotsVerticalIcon from '@mattermost/compass-icons/components/dots-vertical';
import FolderOutlineIcon from '@mattermost/compass-icons/components/folder-outline';
import FormatListBulletedIcon from '@mattermost/compass-icons/components/format-list-bulleted';
import PencilOutlineIcon from '@mattermost/compass-icons/components/pencil-outline';
import TrashCanOutlineIcon from '@mattermost/compass-icons/components/trash-can-outline';
import { ChannelSidebarItem } from '@mattermost/compass-ui/components/channel-sidebar-item';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import { PopoverMenuDivider } from '@mattermost/compass-ui/components/popover-menu';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import {
  ChannelsSidebarHeader,
  ChannelsSidebarNavigator,
  WithTooltip,
  channelsSidebarStyles,
} from '@mattermost/compass-proto';
import { copy } from '../copy';
import {
  canAssign,
  canCreateOrPromote,
  canManageHeader,
  channelById,
  type Category,
  type Role,
} from '../model';
import { AnchoredMenu } from './AnchoredMenu';
import styles from './CategorySidebar.module.scss';

export type CategoryAction =
  | 'rename'
  | 'delete'
  | 'promote'
  | 'create-personal'
  | 'create-managed'
  | 'add'
  | 'remove'
  | 'mute';

export type ChannelAction =
  'favorite' | 'mute' | 'leave' | 'move' | 'new-category';

type SortMode = 'manual' | 'alpha' | 'recent';

const sidebar = channelsSidebarStyles;

function showsHeaderMenu(category: Category, role: Role): boolean {
  if (category.kind === 'managed') return canManageHeader(role);
  return true;
}

function showsPromote(category: Category, role: Role): boolean {
  if (category.kind !== 'custom' || !canCreateOrPromote(role)) return false;
  return category.channelIds.some((id) => canAssign(channelById(id)));
}

function CategoryOptionsMenu({
  category,
  role,
  anchorRef,
  muted,
  onClose,
  onAction,
}: {
  category: Category;
  role: Role;
  anchorRef: RefObject<HTMLElement | null>;
  muted: boolean;
  onClose: () => void;
  onAction: (action: CategoryAction) => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const sortAnchorRef = useRef<HTMLElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);
  const [sortMode, setSortMode] = useState<SortMode>('manual');
  const [sortOpen, setSortOpen] = useState(false);
  const sortLabel =
    sortMode === 'alpha'
      ? copy.sortAlpha
      : sortMode === 'recent'
        ? copy.sortRecent
        : copy.sortManually;

  if (category.kind === 'managed') {
    return (
      <AnchoredMenu
        rootRef={menuRef}
        anchorRef={anchorRef}
        label={copy.categoryOptions(category.label)}
        focusId="managed-menu"
        onClose={onClose}
      >
        <MenuItem
          role="menuitem"
          label={copy.renameCategory}
          leadingVisual={<Icon glyph={<PencilOutlineIcon />} />}
          onClick={() => onAction('rename')}
        />
        <MenuItem
          role="menuitem"
          label={copy.addChannels}
          leadingVisual={<Icon glyph={<FormatListBulletedIcon />} />}
          onClick={() => onAction('add')}
        />
        <MenuItem
          role="menuitem"
          label={copy.removeChannels}
          leadingVisual={<Icon glyph={<TrashCanOutlineIcon />} />}
          destructive
          onClick={() => onAction('remove')}
        />
      </AnchoredMenu>
    );
  }

  const canAdmin = canCreateOrPromote(role);

  return (
    <>
      <AnchoredMenu
        rootRef={menuRef}
        anchorRef={anchorRef}
        label={copy.categoryOptions(category.label)}
        focusId="personal-menu"
        onClose={onClose}
        ignoreRefs={[sortMenuRef]}
      >
        <MenuItem
          role="menuitem"
          label={copy.markAsRead}
          leadingElement={false}
          onClick={onClose}
        />
        <PopoverMenuDivider />
        {category.kind !== 'direct' ? (
          <MenuItem
            role="menuitem"
            label={muted ? copy.unmuteCategory : copy.muteCategory}
            leadingVisual={<Icon glyph={<BellOutlineIcon />} />}
            onClick={() => onAction('mute')}
          />
        ) : null}
        {category.kind === 'custom' ? (
          <MenuItem
            role="menuitem"
            label={copy.renameCategory}
            leadingVisual={<Icon glyph={<PencilOutlineIcon />} />}
            onClick={() => onAction('rename')}
          />
        ) : null}
        {category.kind === 'custom' ? (
          <MenuItem
            role="menuitem"
            label={copy.deleteCategory}
            leadingVisual={<Icon glyph={<TrashCanOutlineIcon />} />}
            destructive
            onClick={() => onAction('delete')}
          />
        ) : null}
        {showsPromote(category, role) ? (
          <MenuItem
            role="menuitem"
            label={copy.promoteToManaged}
            leadingVisual={<Icon glyph={<FolderOutlineIcon />} />}
            data-wt-focus="promote-item"
            onClick={() => onAction('promote')}
          />
        ) : null}
        <PopoverMenuDivider />
        <MenuItem
          role="menuitem"
          label={copy.sort}
          active={sortOpen}
          aria-expanded={sortOpen}
          aria-haspopup="menu"
          leadingVisual={<Icon glyph={<FormatListBulletedIcon />} />}
          trailingElement
          trailingVisual={
            <>
              {sortLabel}
              <Icon glyph={<ChevronRightIcon />} />
            </>
          }
          onClick={(event) => {
            sortAnchorRef.current = event.currentTarget;
            setSortOpen((open) => !open);
          }}
        />
        <PopoverMenuDivider />
        <MenuItem
          role="menuitem"
          label={copy.createNewCategory}
          leadingElement={false}
          onClick={() => onAction('create-personal')}
        />
        {canAdmin ? (
          <MenuItem
            role="menuitem"
            label={copy.createManagedCategory}
            leadingVisual={<Icon glyph={<FolderOutlineIcon />} />}
            data-wt-focus="create-managed-item"
            onClick={() => onAction('create-managed')}
          />
        ) : null}
      </AnchoredMenu>
      {sortOpen ? (
        <AnchoredMenu
          rootRef={sortMenuRef}
          anchorRef={sortAnchorRef}
          label={copy.sortSubmenu}
          placement="end"
          ignoreRefs={[menuRef]}
          onClose={() => setSortOpen(false)}
        >
          {(
            [
              ['alpha', copy.sortAlpha],
              ['recent', copy.sortRecent],
              ['manual', copy.sortManually],
            ] as const
          ).map(([mode, label]) => (
            <MenuItem
              key={mode}
              role="menuitemradio"
              aria-checked={sortMode === mode}
              label={label}
              leadingElement={false}
              trailingElement={sortMode === mode}
              onClick={() => {
                setSortMode(mode);
                setSortOpen(false);
              }}
            />
          ))}
        </AnchoredMenu>
      ) : null}
    </>
  );
}

function ChannelOptionsMenu({
  channelId,
  categories,
  anchorRef,
  muted,
  onClose,
  onAction,
}: {
  channelId: string;
  categories: Category[];
  anchorRef: RefObject<HTMLElement | null>;
  muted: boolean;
  onClose: () => void;
  onAction: (action: ChannelAction, targetId?: string) => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const moveAnchorRef = useRef<HTMLElement>(null);
  const moveMenuRef = useRef<HTMLDivElement>(null);
  const [moveOpen, setMoveOpen] = useState(false);
  const channel = channelById(channelId);
  const current = categories.find((category) =>
    category.channelIds.includes(channelId),
  );
  const managed = current?.kind === 'managed';
  const favorited = current?.kind === 'favorites';
  const destinations = categories.filter(
    (category) =>
      category.kind !== 'managed' &&
      category.id !== current?.id &&
      (channel.kind === 'direct' || channel.kind === 'group'
        ? category.kind === 'favorites' ||
          category.kind === 'direct' ||
          category.kind === 'custom'
        : category.kind !== 'direct'),
  );
  const conversation = channel.kind === 'direct' || channel.kind === 'group';

  return (
    <>
      <AnchoredMenu
        rootRef={menuRef}
        anchorRef={anchorRef}
        label={copy.channelOptions}
        focusId={managed ? 'channel-menu' : undefined}
        onClose={onClose}
        ignoreRefs={[moveMenuRef]}
      >
        <MenuItem
          role="menuitem"
          label={favorited ? copy.removeFromFavorites : copy.favorite}
          disabled={managed}
          secondaryLabel={managed ? copy.favoriteDisabled : undefined}
          leadingElement={false}
          onClick={() => onAction('favorite')}
        />
        <MenuItem
          role="menuitem"
          label={muted ? copy.unmuteChannel : copy.muteChannel}
          leadingElement={false}
          onClick={() => onAction('mute')}
        />
        <MenuItem
          role="menuitem"
          label={copy.moveTo}
          disabled={managed}
          secondaryLabel={managed ? copy.moveToDisabled : undefined}
          active={moveOpen}
          aria-expanded={managed ? undefined : moveOpen}
          aria-haspopup={managed ? undefined : 'menu'}
          leadingElement={false}
          trailingElement={!managed}
          trailingVisual={
            managed ? undefined : <Icon glyph={<ChevronRightIcon />} />
          }
          onClick={(event) => {
            if (managed) return;
            moveAnchorRef.current = event.currentTarget;
            setMoveOpen((open) => !open);
          }}
        />
        <MenuItem
          role="menuitem"
          label={copy.markChannelRead}
          leadingElement={false}
          onClick={onClose}
        />
        <MenuItem
          role="menuitem"
          label={conversation ? copy.closeConversation : copy.leaveChannel}
          leadingElement={false}
          onClick={() => onAction('leave')}
        />
      </AnchoredMenu>
      {moveOpen ? (
        <AnchoredMenu
          rootRef={moveMenuRef}
          anchorRef={moveAnchorRef}
          label={copy.moveTo}
          placement="end"
          ignoreRefs={[menuRef]}
          onClose={() => setMoveOpen(false)}
        >
          {destinations.map((category) => (
            <MenuItem
              key={category.id}
              role="menuitem"
              label={category.label}
              leadingElement={false}
              onClick={() => onAction('move', category.id)}
            />
          ))}
          <MenuItem
            role="menuitem"
            label={copy.newCategory}
            leadingElement={false}
            onClick={() => onAction('new-category')}
          />
        </AnchoredMenu>
      ) : null}
    </>
  );
}

export function CategorySidebar({
  teamName,
  categories,
  role,
  activeChannelId,
  collapsed,
  mutedCategories,
  mutedChannels,
  openCategoryId,
  openChannelId,
  avatars,
  onToggle,
  onOpenCategory,
  onOpenChannel,
  onCloseMenu,
  onCategoryAction,
  onChannelAction,
  onChannelClick,
}: {
  teamName: string;
  categories: Category[];
  role: Role;
  activeChannelId: string;
  collapsed: ReadonlySet<string>;
  mutedCategories: ReadonlySet<string>;
  mutedChannels: ReadonlySet<string>;
  openCategoryId: string | null;
  openChannelId: string | null;
  avatars: Record<string, string>;
  onToggle: (categoryId: string) => void;
  onOpenCategory: (categoryId: string) => void;
  onOpenChannel: (channelId: string) => void;
  onCloseMenu: () => void;
  onCategoryAction: (action: CategoryAction, categoryId: string) => void;
  onChannelAction: (
    action: ChannelAction,
    channelId: string,
    targetId?: string,
  ) => void;
  onChannelClick: (channelId: string) => void;
}) {
  const categoryAnchorRef = useRef<HTMLSpanElement>(null);
  const channelAnchorRef = useRef<HTMLDivElement>(null);
  const openCategory = categories.find(
    (category) => category.id === openCategoryId,
  );

  return (
    <div className={sidebar['channels-sidebar']}>
      <ChannelsSidebarHeader teamName={teamName} />
      <ChannelsSidebarNavigator showFilter />
      <div className={sidebar['channels-sidebar__scroll-view']}>
        <Scrollbar color="--sidebar-text-rgb">
          <div className={sidebar['channels-sidebar__channel-groups']}>
            {categories.map((category) => {
              const isCollapsed = collapsed.has(category.id);
              const menuOpen = openCategoryId === category.id;
              const showMenu = showsHeaderMenu(category, role);
              const categoryClass = [
                sidebar['channels-sidebar__category'],
                showMenu
                  ? sidebar['channels-sidebar__category--has-action']
                  : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <div
                  key={category.id}
                  className={sidebar['channels-sidebar__channel-group']}
                >
                  {/*
                    Why no Compass fits: ChannelsSidebarCategory shows either
                    a chevron or a leading icon, not both, and its action is a
                    plus button rather than a category menu. This header keeps
                    the proto category classes and adds the folder plus the
                    menu slot.
                  */}
                  <div
                    className={categoryClass}
                    {...(category.kind === 'managed' && !showMenu
                      ? { 'data-wt-focus': 'managed-header' }
                      : {})}
                  >
                    <button
                      type="button"
                      className={`${styles['category-sidebar__trigger']} ${
                        isCollapsed
                          ? styles['category-sidebar__chevron-collapsed']
                          : ''
                      }`}
                      aria-expanded={!isCollapsed}
                      aria-label={category.label}
                      onClick={() => onToggle(category.id)}
                    >
                      <span
                        className={
                          sidebar['channels-sidebar__category-chevron']
                        }
                      >
                        <Icon glyph={<ChevronDownIcon />} size="12" />
                      </span>
                      {category.kind === 'managed' ? (
                        <span
                          className={
                            sidebar['channels-sidebar__category-leading-icon']
                          }
                          aria-hidden="true"
                        >
                          <Icon glyph={<FolderOutlineIcon />} size="12" />
                        </span>
                      ) : null}
                      <span
                        className={sidebar['channels-sidebar__category-label']}
                      >
                        {category.label}
                      </span>
                    </button>
                    {showMenu ? (
                      <span
                        className={styles['category-sidebar__menu-anchor']}
                        ref={menuOpen ? categoryAnchorRef : undefined}
                      >
                        <WithTooltip
                          label={copy.categoryOptions(category.label)}
                          placement="top"
                        >
                          <IconButton
                            size="x-small"
                            style="inverted"
                            padding="compact"
                            active={menuOpen}
                            aria-expanded={menuOpen}
                            aria-haspopup="menu"
                            aria-label={copy.categoryOptions(category.label)}
                            icon={<Icon glyph={<DotsVerticalIcon />} />}
                            onClick={() =>
                              menuOpen
                                ? onCloseMenu()
                                : onOpenCategory(category.id)
                            }
                          />
                        </WithTooltip>
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={`${styles['category-sidebar__collapse']} ${
                      isCollapsed
                        ? ''
                        : styles['category-sidebar__collapse--expanded']
                    }`}
                  >
                    <div className={styles['category-sidebar__collapse-inner']}>
                      {category.channelIds.map((channelId) => {
                        const channel = channelById(channelId);
                        const direct = channel.kind === 'direct';
                        return (
                          <div
                            key={channelId}
                            ref={
                              openChannelId === channelId
                                ? channelAnchorRef
                                : undefined
                            }
                          >
                            <ChannelSidebarItem
                              name={channel.name}
                              leadingVisual={
                                direct
                                  ? 'direct-message'
                                  : channel.kind === 'group'
                                    ? 'group-message'
                                    : channel.kind === 'private'
                                      ? 'private'
                                      : 'public'
                              }
                              avatarSrc={
                                direct ? avatars[channel.id] : undefined
                              }
                              avatarAlt={direct ? channel.name : undefined}
                              showAvatarStatus={direct}
                              memberCount={
                                channel.kind === 'group' ? 4 : undefined
                              }
                              active={channel.id === activeChannelId}
                              muted={
                                mutedChannels.has(channel.id) ||
                                mutedCategories.has(category.id)
                              }
                              menuLabel={copy.channelOptions}
                              onClick={() => onChannelClick(channel.id)}
                              onMenuClick={() =>
                                openChannelId === channel.id
                                  ? onCloseMenu()
                                  : onOpenChannel(channel.id)
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Scrollbar>
      </div>
      {openCategory ? (
        <CategoryOptionsMenu
          category={openCategory}
          role={role}
          anchorRef={categoryAnchorRef}
          muted={mutedCategories.has(openCategory.id)}
          onClose={onCloseMenu}
          onAction={(action) => onCategoryAction(action, openCategory.id)}
        />
      ) : null}
      {openChannelId ? (
        <ChannelOptionsMenu
          channelId={openChannelId}
          categories={categories}
          anchorRef={channelAnchorRef}
          muted={mutedChannels.has(openChannelId)}
          onClose={onCloseMenu}
          onAction={(action, targetId) =>
            onChannelAction(action, openChannelId, targetId)
          }
        />
      ) : null}
    </div>
  );
}
