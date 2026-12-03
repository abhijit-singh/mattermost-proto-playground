import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import PencilOutlineIcon from '@mattermost/compass-icons/components/pencil-outline';
import { WithTooltip } from '@mattermost/compass-proto';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { Tag } from '@mattermost/compass-ui/components/tag';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import { copy } from '../../passkeyCopy';
import type { Passkey } from '../../passkeyLoginData';
import styles from './PasskeyList.module.scss';

/**
 * The one passkey list, shared by the setup page ("Your passkeys"), Profile →
 * Security and the mobile in-app success. Each row is name, dates and, in
 * Profile, a "This device" tag, a pencil (rename) right after the name, and
 * Delete at the row's end.
 *
 * Rename (Profile only, parent frame G2 rule 8 amended; pencil per the G7·A
 * notes, 2026-11-30) swaps the row into an inline edit: Compass `TextInput`
 * plus Save and Cancel. Enter saves, Escape cancels, and focus returns to the
 * row's pencil either way. The pencil is a Compass `IconButton` with the
 * proto `WithTooltip` host ("Rename"); its accessible name stays
 * "Rename {name}". It is `x-small` + `padding="compact"` (20px), in line
 * with the name, and sits 2px inside the name row's gap. `data-passkey-rename`
 * lets the host move focus to a row's pencil after a delete. The earlier
 * "Rename" text button is in `stash/RenameTextButton/`.
 *
 * Why no Compass for the row: Compass has no list-row or table-row export.
 * `MenuItem` is a single button (a row here holds its own buttons), and
 * `ThreadListItem` / `ChannelSidebarItem` are product-specific rows. The
 * cells inside a row are Compass (`Tag`, `Button`, `TextInput`). A list-row
 * component is the compass-design ask this would move to.
 */
export interface PasskeyListProps {
  passkeys: Passkey[];
  /** Show AAGUID provider names instead of browser + OS (Q16 option). */
  aaguidNames?: boolean;
  /** Profile: adds Last used / Never used and the "This device" tag. */
  showUsage?: boolean;
  /** Profile: a Delete button on each row. */
  onDelete?: (passkey: Passkey) => void;
  /** Profile: a pencil (rename) after each name. Omit to hide it. */
  onRename?: (passkey: Passkey, name: string) => void;
  /** The row in inline edit (one at a time). The host owns it. */
  editingId?: string | null;
  onEditingChange?: (id: string | null) => void;
  /**
   * Set C (admin user page): prefix the meta with "Renamed from {default}"
   * when the user renamed the passkey (G2 rule 8 amended). Omit elsewhere.
   */
  renamedLabel?: (defaultName: string) => string;
  /** Mobile in-app success uses the mobile body size. */
  size?: 'default' | 'mobile';
  'aria-labelledby'?: string;
  /** Guided-walkthrough anchor (`data-wt-focus`). No effect on the UI. */
  walkthroughFocus?: string;
}

export default function PasskeyList({
  passkeys,
  aaguidNames = false,
  showUsage = false,
  onDelete,
  onRename,
  editingId = null,
  onEditingChange,
  renamedLabel,
  size = 'default',
  'aria-labelledby': labelledBy,
  walkthroughFocus,
}: PasskeyListProps) {
  // Focus returns to the row's pencil when its edit ends (WCAG 2.4.3).
  // Only when the form held focus and is gone (focus fell to the body), so
  // an edit closed by Delete or a state change never pulls focus back.
  const renameButtons = useRef(new Map<string, HTMLButtonElement>());
  const prevEditing = useRef(editingId);
  useEffect(() => {
    const prev = prevEditing.current;
    prevEditing.current = editingId;
    if (!prev || editingId !== null) return;
    const active = document.activeElement;
    if (!active || active === document.body) {
      renameButtons.current.get(prev)?.focus();
    }
  }, [editingId]);

  return (
    <ul
      className={[
        styles['passkey-list'],
        size === 'mobile' && styles['passkey-list--mobile'],
      ]
        .filter(Boolean)
        .join(' ')}
      aria-labelledby={labelledBy}
      data-wt-focus={walkthroughFocus}
    >
      {passkeys.map((p) => {
        const label = aaguidNames ? p.aaguidName : p.name;
        if (onRename && editingId === p.id) {
          return (
            <li key={p.id} className={styles['passkey-list__row']}>
              <RenameForm
                initial={label}
                onSave={(next) => onRename(p, next)}
                onCancel={() => onEditingChange?.(null)}
              />
            </li>
          );
        }
        return (
          <li key={p.id} className={styles['passkey-list__row']}>
            <div className={styles['passkey-list__text']}>
              <span className={styles['passkey-list__name']}>
                {label}
                {showUsage && p.thisDevice ? (
                  <Tag type="info-dim" size="x-small" label={copy.thisDevice} />
                ) : null}
                {onRename ? (
                  <WithTooltip
                    label={copy.rename}
                    className={styles['passkey-list__rename']}
                  >
                    <IconButton
                      ref={(el) => {
                        if (el) renameButtons.current.set(p.id, el);
                        else renameButtons.current.delete(p.id);
                      }}
                      icon={<Icon glyph={<PencilOutlineIcon />} />}
                      size="x-small"
                      padding="compact"
                      data-passkey-rename={p.id}
                      onClick={() => onEditingChange?.(p.id)}
                      aria-label={copy.renameLabel(label)}
                    />
                  </WithTooltip>
                ) : null}
              </span>
              <span className={styles['passkey-list__meta']}>
                {renamedLabel && p.defaultName && p.defaultName !== label
                  ? `${renamedLabel(p.defaultName)} · `
                  : null}
                {copy.addedOn(p.added)}
                {showUsage
                  ? ` · ${p.lastUsed ? copy.lastUsed(p.lastUsed) : copy.neverUsed}`
                  : null}
              </span>
            </div>
            {onDelete ? (
              <div className={styles['passkey-list__actions']}>
                <Button
                  emphasis="tertiary"
                  destructive
                  size="small"
                  compact
                  onClick={() => onDelete(p)}
                  aria-label={copy.deleteLabel(label)}
                >
                  {copy.delete}
                </Button>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

interface RenameFormProps {
  initial: string;
  onSave: (name: string) => void;
  onCancel: () => void;
}

/** The row in edit mode: one field, Save and Cancel. */
function RenameForm({ initial, onSave, onCancel }: RenameFormProps) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus moves into the field with the name selected (no autoFocus).
  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = value.trim();
    if (!next) {
      setError(true);
      inputRef.current?.focus();
      return;
    }
    onSave(next);
  };

  // Escape cancels the edit only; it must not reach the Profile modal, which
  // closes on Escape.
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    onCancel();
  };

  return (
    <form className={styles['passkey-list__edit']} onSubmit={submit} noValidate>
      <TextInput
        ref={inputRef}
        type="text"
        label={copy.nameLabel}
        value={value}
        maxLength={64}
        invalid={error}
        message={error ? copy.nameRequired : undefined}
        onChange={(e) => {
          setValue(e.target.value);
          if (error) setError(false);
        }}
        onKeyDown={onKeyDown}
        className={styles['passkey-list__field']}
      />
      <div className={styles['passkey-list__edit-actions']}>
        <Button type="submit" emphasis="primary" size="small">
          {copy.save}
        </Button>
        <Button emphasis="tertiary" size="small" onClick={onCancel}>
          {copy.cancel}
        </Button>
      </div>
    </form>
  );
}
