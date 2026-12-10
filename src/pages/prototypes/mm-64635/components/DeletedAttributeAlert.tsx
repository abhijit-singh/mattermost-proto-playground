// The one new mark this feature adds: a warning glyph with a tooltip. It sits
// beside a policy name on Membership Policies and beside the attribute name in
// the policy's rule table. The policy page's warning notice uses the same
// alert-outline glyph so all three marks match.
import AlertOutlineIcon from '@mattermost/compass-icons/components/alert-outline';
import { WithTooltip } from '@mattermost/compass-proto';
import { Icon } from '@mattermost/compass-ui/components/icon';
import styles from './DeletedAttributeAlert.module.scss';

type Props = {
  label: string;
};

export default function DeletedAttributeAlert({ label }: Props) {
  return (
    <WithTooltip label={label}>
      <span
        className={styles['deleted-attribute-alert']}
        role="img"
        aria-label={label}
        // Focus shows the tooltip for keyboard users; the glyph has no action.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      >
        <Icon size="16" glyph={<AlertOutlineIcon />} />
      </span>
    </WithTooltip>
  );
}
