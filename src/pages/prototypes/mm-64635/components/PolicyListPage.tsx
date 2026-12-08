// why no Compass fits: Compass has no data table. The policy and sync job
// tables mirror shipped Membership Policies and wait on a compass-design data table.
import ChevronLeftIcon from '@mattermost/compass-icons/components/chevron-left';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import DotsVerticalIcon from '@mattermost/compass-icons/components/dots-vertical';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import { WithTooltip } from '@mattermost/compass-proto';
import { AdminConsoleFooter } from '@mattermost/compass-ui/components/admin-console-footer';
import { AdminConsoleHeader } from '@mattermost/compass-ui/components/admin-console-header';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { SearchInput } from '@mattermost/compass-ui/components/search-input';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { POLICIES, SYNC_JOBS } from '../mm64635Data';
import DeletedAttributeAlert from './DeletedAttributeAlert';
import SystemConsoleFrame from './SystemConsoleFrame';
import styles from './PolicyListPage.module.scss';

type Props = {
  onOpenPolicy: () => void;
};

export default function PolicyListPage({ onOpenPolicy }: Props) {
  return (
    <SystemConsoleFrame
      section="policies"
      header={<AdminConsoleHeader title="Membership Policies" />}
      footer={<AdminConsoleFooter saveDisabled />}
    >
      <AdminPanel
        title="Membership Policies"
        subtitle="Create policies containing attribute-based membership rules and the channels they apply to."
        headerActions={
          <Button
            type="button"
            emphasis="primary"
            leadingIcon={<Icon glyph={<PlusIcon />} />}
          >
            Add policy
          </Button>
        }
      >
        <div className={styles['policy-list']}>
          <div className={styles['policy-list__search']}>
            <SearchInput placeholder="Search" aria-label="Search policies" />
          </div>
          <table className={styles['policy-list__table']}>
            <caption className={styles['policy-list__caption']}>
              Membership policies
            </caption>
            <thead>
              <tr>
                <th className={styles['policy-list__head']} scope="col">
                  Name
                </th>
                <th
                  className={`${styles['policy-list__head']} ${styles['policy-list__applies']}`}
                  scope="col"
                >
                  Applies to
                </th>
                <th
                  className={`${styles['policy-list__head']} ${styles['policy-list__actions']}`}
                  scope="col"
                >
                  <span className={styles['policy-list__caption']}>Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {POLICIES.map((policy) => {
                const opensDetail = policy.deletedAttribute !== undefined;
                return (
                  <tr
                    key={policy.id}
                    className={`${styles['policy-list__row']} ${
                      opensDetail ? styles['policy-list__row--link'] : ''
                    }`}
                    onClick={opensDetail ? onOpenPolicy : undefined}
                  >
                    <th className={styles['policy-list__cell']} scope="row">
                      <span className={styles['policy-list__name']}>
                        {policy.name}
                        {policy.deletedAttribute ? (
                          <DeletedAttributeAlert
                            label={`Uses deleted attribute: ${policy.deletedAttribute}`}
                          />
                        ) : null}
                      </span>
                    </th>
                    <td
                      className={`${styles['policy-list__cell']} ${styles['policy-list__applies']}`}
                    >
                      {policy.appliesTo}
                    </td>
                    <td
                      className={`${styles['policy-list__cell']} ${styles['policy-list__actions']}`}
                    >
                      <WithTooltip label="Policy actions">
                        <IconButton
                          type="button"
                          size="small"
                          padding="compact"
                          aria-label={`Policy actions for ${policy.name}`}
                          icon={<Icon glyph={<DotsVerticalIcon />} />}
                          onClick={(event) => event.stopPropagation()}
                        />
                      </WithTooltip>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className={styles['policy-list__pagination']}>
            <span>
              1 - {POLICIES.length} of {POLICIES.length}
            </span>
            <IconButton
              type="button"
              size="small"
              padding="compact"
              aria-label="Previous page"
              disabled
              icon={<Icon glyph={<ChevronLeftIcon />} />}
            />
            <IconButton
              type="button"
              size="small"
              padding="compact"
              aria-label="Next page"
              disabled
              icon={<Icon glyph={<ChevronRightIcon />} />}
            />
          </div>
        </div>
      </AdminPanel>

      <AdminPanel
        title="Membership Sync Jobs"
        subtitle="Re-sync channel membership for channels assigned to a membership policy."
        headerActions={
          <Button
            type="button"
            emphasis="primary"
            leadingIcon={<Icon glyph={<PlusIcon />} />}
          >
            Run Channel Sync
          </Button>
        }
      >
        <div className={styles['policy-list']}>
          <SectionNotice
            type="info"
            title="This syncs channel membership only"
            description={
              <>
                To re-sync team membership, use <strong>Sync now</strong> in
                Team Settings → Team Membership or the team’s page in the System
                Console.
              </>
            }
          />
          <table className={styles['policy-list__table']}>
            <caption className={styles['policy-list__caption']}>
              Membership sync jobs
            </caption>
            <thead>
              <tr>
                <th className={styles['policy-list__head']} scope="col">
                  Status
                </th>
                <th className={styles['policy-list__head']} scope="col">
                  Finish Time
                </th>
                <th className={styles['policy-list__head']} scope="col">
                  Run Time
                </th>
                <th
                  className={`${styles['policy-list__head']} ${styles['policy-list__actions']}`}
                  scope="col"
                >
                  <span className={styles['policy-list__caption']}>Details</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {SYNC_JOBS.map((job) => (
                <tr key={job.id}>
                  <td
                    className={`${styles['policy-list__cell']} ${styles['policy-list__status']}`}
                  >
                    {job.status}
                  </td>
                  <td className={styles['policy-list__cell']}>{job.finished}</td>
                  <td className={styles['policy-list__cell']}>{job.runTime}</td>
                  <td
                    className={`${styles['policy-list__cell']} ${styles['policy-list__details']}`}
                  >
                    <Button
                      type="button"
                      size="small"
                      emphasis="dim"
                      trailingIcon={<Icon glyph={<ChevronRightIcon />} />}
                    >
                      View details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminPanel>
    </SystemConsoleFrame>
  );
}
