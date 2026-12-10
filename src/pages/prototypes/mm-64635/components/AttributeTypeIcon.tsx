// Type glyphs match the shipped AttributeIcon in
// webapp/.../access_control/editors/table_editor/attribute_selector_menu.tsx.
import ChevronDownCircleOutlineIcon from '@mattermost/compass-icons/components/chevron-down-circle-outline';
import FormatListBulletedIcon from '@mattermost/compass-icons/components/format-list-bulleted';
import MenuVariantIcon from '@mattermost/compass-icons/components/menu-variant';
import SortAscendingIcon from '@mattermost/compass-icons/components/sort-ascending';
import type { ReactElement } from 'react';
import { Icon } from '@mattermost/compass-ui/components/icon';
import type { AttributeType } from '../mm64635Data';

const GLYPHS: Record<AttributeType, ReactElement> = {
  text: <MenuVariantIcon />,
  select: <ChevronDownCircleOutlineIcon />,
  multiselect: <FormatListBulletedIcon />,
  ranked: <SortAscendingIcon />,
};

type Props = {
  type: AttributeType;
  className?: string;
};

export default function AttributeTypeIcon({ type, className }: Props) {
  return (
    <span className={className} aria-hidden="true">
      <Icon size="16" glyph={GLYPHS[type]} />
    </span>
  );
}
