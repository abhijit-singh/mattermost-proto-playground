import { useState } from 'react';
import avatarAiko from '@/assets/avatars/Aiko Tan.png';
import avatarArjun from '@/assets/avatars/Arjun Patel.png';
import avatarDarius from '@/assets/avatars/Darius Cole.png';
import avatarEmma from '@/assets/avatars/Emma Novak.png';
import avatarLeonard from '@/assets/avatars/Leonard Riley.png';
import avatarMarco from '@/assets/avatars/Marco Rinaldi.png';
import avatarSofia from '@/assets/avatars/Sofia Bauer.png';
import {
  ChannelHeader,
  ChannelShell,
  Message,
} from '@mattermost/compass-proto';
import {
  AddChannelsModal,
  ChannelSettingsModal,
  CreateManagedModal,
  DeleteCategoryModal,
  NewChannelModal,
  PersonalCreateModal,
  PersonalRenameModal,
  PromoteModal,
  RemoveChannelsModal,
  RenameModal,
} from './Modals';
import {
  CategorySidebar,
  type CategoryAction,
  type ChannelAction,
} from './CategorySidebar';
import {
  addCreatedChannel,
  assignManaged,
  assignableChannels,
  categoryForChannel,
  channelById,
  createPersonalCategory,
  deleteCustomCategory,
  initialCategories,
  isManagedChannel,
  leaveChannel,
  managedNames,
  moveChannel,
  orderedCategories,
  promoteCategory,
  removeFromManaged,
  renameManaged,
  renamePersonal,
  sceneSpec,
  toggleFavorite,
  type Category,
  type InitialModal,
  type Role,
  type SceneId,
} from '../model';

const VIEWERS: Record<Role, { src: string; alt: string }> = {
  'team-admin': { src: avatarLeonard, alt: 'Leonard Riley' },
  'system-admin': { src: avatarDarius, alt: 'Darius Cole' },
  'channel-admin': { src: avatarSofia, alt: 'Sofia Bauer' },
  member: { src: avatarMarco, alt: 'Marco Rinaldi' },
  'other-team-admin': { src: avatarArjun, alt: 'Arjun Patel' },
};

const AVATARS: Record<string, string> = {
  aiko: avatarAiko,
  emma: avatarEmma,
};

type ModalState =
  | InitialModal
  | { type: 'personal-create'; moveChannelId?: string }
  | { type: 'personal-rename'; categoryId: string }
  | { type: 'delete'; categoryId: string };

function activeFor(specId: SceneId, categories: Category[]): string {
  const spec = sceneSpec(specId);
  if (spec.modal?.type === 'settings') return spec.modal.channelId;
  if (spec.openChannelId) return spec.openChannelId;
  const preferred = spec.snapshot === 'shared' ? 'launch-pad' : 'town-square';
  if (categories.some((category) => category.channelIds.includes(preferred))) {
    return preferred;
  }
  return categories[0]?.channelIds[0] ?? preferred;
}

