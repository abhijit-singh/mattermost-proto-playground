import { useState, type ReactNode } from 'react';
import ChevronLeftIcon from '@mattermost/compass-icons/components/chevron-left';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import { WithTooltip } from '@mattermost/compass-proto';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { Tag } from '@mattermost/compass-ui/components/tag';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import { adminCopy } from '../../passkeyCopy.admin';
import type { CoverageUser } from '../../passkeyLoginData.admin';
import styles from './CoverageTable.module.scss';

/**
 * The coverage list (S11): one row per active user with passkey count,
 * latest passkey name, last used and last emailed. A semantic `<table>` with
 * column headers, then a "1–10 of 360" pager.
 *
 * Compass "no fit" (carryover 4), every candidate checked against the
 * installed compass-ui 0.1.0-alpha.32 component list:
 * - No `Table`, `DataGrid` or list-table export exists. Production mirrors
 *   the webapp's `AdminConsoleListTable` (`admin_console/list_table`, on
 *   `@tanstack/react-table`), which is not in compass-ui.
 * - `MenuItem`: one interactive button per row; a row here holds a link
 *   cell, a tag and plain cells under column headers.
 * - `ThreadListItem`, `ChannelSidebarItem`, `UserAvatarGroup`: product rows
 *   or avatar stacks, not tabular data.
 * - `AdminPanel`: the section around the table (used by the scene), not rows.
 * - `PaginationDots`: carousel position dots, not a page range; the pager is
 *   two Compass `IconButton`s with `WithTooltip` and a range label.
 * Cells are Compass: `UserAvatar`, `Button` (link) for the name, `Tag`.
 * This is the parent's `new_component_request` (data table).
 *
 * G5·C·1 item 6: no sideways scroll. Below a 640px container the table
 * reflows: each user becomes a stacked block (name, then "Column: value"
 * lines from `data-label`). The header row stays in the DOM, visually
 * hidden, so screen readers keep the column names.
 *
 * G5·C·2 polish 1: the pager pages through the sample rows the prototype
 * holds (Next is disabled past them), and only users with a drawn admin page
 * are links (`canOpen`), so a name never opens someone else's details.
 * Polish 7: "No passkey" is a warning Tag (Tag guideline: danger is for a
 * failure or restricted state).
 */
const PAGE_SIZE = 10;

const COLUMNS = [
  'colName',
  'colEmail',
  'colPasskeys',
  'colLatest',
  'colLastUsed',
  'colLastEmailed',
] as const;

export interface CoverageTableProps {
  /** Every sample row for the current filter; the table pages them. */
  users: CoverageUser[];
  /** Total rows behind the pager (the filtered count). */
  total: number;
  onOpenUser: (user: CoverageUser) => void;
  /** Whether a user's name opens their admin page (drawn users only). */
  canOpen: (user: CoverageUser) => boolean;
  /** Shown instead of the table when `users` is empty. */
  empty?: ReactNode;
  caption: string;
}

export default function CoverageTable({
  users,
  total,
  onOpenUser,
  canOpen,
  empty,
  caption,
}: CoverageTableProps) {
  const [page, setPage] = useState(0);
  if (!users.length) return <>{empty}</>;
  // The prototype holds a sample of the list; the range counts the real
  // total, and Next stops where the sample ends.
  const lastPage = Math.max(0, Math.ceil(users.length / PAGE_SIZE) - 1);
  const current = Math.min(page, lastPage);
  const rows = users.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const from = current * PAGE_SIZE + 1;
  const to = Math.min(from + rows.length - 1, total);
  return (
    <div className={styles['coverage-table']}>
      <div className={styles['coverage-table__frame']}>
        <table className={styles['coverage-table__table']}>
          <caption className={styles['coverage-table__caption']}>
            {caption}
          </caption>
          <thead className={styles['coverage-table__head']}>
            <tr>
              {COLUMNS.map((c) => (
                <th key={c} scope="col">
                  {adminCopy[c]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className={styles['coverage-table__row']}>
                <th scope="row" className={styles['coverage-table__name']}>
                  <UserAvatar
                    alt=""
                    name={u.displayName}
                    size="24"
                    className={styles['coverage-table__avatar']}
                  />
                  <span className={styles['coverage-table__who']}>
                    {canOpen(u) ? (
                      <Button
                        emphasis="link"
                        size="small"
                        onClick={() => onOpenUser(u)}
                      >
                        {u.displayName}
                      </Button>
                    ) : (
                      <span className={styles['coverage-table__display']}>
                        {u.displayName}
                      </span>
                    )}
                    <span className={styles['coverage-table__username']}>
                      @{u.username}
                    </span>
                  </span>
                </th>
                <td data-label={adminCopy.colEmail}>{u.email}</td>
                <td data-label={adminCopy.colPasskeys}>
                  {u.passkeys === 0 ? (
                    <Tag type="warning" label={adminCopy.filterNone} />
                  ) : (
                    u.passkeys
                  )}
                </td>
                <td data-label={adminCopy.colLatest}>
                  {u.latestPasskey ?? adminCopy.dash}
                </td>
                <td data-label={adminCopy.colLastUsed}>
                  {u.passkeys === 0
                    ? adminCopy.dash
                    : (u.lastUsed ?? adminCopy.never)}
                </td>
                <td data-label={adminCopy.colLastEmailed}>
                  {u.lastEmailed ?? adminCopy.never}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles['coverage-table__pager']}>
        <span className={styles['coverage-table__range']} aria-live="polite">
          {adminCopy.pageOf(from, to, total)}
        </span>
        <WithTooltip label={adminCopy.previousPage}>
          <IconButton
            icon={<Icon glyph={<ChevronLeftIcon />} />}
            size="small"
            padding="compact"
            aria-label={adminCopy.previousPage}
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          />
        </WithTooltip>
        <WithTooltip label={adminCopy.nextPage}>
          <IconButton
            icon={<Icon glyph={<ChevronRightIcon />} />}
            size="small"
            padding="compact"
            aria-label={adminCopy.nextPage}
            disabled={current >= lastPage}
            onClick={() => setPage(current + 1)}
          />
        </WithTooltip>
      </div>
    </div>
  );
}
