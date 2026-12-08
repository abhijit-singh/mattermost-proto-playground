// why no Compass fits: Compass has no data table. This attribute table mirrors
// the shipped Attribute Management list and waits on a compass-design data table.
import DotsHorizontalIcon from '@mattermost/compass-icons/components/dots-horizontal';
import OpenInNewIcon from '@mattermost/compass-icons/components/open-in-new';
import { WithTooltip } from '@mattermost/compass-proto';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { Tag } from '@mattermost/compass-ui/components/tag';
import { ATTRIBUTE_TYPE_LABEL, type AttributeRow } from '../mm64635Data';
import AttributeTypeIcon from './AttributeTypeIcon';
import styles from './AttributeTable.module.scss';

type Props = {
  rows: AttributeRow[];
};

export default function AttributeTable({ rows }: Props) {
  return (
    <table className={styles['attribute-table']}>
      <caption className={styles['attribute-table__caption']}>Attributes</caption>
      <thead>
        <tr>
          <th className={styles['attribute-table__head']} scope="col">
            Attribute
          </th>
          <th className={styles['attribute-table__head']} scope="col">
            Type
          </th>
          <th className={styles['attribute-table__head']} scope="col">
            Applies to
          </th>
          <th className={styles['attribute-table__head']} scope="col">
            Source
          </th>
          <th className={styles['attribute-table__head']} scope="col">
            Options
          </th>
          <th
            className={`${styles['attribute-table__head']} ${styles['attribute-table__actions']}`}
            scope="col"
          >
            <span className={styles['attribute-table__caption']}>Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <th className={styles['attribute-table__cell']} scope="row">
              <span className={styles['attribute-table__name']}>{row.name}</span>
              {row.readOnly ? (
                <span className={styles['attribute-table__meta']}>
                  Definition is read-only
                </span>
              ) : null}
            </th>
            <td className={styles['attribute-table__cell']}>
              <span className={styles['attribute-table__type']}>
                <AttributeTypeIcon
                  type={row.type}
                  className={styles['attribute-table__type-icon']}
                />
                {ATTRIBUTE_TYPE_LABEL[row.type]}
              </span>
            </td>
            <td className={styles['attribute-table__cell']}>
              <Tag label={row.appliesTo} size="small" />
            </td>
            <td
              className={`${styles['attribute-table__cell']} ${styles['attribute-table__cell--muted']}`}
            >
              {row.source}
            </td>
            <td className={styles['attribute-table__cell']}>{row.options}</td>
            <td
              className={`${styles['attribute-table__cell']} ${styles['attribute-table__actions']}`}
            >
              {row.readOnly ? (
                <WithTooltip label={`Open ${row.source}`}>
                  <IconButton
                    type="button"
                    size="small"
                    padding="compact"
                    aria-label={`Open ${row.source}`}
                    icon={<Icon glyph={<OpenInNewIcon />} />}
                  />
                </WithTooltip>
              ) : (
                <WithTooltip label="More actions">
                  <IconButton
                    type="button"
                    size="small"
                    padding="compact"
                    aria-label={`More actions for ${row.name}`}
                    icon={<Icon glyph={<DotsHorizontalIcon />} />}
                  />
                </WithTooltip>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
