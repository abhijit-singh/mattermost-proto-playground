import type { Ref } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';

/**
 * STASHED 2026-11-30. Not imported anywhere. See `../README.md`.
 *
 * The "Rename" text button that sat beside Delete at the end of each Profile
 * → Security passkey row (`components/PasskeyList`, states `list`, `rename`,
 * `renamed`, `aaguid-names`). Retired when the G7·A notes asked for "just a
 * pencil icon next to the name"; the live row now has a pencil `IconButton`
 * right after the name. Kept as it shipped in the row: tertiary, small,
 * compact, with the accessible name "Rename {name}". The ref let the row
 * return focus here after Save or Cancel.
 */
const copy = {
  rename: 'Rename', // rename_category_modal.rename
  renameLabel: (name: string) => `Rename ${name}`,
};

export interface RenameTextButtonProps {
  /** The name the row shows (browser + OS, or the provider variant). */
  label: string;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
}

export default function RenameTextButton({
  label,
  onClick,
  ref,
}: RenameTextButtonProps) {
  return (
    <Button
      ref={ref}
      emphasis="tertiary"
      size="small"
      compact
      onClick={onClick}
      aria-label={copy.renameLabel(label)}
    >
      {copy.rename}
    </Button>
  );
}
