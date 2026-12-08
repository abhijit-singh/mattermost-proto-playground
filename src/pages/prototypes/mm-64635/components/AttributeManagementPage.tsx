import { useState } from 'react';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import { AdminConsoleHeader } from '@mattermost/compass-ui/components/admin-console-header';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { SearchInput } from '@mattermost/compass-ui/components/search-input';
import { attributesForScene } from '../mm64635Data';
import AttributeTable from './AttributeTable';
import DeleteAttributeModal from './DeleteAttributeModal';
import SystemConsoleFrame from './SystemConsoleFrame';
import styles from './AttributeManagementPage.module.scss';

export type AttributePageMode = 'delete-confirm' | 'after-delete';

type Props = {
  mode: AttributePageMode;
  onDeleted?: () => void;
};

// Attribute Management stays as shipped. After the delete the Clearance row is
// gone, and the page says nothing about policies. The policy pages carry the
// signal.
export default function AttributeManagementPage({ mode, onDeleted }: Props) {
  const [confirmOpen, setConfirmOpen] = useState(mode === 'delete-confirm');
  const rows = attributesForScene(mode !== 'after-delete');

  return (
    <SystemConsoleFrame
      section="attributes"
      header={
        <AdminConsoleHeader
          title="Attribute Management"
          trailing={
            <Button
              type="button"
              emphasis="primary"
              leadingIcon={<Icon glyph={<PlusIcon />} />}
            >
              New attribute
            </Button>
          }
        />
      }
      subtitle="Define an attribute once, then choose which resources can use it."
    >
      <AdminPanel className={styles['attribute-management-panel']}>
        <div className={styles['attribute-management']}>
          <div className={styles['attribute-management__search']}>
            <SearchInput
              placeholder="Search attributes"
              aria-label="Search attributes"
            />
          </div>
          <AttributeTable rows={rows} />
        </div>
      </AdminPanel>
      {mode === 'delete-confirm' ? (
        <DeleteAttributeModal
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => onDeleted?.()}
        />
      ) : null}
    </SystemConsoleFrame>
  );
}
