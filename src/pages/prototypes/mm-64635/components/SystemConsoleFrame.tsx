// System Console page built from the compass-design admin-console layout
// specimen (src/guidelines/layouts/admin-console): AdminConsoleSidebar,
// AdminConsoleHeader, a Scrollbar workspace of AdminPanels, AdminConsoleFooter.
// why no Compass fits: AdminConsoleHeader has no subtitle slot. Attribute
// Management ships one, so `subtitle` renders a line under the header stripe.
import type { ReactNode } from 'react';
import { AdminConsoleSidebar } from '@mattermost/compass-proto';
import type { AdminConsoleSidebarGroupModel } from '@mattermost/compass-proto';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import styles from './SystemConsoleFrame.module.scss';

type ConsoleSection = 'attributes' | 'policies';

type Props = {
  section: ConsoleSection;
  header: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

function sidebarGroups(section: ConsoleSection): AdminConsoleSidebarGroupModel[] {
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
        { name: 'Attribute Management', active: section === 'attributes' },
        { name: 'Session Attributes' },
        { name: 'Attribute-Based Access' },
        { name: 'Membership Policies', active: section === 'policies' },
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
  section,
  header,
  subtitle,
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
          groups={sidebarGroups(section)}
        />
      </div>
      <div className={styles['system-console__main']}>
        <div
          className={`${styles['system-console__header']} ${
            subtitle ? styles['system-console__header--with-subtitle'] : ''
          }`}
        >
          {header}
          {subtitle ? (
            <p className={styles['system-console__subtitle']}>{subtitle}</p>
          ) : null}
        </div>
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
