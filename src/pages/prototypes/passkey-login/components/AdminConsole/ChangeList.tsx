import { useId } from 'react';
import { Tag } from '@mattermost/compass-ui/components/tag';
import { adminCopy } from '../../passkeyCopy.admin';
import type { ChangeRow } from '../../passkeyLoginData.admin';
import ActorText from './ActorText';
import styles from './ChangeList.module.scss';

/**
 * Recent changes to passkey login: value, who or what made the change, when.
 * G5·C·2 polish 3: a passkey session length change is a row too ("24 hours ·
 * Session length set by {actor} · {when}"), since it bounds every window.
 * A plain ordered list, newest first, read-only.
 *
 * Compass "no fit" (carryover 4), every candidate checked against the
 * installed compass-ui 0.1.0-alpha.32 component list:
 * - `MenuItem`: one interactive button per row; these rows aren't actions.
 * - `PopoverMenu` / `MenuGroupHeading`: a menu surface, not page content.
 * - `ThreadListItem`, `ChannelSidebarItem`: product-specific rows with their
 *   own semantics (threads, channels).
 * - `MessageSeparator`: a date rule in a message list, not a row.
 * - `Divider`: separates groups; it doesn't hold rows.
 * - No list, timeline or table export exists.
 * The cells are Compass: `Tag` for On / Off. A read-only list row belongs in
 * compass-design (request: a read-only list or timeline row for the
 * `layouts/admin-console` specimen).
 */
export interface ChangeListProps {
  rows: ChangeRow[];
  /** Opens where a token actor can be revoked (G5·C·1 item 7). */
  onOpenToken?: () => void;
}

export default function ChangeList({ rows, onOpenToken }: ChangeListProps) {
  const headingId = useId();
  if (!rows.length) return null;
  return (
    <div
      className={styles['change-list']}
      data-wt-focus="console-recent-changes"
    >
      <h3 className={styles['change-list__heading']} id={headingId}>
        {adminCopy.recentChanges}
      </h3>
      <ol className={styles['change-list__rows']} aria-labelledby={headingId}>
        {rows.map((row) => (
          <li key={row.id} className={styles['change-list__row']}>
            <Tag
              type={row.value === 'on' ? 'warning' : 'default'}
              label={
                row.value === 'length'
                  ? adminCopy.changeLengthTag(row.hours ?? 24)
                  : row.value === 'on'
                    ? adminCopy.on
                    : adminCopy.off
              }
              className={styles['change-list__tag']}
            />
            <span className={styles['change-list__text']}>
              {row.value === 'length' ? `${adminCopy.changeLength} ` : null}
              <ActorText actor={row.actor} onOpenToken={onOpenToken} /> ·{' '}
              {row.when}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
