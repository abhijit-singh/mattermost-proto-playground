// System Console page built from the compass-design admin-console layout
// specimen (src/guidelines/layouts/admin-console): AdminConsoleSidebar,
// AdminConsoleHeader, a Scrollbar workspace of AdminPanels, AdminConsoleFooter.
import type { ReactNode } from 'react';
import { AdminConsoleSidebar } from '@mattermost/compass-proto';
import type { AdminConsoleSidebarGroupModel } from '@mattermost/compass-proto';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import styles from './SystemConsoleFrame.module.scss';

type Props = {
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

function sidebarGroups(): AdminConsoleSidebarGroupModel[] {
  return [
    {
      key: 'about',
      categoryLabel: 'About',
      categoryIconKey: 'billing',
      stickyCategory: true,
      items: [{ name: 'Edition and License' }],
    },
    {
      key: 'reporting',
      categoryLabel: 'Reporting',
      categoryIconKey: 'reporting',
      items: [
        { name: 'Workspace Optimization' },
        { name: 'System Statistics' },
        { name: 'Team Statistics' },
        { name: 'Server Logs' },
      ],
    },
    {
      key: 'user-management',
      categoryLabel: 'User Management',
      categoryIconKey: 'users',
      items: [
        { name: 'Users' },
        { name: 'Groups' },
        { name: 'Teams' },
        { name: 'Channels' },
        { name: 'Permissions' },
        { name: 'Delegated Granular Administration' },
      ],
    },
    {
      key: 'system-attributes',
      categoryLabel: 'System Attributes',
      categoryIconKey: 'compliance',
      items: [
        { name: 'Attribute Management' },
        { name: 'Session Attributes' },
        { name: 'Attribute-Based Access' },
        { name: 'Membership Policies', active: true },
        { name: 'Permission Policies' },
      ],
    },
    {
      key: 'environment',
      categoryLabel: 'Environment',
      categoryIconKey: 'environment',
      items: [
        { name: 'Web Server' },
        { name: 'Database' },
        { name: 'Elasticsearch' },
        { name: 'File Storage' },
        { name: 'Image Proxy' },
        { name: 'SMTP' },
        { name: 'Push Notification Server' },
        { name: 'High Availability' },
        { name: 'Rate Limiting' },
      ],
    },
  ];
}

export default function SystemConsoleFrame({
  header,
  footer,
  children,
}: Props) {
  return (
    <div className={styles['system-console']}>
      <div className={styles['system-console__sidebar']}>
        <AdminConsoleSidebar
          consoleTitle="System Console"
          userHandle="@admin"
          userDisplayName="Admin"
          groups={sidebarGroups()}
        />
      </div>
      <div className={styles['system-console__main']}>
        <div className={styles['system-console__header']}>{header}</div>
        <div className={styles['system-console__scroll']}>
          <Scrollbar>
            <div className={styles['system-console__panels']}>{children}</div>
          </Scrollbar>
        </div>
        {footer}
      </div>
    </div>
  );
}
