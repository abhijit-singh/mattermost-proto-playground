import { createContext, useContext, useState, type ReactNode } from 'react';
import FolderOutlineIcon from '@mattermost/compass-icons/components/folder-outline';
import GlobeIcon from '@mattermost/compass-icons/components/globe';
import LockOutlineIcon from '@mattermost/compass-icons/components/lock-outline';
import AccountOutlineIcon from '@mattermost/compass-icons/components/account-outline';
import CircleMultipleOutlineIcon from '@mattermost/compass-icons/components/circle-multiple-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Checkbox } from '@mattermost/compass-ui/components/checkbox';
import { Combobox } from '@mattermost/compass-ui/components/combobox';
import type { ComboboxOption } from '@mattermost/compass-ui/components/combobox';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import { copy } from '../copy';
import {
  UNCHANGED_CHANNEL_ID,
  canAssign,
  channelById,
  stayReason,
  type Category,
  type Channel,
  type ChannelKind,
  type CreatePhase,
} from '../model';
import styles from './forms.module.scss';

const folderIcon = <Icon glyph={<FolderOutlineIcon />} />;

const CloseContext = createContext<() => void>(() => {});

function ModalFrame({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const [shown, setShown] = useState(true);
  const requestClose = () => setShown(false);

  return (
    <CloseContext.Provider value={requestClose}>
      <ModalOverlay open={shown} onClose={requestClose} onExited={onClose}>
        <Modal
          open={shown}
          title={title}
          onClose={requestClose}
          size="small"
          footer={footer}
        >
          <div className={styles.form}>{children}</div>
        </Modal>
      </ModalOverlay>
    </CloseContext.Provider>
  );
}

function Footer({
  label,
  onClick,
  disabled,
  loading,
  destructive,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  destructive?: boolean;
}) {
  const requestClose = useContext(CloseContext);
  return (
    <>
      <Button
        type="button"
        emphasis="tertiary"
        size="small"
        onClick={requestClose}
      >
        {copy.cancel}
      </Button>
      <Button
        type="button"
        emphasis="primary"
        size="small"
        destructive={destructive}
        disabled={disabled}
        loading={loading}
        onClick={onClick}
      >
        {label}
      </Button>
    </>
  );
}

function glyph(kind: ChannelKind) {
  switch (kind) {
    case 'public':
      return <GlobeIcon />;
    case 'private':
      return <LockOutlineIcon />;
    case 'direct':
      return <AccountOutlineIcon />;
    case 'group':
      return <CircleMultipleOutlineIcon />;
    default: {
      const neverKind: never = kind;
      return neverKind;
    }
  }
}

function ChannelLines({ channels }: { channels: Channel[] }) {
  return (
    <ul className={styles.form__list}>
      {channels.map((channel) => {
        const note = stayReason(channel);
        return (
          <li key={channel.id} className={styles.form__row}>
            <span className={styles.form__glyph}>
              <Icon glyph={glyph(channel.kind)} size="16" />
            </span>
            <span>{channel.name}</span>
            {note ? <span className={styles.form__note}>{note}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}

function assignNote(channel: string, category: string): string | undefined {
  const name = category.trim();
  if (name.length < 2) return undefined;
  return copy.assignBody(channel.trim(), name);
}

function nameOptions(names: string[], current: string): ComboboxOption[] {
  const labels = new Set(names);
  if (current.trim().length >= 2) labels.add(current.trim());
  return [...labels].map((label) => ({ value: label, label }));
}

function channelOptions(channels: Channel[]): ComboboxOption[] {
  return channels.map((channel) => ({
    value: channel.id,
    label: channel.name,
  }));
}

export function CreateManagedModal({
  phase,
  initialName,
  initialChannelIds,
  managedCategories,
  channels,
  onClose,
  onSubmit,
}: {
  phase: CreatePhase;
  initialName: string;
  initialChannelIds: string[];
  managedCategories: Category[];
  channels: Channel[];
  onClose: () => void;
  onSubmit: (name: string, channelIds: string[]) => void;
}) {
  const [name, setName] = useState(initialName);
  const [channelIds, setChannelIds] = useState(initialChannelIds);
  const taken = new Set(
    managedCategories.find((category) => category.label === name.trim())
      ?.channelIds ?? [],
  );
  const available = channels.filter((channel) => !taken.has(channel.id));
  const selected = channelIds.filter((id) =>
    available.some((channel) => channel.id === id),
  );
  const unchanged =
    phase === 'error' && selected.includes(UNCHANGED_CHANNEL_ID)
      ? channelById(UNCHANGED_CHANNEL_ID)
      : null;
  const canSubmit =
    phase !== 'loading' && name.trim().length >= 2 && selected.length > 0;

  return (
    <ModalFrame
      title={copy.createManagedCategory}
      onClose={onClose}
      footer={
        <Footer
          label={copy.create}
          disabled={!canSubmit}
          loading={phase === 'loading'}
          onClick={() => onSubmit(name.trim(), selected)}
        />
      }
    >
      {unchanged ? (
        <p className={styles.form__error} role="alert">
          {copy.unchanged(unchanged.name)}
        </p>
      ) : null}
      <Combobox
        size="small"
        label={copy.categoryName}
        placeholder={copy.selectOrType}
        leadingIcon={folderIcon}
        creatable
        options={nameOptions(
          managedCategories.map((category) => category.label),
          name,
        )}
        value={name.trim().length > 0 ? name.trim() : null}
        inputValue={name}
        onInputChange={setName}
        onChange={(value) => {
          if (typeof value === 'string') setName(value);
        }}
        formatCreateLabel={(input) => `${copy.createNewPrefix}${input}`}
      />
      <Combobox
        size="small"
        multiple
        label={copy.channelsField}
        placeholder={copy.chooseChannels}
        options={channelOptions(available)}
        value={selected}
        onChange={(value) => setChannelIds(Array.isArray(value) ? value : [])}
        emptyMessage={copy.noChannels}
      />
      <p className={styles.form__scope}>{copy.createBody}</p>
    </ModalFrame>
  );
}

export function PromoteModal({
  category,
  managedCategories,
  onClose,
  onSubmit,
}: {
  category: Category;
  managedCategories: Category[];
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState(category.label);
  const moving = category.channelIds
    .map(channelById)
    .filter((channel) => canAssign(channel));
  const staying = category.channelIds
    .map(channelById)
    .filter((channel) => !canAssign(channel));
  const canSubmit = name.trim().length >= 2 && moving.length > 0;

  return (
    <ModalFrame
      title={copy.promoteToManaged}
      onClose={onClose}
      footer={
        <Footer
          label={copy.promote}
          disabled={!canSubmit}
          onClick={() => onSubmit(name.trim())}
        />
      }
    >
      <Combobox
        size="small"
        label={copy.categoryName}
        placeholder={copy.selectOrType}
        leadingIcon={folderIcon}
        creatable
        options={nameOptions(
          managedCategories.map((item) => item.label),
          name,
        )}
        value={name.trim().length > 0 ? name.trim() : null}
        inputValue={name}
        onInputChange={setName}
        onChange={(value) => {
          if (typeof value === 'string') setName(value);
        }}
        formatCreateLabel={(input) => `${copy.createNewPrefix}${input}`}
      />
      <div className={styles.form__section}>
        <h3 className={styles.form__heading}>{copy.moving}</h3>
        <ChannelLines channels={moving} />
      </div>
      {staying.length > 0 ? (
        <div className={styles.form__section}>
          <h3 className={styles.form__heading}>
            {copy.stayingIn(category.label)}
          </h3>
          <ChannelLines channels={staying} />
        </div>
      ) : null}
      <p className={styles.form__scope}>{copy.promoteBody(category.label)}</p>
    </ModalFrame>
  );
}

export function RenameModal({
  category,
  initialName,
  onClose,
  onSubmit,
}: {
  category: Category;
  initialName: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState(initialName);
  const trimmed = name.trim();
  const canSubmit = trimmed.length >= 2 && trimmed !== category.label;
  const channels = category.channelIds.map(channelById);

  return (
    <ModalFrame
      title={copy.renameCategory}
      onClose={onClose}
      footer={
        <Footer
          label={copy.rename}
          disabled={!canSubmit}
          onClick={() => onSubmit(trimmed)}
        />
      }
    >
      <TextInput
        size="small"
        label={copy.categoryName}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <div className={styles.form__section}>
        <h3 className={styles.form__heading}>{copy.channelsYouCanSee}</h3>
        <ChannelLines channels={channels} />
      </div>
      <p className={styles.form__scope}>{copy.renameBody}</p>
    </ModalFrame>
  );
}

export function AddChannelsModal({
  category,
  channels,
  initialChannelIds,
  onClose,
  onSubmit,
}: {
  category: Category;
  channels: Channel[];
  initialChannelIds: string[];
  onClose: () => void;
  onSubmit: (channelIds: string[]) => void;
}) {
  const available = channels.filter(
    (channel) => !category.channelIds.includes(channel.id),
  );
  const [channelIds, setChannelIds] = useState(
    initialChannelIds.filter((id) =>
      available.some((channel) => channel.id === id),
    ),
  );

  return (
    <ModalFrame
      title={copy.addChannels}
      onClose={onClose}
      footer={
        <Footer
          label={copy.add}
          disabled={channelIds.length === 0}
          onClick={() => onSubmit(channelIds)}
        />
      }
    >
      <Combobox
        size="small"
        multiple
        label={copy.channelsField}
        placeholder={copy.chooseChannels}
        options={channelOptions(available)}
        value={channelIds}
        onChange={(value) => setChannelIds(Array.isArray(value) ? value : [])}
        emptyMessage={copy.noChannels}
      />
      <p className={styles.form__scope}>{copy.createBody}</p>
    </ModalFrame>
  );
}

export function RemoveChannelsModal({
  category,
  initialChannelIds,
  onClose,
  onSubmit,
}: {
  category: Category;
  initialChannelIds: string[];
  onClose: () => void;
  onSubmit: (channelIds: string[]) => void;
}) {
  const channels = category.channelIds.map(channelById);
  const [checked, setChecked] = useState(initialChannelIds);

  const toggle = (id: string) => {
    setChecked((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  return (
    <ModalFrame
      title={copy.removeChannels}
      onClose={onClose}
      footer={
        <Footer
          label={copy.remove}
          destructive
          disabled={checked.length === 0}
          onClick={() => onSubmit(checked)}
        />
      }
    >
      <p className={styles.form__scope}>{copy.removeBody(category.label)}</p>
      <div className={styles.form__checks}>
        {channels.map((channel) => (
          <Checkbox
            key={channel.id}
            size="small"
            checked={checked.includes(channel.id)}
            onChange={() => toggle(channel.id)}
          >
            {channel.name}
          </Checkbox>
        ))}
      </div>
    </ModalFrame>
  );
}

export function NewChannelModal({
  initialName,
  initialManagedName,
  managedNames,
  onClose,
  onSubmit,
}: {
  initialName: string;
  initialManagedName: string;
  managedNames: string[];
  onClose: () => void;
  onSubmit: (name: string, managedName: string) => void;
}) {
  const [name, setName] = useState(initialName);
  const [managedName, setManagedName] = useState(initialManagedName);
  const note = assignNote(name, managedName);

  return (
    <ModalFrame
      title={copy.createChannelTitle}
      onClose={onClose}
      footer={
        <Footer
          label={copy.createChannel}
          disabled={name.trim().length === 0}
          onClick={() => onSubmit(name.trim(), managedName.trim())}
        />
      }
    >
      <TextInput
        size="small"
        label={copy.channelName}
        placeholder={copy.channelNamePlaceholder}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <Combobox
        size="small"
        label={copy.managedLabel}
        placeholder={copy.managedPlaceholder}
        leadingIcon={folderIcon}
        creatable
        clearable
        options={nameOptions(managedNames, managedName)}
        value={managedName.trim().length > 0 ? managedName.trim() : null}
        inputValue={managedName}
        onInputChange={setManagedName}
        onChange={(value) =>
          setManagedName(typeof value === 'string' ? value : '')
        }
        formatCreateLabel={(input) => `${copy.createNewPrefix}${input}`}
        message={note}
        messageTone={note ? 'info' : undefined}
      />
    </ModalFrame>
  );
}

export function ChannelSettingsModal({
  channel,
  initialManagedName,
  currentManagedName,
  managedNames,
  onClose,
  onSubmit,
}: {
  channel: Channel;
  initialManagedName: string;
  currentManagedName: string;
  managedNames: string[];
  onClose: () => void;
  onSubmit: (managedName: string) => void;
}) {
  const [channelName, setChannelName] = useState(channel.name);
  const [managedName, setManagedName] = useState(initialManagedName);
  const note = assignNote(channelName, managedName);
  const dirty =
    managedName.trim() !== currentManagedName ||
    channelName.trim() !== channel.name;

  return (
    <ModalFrame title={copy.channelSettingsTitle} onClose={onClose}>
      <p className={styles.form__heading}>{copy.info}</p>
      <TextInput
        size="small"
        label={copy.channelName}
        value={channelName}
        onChange={(event) => setChannelName(event.target.value)}
      />
      <Combobox
        size="small"
        label={copy.managedLabel}
        placeholder={copy.managedPlaceholder}
        leadingIcon={folderIcon}
        creatable
        clearable
        options={nameOptions(managedNames, managedName)}
        value={managedName.trim().length > 0 ? managedName.trim() : null}
        inputValue={managedName}
        onInputChange={setManagedName}
        onChange={(value) =>
          setManagedName(typeof value === 'string' ? value : '')
        }
        formatCreateLabel={(input) => `${copy.createNewPrefix}${input}`}
        message={note}
        messageTone={note ? 'info' : undefined}
      />
      {dirty ? (
        <div className={styles.form__save}>
          <p className={styles['form__save-message']}>{copy.unsaved}</p>
          <div className={styles.form__actions}>
            <Button
              type="button"
              emphasis="tertiary"
              size="small"
              onClick={() => {
                setChannelName(channel.name);
                setManagedName(currentManagedName);
              }}
            >
              {copy.undo}
            </Button>
            <Button
              type="button"
              emphasis="primary"
              size="small"
              onClick={() => onSubmit(managedName.trim())}
            >
              {copy.save}
            </Button>
          </div>
        </div>
      ) : null}
    </ModalFrame>
  );
}

export function PersonalCreateModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState('');
  const trimmed = name.trim();

  return (
    <ModalFrame
      title={copy.createNewCategory}
      onClose={onClose}
      footer={
        <Footer
          label={copy.create}
          disabled={trimmed.length === 0}
          onClick={() => onSubmit(trimmed)}
        />
      }
    >
      <TextInput
        size="small"
        label={copy.categoryName}
        placeholder={copy.nameYourCategory}
        value={name}
        maxLength={22}
        onChange={(event) => setName(event.target.value)}
        message={copy.dragHelp}
        messageTone="info"
      />
    </ModalFrame>
  );
}

export function PersonalRenameModal({
  category,
  onClose,
  onSubmit,
}: {
  category: Category;
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState(category.label);
  const trimmed = name.trim();
  const canSubmit =
    trimmed.length > 0 && trimmed.length <= 22 && trimmed !== category.label;

  return (
    <ModalFrame
      title={copy.renameCategory}
      onClose={onClose}
      footer={
        <Footer
          label={copy.rename}
          disabled={!canSubmit}
          onClick={() => onSubmit(trimmed)}
        />
      }
    >
      <TextInput
        size="small"
        label={copy.categoryName}
        placeholder={copy.nameYourCategory}
        value={name}
        maxLength={22}
        onChange={(event) => setName(event.target.value)}
        message={copy.dragHelp}
        messageTone="info"
      />
    </ModalFrame>
  );
}

export function DeleteCategoryModal({
  category,
  onClose,
  onSubmit,
}: {
  category: Category;
  onClose: () => void;
  onSubmit: () => void;
}) {
  return (
    <ModalFrame
      title={copy.deleteTitle}
      onClose={onClose}
      footer={<Footer label={copy.delete} destructive onClick={onSubmit} />}
    >
      <p className={styles.form__scope}>
        Channels in <strong>{category.label}</strong> will move back to the
        Channels and Direct messages categories. You're not removed from any
        channels.
      </p>
    </ModalFrame>
  );
}
