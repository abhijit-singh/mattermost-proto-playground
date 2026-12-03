import { useEffect, useId, useState } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import styles from './PasskeyName.module.scss';

/**
 * STASHED 2026-11-30. Not imported anywhere. See `../README.md`.
 *
 * "Name: {default} · Change": naming a passkey while adding it. Removed from
 * every add flow when rename moved to Profile → Security (G2 rule 8,
 * amended). Restored here from the round-3 / G7·A source, so it is self-
 * contained: its strings live below rather than in `passkeyCopy.ts`.
 *
 * Built from Compass `TextInput` and a link `Button`. The link uses the
 * default (medium) size so its 14px label sits on the name's baseline.
 */
const copy = {
  nameLine: (name: string) => `Name: ${name}`,
  change: 'Change',
  changeNameLabel: 'Change passkey name',
  nameLabel: 'Passkey name',
  // Reconstructed from options.md ("Name at add time"); the exact round-3
  // string was not kept.
  nameHelp: 'Leave as is to name it after this browser.',
};

export interface PasskeyNameProps {
  value: string;
  onChange: (next: string) => void;
}

export default function PasskeyName({ value, onChange }: PasskeyNameProps) {
  const [editing, setEditing] = useState(false);
  const id = useId();

  // Move focus into the field when it opens (no autoFocus attribute).
  useEffect(() => {
    if (editing) document.getElementById(id)?.focus();
  }, [editing, id]);

  if (editing) {
    return (
      <div className={styles['passkey-name']}>
        <TextInput
          id={id}
          type="text"
          label={copy.nameLabel}
          value={value}
          maxLength={64}
          onChange={(e) => onChange(e.target.value)}
          message={copy.nameHelp}
        />
      </div>
    );
  }

  return (
    <p className={styles['passkey-name__line']}>
      <span>{copy.nameLine(value)}</span>
      <span aria-hidden="true">·</span>
      <Button
        emphasis="link"
        onClick={() => setEditing(true)}
        aria-label={copy.changeNameLabel}
      >
        {copy.change}
      </Button>
    </p>
  );
}