export function Workspace({ scene }: { scene: SceneId }) {
  const spec = sceneSpec(scene);
  const [categories, setCategories] = useState(() =>
    orderedCategories(initialCategories(spec)),
  );
  const [activeChannelId, setActiveChannelId] = useState(() =>
    activeFor(scene, orderedCategories(initialCategories(spec))),
  );
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [mutedCategories, setMutedCategories] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [mutedChannels, setMutedChannels] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(
    spec.openCategoryId ?? null,
  );
  const [openChannelId, setOpenChannelId] = useState<string | null>(
    spec.openChannelId ?? null,
  );
  const [modal, setModal] = useState<ModalState | null>(spec.modal ?? null);

  const closeMenu = () => {
    setOpenCategoryId(null);
    setOpenChannelId(null);
  };

  const toggleSet = (
    set: ReadonlySet<string>,
    id: string,
  ): ReadonlySet<string> => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };

  const onCategoryAction = (action: CategoryAction, categoryId: string) => {
    const category = categories.find((item) => item.id === categoryId);
    if (!category) return;
    closeMenu();
    switch (action) {
      case 'mute':
        setMutedCategories((current) => toggleSet(current, categoryId));
        return;
      case 'create-personal':
        setModal({ type: 'personal-create' });
        return;
      case 'create-managed':
        setModal({ type: 'create', phase: 'edit', name: '', channelIds: [] });
        return;
      case 'promote':
        setModal({ type: 'promote', categoryId });
        return;
      case 'delete':
        setModal({ type: 'delete', categoryId });
        return;
      case 'rename':
        if (category.kind === 'managed') {
          setModal({ type: 'rename', categoryId, name: category.label });
        } else {
          setModal({ type: 'personal-rename', categoryId });
        }
        return;
      case 'add':
        setModal({ type: 'add', categoryId, channelIds: [] });
        return;
      case 'remove':
        setModal({ type: 'remove', categoryId, channelIds: [] });
        return;
      default: {
        const neverAction: never = action;
        return neverAction;
      }
    }
  };

  const onChannelAction = (
    action: ChannelAction,
    channelId: string,
    targetId?: string,
  ) => {
    if (action === 'move') {
      if (targetId && !isManagedChannel(categories, channelId)) {
        setCategories((current) =>
          orderedCategories(moveChannel(current, channelId, targetId)),
        );
      }
      closeMenu();
      return;
    }
    if (action === 'new-category') {
      closeMenu();
      setModal({ type: 'personal-create', moveChannelId: channelId });
      return;
    }
    if (action === 'favorite') {
      if (!isManagedChannel(categories, channelId)) {
        setCategories((current) =>
          orderedCategories(toggleFavorite(current, channelId)),
        );
      }
      closeMenu();
      return;
    }
    if (action === 'mute') {
      setMutedChannels((current) => toggleSet(current, channelId));
      closeMenu();
      return;
    }
    if (action === 'leave') {
      setCategories((current) =>
        orderedCategories(leaveChannel(current, channelId)),
      );
      if (activeChannelId === channelId) {
        setActiveChannelId('town-square');
      }
      closeMenu();
      return;
    }
    const neverAction: never = action;
    return neverAction;
  };

  const active = categories
    .flatMap((category) => category.channelIds)
    .includes(activeChannelId)
    ? activeChannelId
    : (categories.find((category) => category.channelIds.length > 0)
        ?.channelIds[0] ?? activeChannelId);

  const viewer = VIEWERS[spec.role];
  const managed = categories.filter((category) => category.kind === 'managed');
  const headerChannel = channelById(active);
  const headerType =
    headerChannel.kind === 'direct'
      ? 'dm'
      : headerChannel.kind === 'group'
        ? 'gm'
        : 'channel';

  return (
    <>
      <ChannelShell
        teamName="Contributors"
        userAvatarSrc={viewer.src}
        userAvatarAlt={viewer.alt}
        channelsSidebar={
          <CategorySidebar
            teamName="Contributors"
            categories={categories}
            role={spec.role}
            activeChannelId={active}
            collapsed={collapsed}
            mutedCategories={mutedCategories}
            mutedChannels={mutedChannels}
            openCategoryId={openCategoryId}
            openChannelId={openChannelId}
            avatars={AVATARS}
            onToggle={(categoryId) =>
              setCollapsed((current) => toggleSet(current, categoryId))
            }
            onOpenCategory={(categoryId) => {
              setOpenChannelId(null);
              setOpenCategoryId(categoryId);
            }}
            onOpenChannel={(channelId) => {
              setOpenCategoryId(null);
              setOpenChannelId(channelId);
            }}
            onCloseMenu={closeMenu}
            onCategoryAction={onCategoryAction}
            onChannelAction={onChannelAction}
            onChannelClick={setActiveChannelId}
          />
        }
        channelHeader={
          <ChannelHeader
            type={headerType}
            name={headerChannel.name}
            avatarSrc={
              headerChannel.kind === 'direct'
                ? AVATARS[headerChannel.id]
                : undefined
            }
            memberCount={headerType === 'channel' ? 12 : undefined}
          />
        }
      >
        <Message
          username={viewer.alt}
          avatarSrc={viewer.src}
          avatarAlt={viewer.alt}
          timestamp="9:41 AM"
          showMessageActions={false}
        >
          Shared the latest notes for this channel.
        </Message>
      </ChannelShell>
      {modal?.type === 'create' ? (
        <CreateManagedModal
          phase={modal.phase}
          initialName={modal.name}
          initialChannelIds={modal.channelIds}
          managedCategories={managed}
          channels={assignableChannels(spec.role)}
          onClose={() => setModal(null)}
          onSubmit={(name, channelIds) => {
            setCategories((current) =>
              orderedCategories(assignManaged(current, name, channelIds)),
            );
            setModal(null);
          }}
        />
      ) : null}
      {modal?.type === 'promote' ? (
        <PromoteModal
          category={
            categories.find((category) => category.id === modal.categoryId) ??
            categories[0]
          }
          managedCategories={managed}
          onClose={() => setModal(null)}
          onSubmit={(name) => {
            setCategories((current) =>
              orderedCategories(
                promoteCategory(current, modal.categoryId, name),
              ),
            );
            setModal(null);
          }}
        />
      ) : null}
      {modal?.type === 'rename' ? (
        <RenameModal
          category={
            categories.find((category) => category.id === modal.categoryId) ??
            categories[0]
          }
          initialName={modal.name}
          onClose={() => setModal(null)}
          onSubmit={(name) => {
            setCategories((current) =>
              orderedCategories(renameManaged(current, modal.categoryId, name)),
            );
            setModal(null);
          }}
        />
      ) : null}
      {modal?.type === 'add' ? (
        <AddChannelsModal
          category={
            categories.find((category) => category.id === modal.categoryId) ??
            categories[0]
          }
          channels={assignableChannels(spec.role)}
          initialChannelIds={modal.channelIds}
          onClose={() => setModal(null)}
          onSubmit={(channelIds) => {
            const category = categories.find(
              (item) => item.id === modal.categoryId,
            );
            if (!category) return;
            setCategories((current) =>
              orderedCategories(
                assignManaged(current, category.label, channelIds),
              ),
            );
            setModal(null);
          }}
        />
      ) : null}
      {modal?.type === 'remove' ? (
        <RemoveChannelsModal
          category={
            categories.find((category) => category.id === modal.categoryId) ??
            categories[0]
          }
          initialChannelIds={modal.channelIds}
          onClose={() => setModal(null)}
          onSubmit={(channelIds) => {
            setCategories((current) =>
              orderedCategories(
                removeFromManaged(current, modal.categoryId, channelIds),
              ),
            );
            setModal(null);
          }}
        />
      ) : null}
      {modal?.type === 'new-channel' ? (
        <NewChannelModal
          initialName={modal.name}
          initialManagedName={modal.managedName}
          managedNames={managedNames(categories)}
          onClose={() => setModal(null)}
          onSubmit={(name, managedName) => {
            const result = addCreatedChannel(categories, name, managedName);
            setCategories(orderedCategories(result.categories));
            setActiveChannelId(result.channel.id);
            setModal(null);
          }}
        />
      ) : null}
      {modal?.type === 'settings' ? (
        <ChannelSettingsModal
          channel={channelById(modal.channelId)}
          initialManagedName={modal.managedName}
          currentManagedName=""
          managedNames={managedNames(categories)}
          onClose={() => setModal(null)}
          onSubmit={(managedName) => {
            setCategories((current) => {
              if (managedName.length >= 2) {
                return orderedCategories(
                  assignManaged(current, managedName, [modal.channelId]),
                );
              }
              const home = categoryForChannel(current, modal.channelId);
              if (home?.kind === 'managed') {
                return orderedCategories(
                  removeFromManaged(current, home.id, [modal.channelId]),
                );
              }
              return current;
            });
            setModal(null);
          }}
        />
      ) : null}
      {modal?.type === 'personal-create' ? (
        <PersonalCreateModal
          onClose={() => setModal(null)}
          onSubmit={(name) => {
            setCategories((current) => {
              const withCategory = createPersonalCategory(current, name);
              const created = withCategory.find(
                (category) =>
                  category.kind === 'custom' && category.label === name,
              );
              if (modal.moveChannelId && created) {
                return orderedCategories(
                  moveChannel(withCategory, modal.moveChannelId, created.id),
                );
              }
              return orderedCategories(withCategory);
            });
            setModal(null);
          }}
        />
      ) : null}
      {modal?.type === 'personal-rename' ? (
        <PersonalRenameModal
          category={
            categories.find((category) => category.id === modal.categoryId) ??
            categories[0]
          }
          onClose={() => setModal(null)}
          onSubmit={(name) => {
            setCategories((current) =>
              renamePersonal(current, modal.categoryId, name),
            );
            setModal(null);
          }}
        />
      ) : null}
      {modal?.type === 'delete' ? (
        <DeleteCategoryModal
          category={
            categories.find((category) => category.id === modal.categoryId) ??
            categories[0]
          }
          onClose={() => setModal(null)}
          onSubmit={() => {
            setCategories((current) =>
              orderedCategories(
                deleteCustomCategory(current, modal.categoryId),
              ),
            );
            setModal(null);
          }}
        />
      ) : null}
    </>
  );
}
