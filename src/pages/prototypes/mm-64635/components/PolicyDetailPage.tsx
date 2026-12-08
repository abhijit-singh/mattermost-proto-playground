// why no Compass fits: Compass has no data table. The rule table and the
// assigned-channels table mirror shipped Edit Membership Policy
// (access_control/editors/table_editor) and wait on a compass-design data table.
import { useState } from 'react';
import AlertOutlineIcon from '@mattermost/compass-icons/components/alert-outline';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import ChevronLeftIcon from '@mattermost/compass-icons/components/chevron-left';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import EqualIcon from '@mattermost/compass-icons/components/equal';
import FilterVariantIcon from '@mattermost/compass-icons/components/filter-variant';
import InformationOutlineIcon from '@mattermost/compass-icons/components/information-outline';
import LockOutlineIcon from '@mattermost/compass-icons/components/lock-outline';
import NotEqualVariantIcon from '@mattermost/compass-icons/components/not-equal-variant';
import PlusIcon from '@mattermost/compass-icons/components/plus';
import TrashCanOutlineIcon from '@mattermost/compass-icons/components/trash-can-outline';
import { WithTooltip } from '@mattermost/compass-proto';
import { AdminConsoleFooter } from '@mattermost/compass-ui/components/admin-console-footer';
import { AdminConsoleHeader } from '@mattermost/compass-ui/components/admin-console-header';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Button } from '@mattermost/compass-ui/components/button';
import { Checkbox } from '@mattermost/compass-ui/components/checkbox';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { SearchInput } from '@mattermost/compass-ui/components/search-input';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import {
  AFFECTED_POLICY,
  ASSIGNED_CHANNELS,
  MISSION_ROOM_RULES,
} from '../mm64635Data';
import AttributeTypeIcon from './AttributeTypeIcon';
import DeletedAttributeAlert from './DeletedAttributeAlert';
import SystemConsoleFrame from './SystemConsoleFrame';
import styles from './PolicyDetailPage.module.scss';

type Props = {
  onBack: () => void;
};

export default function PolicyDetailPage({ onBack }: Props) {
  const [policyName, setPolicyName] = useState(AFFECTED_POLICY);
  const [rules, setRules] = useState(MISSION_ROOM_RULES);
  const deletedRule = rules.find((rule) => rule.deleted);

  return (
    <SystemConsoleFrame
      header={
        <AdminConsoleHeader
          title="Edit Membership Policy"
          showBack
          ariaLabelBack="Back to Membership Policies"
          onBackClick={onBack}
        />
      }
      footer={<AdminConsoleFooter saveDisabled={false} onCancel={onBack} />}
    >
      <div className={styles['policy-detail__name']}>
        <label
          className={styles['policy-detail__name-label']}
          htmlFor="membership-policy-name"
        >
          Membership policy name:
        </label>
        <TextInput
          id="membership-policy-name"
          type="text"
          value={policyName}
          onChange={(event) => setPolicyName(event.target.value)}
          autoComplete="off"
        />
      </div>

      <AdminPanel
        title="Attribute-based membership rules"
        subtitle="Select user attributes and values that qualifying users must have"
        headerActions={
          <Button type="button" emphasis="primary">
            Switch to Advanced Mode
          </Button>
        }
      >
        <div className={styles['policy-detail__rules']}>
          {deletedRule ? (
            <SectionNotice
              type="warning"
              icon={<Icon glyph={<AlertOutlineIcon />} />}
              title="This policy uses a deleted attribute"
              description={`The marked rule uses ${deletedRule.attribute}, which was deleted. Choose another attribute or remove the rule.`}
            />
          ) : null}
          <table className={styles['rule-table']}>
            <caption className={styles['policy-detail__caption']}>
              Membership rules
            </caption>
            <thead>
              <tr>
                <th className={styles['rule-table__head']} scope="col">
                  Attribute
                </th>
                <th className={styles['rule-table__head']} scope="col">
                  Operator
                </th>
                <th className={styles['rule-table__head']} scope="col">
                  Values
                </th>
                <th className={styles['rule-table__head']} scope="col">
                  <span className={styles['policy-detail__caption']}>Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule, index) => {
                const ruleNumber = index + 1;
                return (
                  <tr key={rule.id}>
                    <td className={styles['rule-table__cell']}>
                      <span className={styles['rule-table__selector']}>
                        {rule.deleted ? (
                          <DeletedAttributeAlert
                            label={`${rule.attribute} was deleted`}
                          />
                        ) : (
                          <AttributeTypeIcon
                            type={rule.attributeType}
                            className={styles['rule-table__glyph']}
                          />
                        )}
                        <button
                          type="button"
                          className={styles['rule-table__selector-button']}
                          aria-label={`Attribute for rule ${ruleNumber}: ${rule.attribute}`}
                        >
                          {rule.attribute}
                        </button>
                      </span>
                    </td>
                    <td className={styles['rule-table__cell']}>
                      <span className={styles['rule-table__selector']}>
                        <span
                          className={styles['rule-table__glyph']}
                          aria-hidden="true"
                        >
                          <Icon
                            size="16"
                            glyph={
                              rule.operator === 'is' ? (
                                <EqualIcon />
                              ) : (
                                <NotEqualVariantIcon />
                              )
                            }
                          />
                        </span>
                        <button
                          type="button"
                          className={styles['rule-table__selector-button']}
                          aria-label={`Operator for rule ${ruleNumber}: ${rule.operator}`}
                        >
                          {rule.operator}
                        </button>
                      </span>
                    </td>
                    <td className={styles['rule-table__cell']}>
                      <button
                        type="button"
                        className={styles['rule-table__value']}
                        aria-label={`Values for rule ${ruleNumber}: ${rule.value}`}
                      >
                        <span>{rule.value}</span>
                        <span
                          className={styles['rule-table__glyph']}
                          aria-hidden="true"
                        >
                          <Icon size="16" glyph={<ChevronDownIcon />} />
                        </span>
                      </button>
                    </td>
                    <td
                      className={`${styles['rule-table__cell']} ${styles['rule-table__remove']}`}
                    >
                      <WithTooltip label="Remove rule">
                        <IconButton
                          type="button"
                          size="small"
                          padding="compact"
                          aria-label={`Remove rule ${ruleNumber}`}
                          icon={<Icon glyph={<TrashCanOutlineIcon />} />}
                          onClick={() =>
                            setRules((current) =>
                              current.filter((item) => item.id !== rule.id),
                            )
                          }
                        />
                      </WithTooltip>
                    </td>
                  </tr>
                );
              })}
              <tr>
                <td className={styles['rule-table__add']} colSpan={4}>
                  <Button
                    type="button"
                    emphasis="tertiary"
                    size="small"
                    leadingIcon={<Icon glyph={<PlusIcon />} />}
                  >
                    Add attribute
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
          <div className={styles['policy-detail__rules-footer']}>
            <p className={styles['policy-detail__help']}>
              Each row is a single condition that must be met for a user to
              comply with the policy. All rules are combined with logical AND
              operator (<code className={styles['policy-detail__code']}>&amp;&amp;</code>).
            </p>
            <Button type="button" emphasis="tertiary" size="small">
              Test access rule
            </Button>
          </div>
        </div>
      </AdminPanel>

      <AdminPanel
        title="Assigned channels"
        subtitle="Add channels that this membership policy will apply to."
        headerActions={
          <Button type="button" emphasis="primary">
            Add channels
          </Button>
        }
      >
        <div className={styles['policy-detail__channels']}>
          <div className={styles['policy-detail__channels-toolbar']}>
            <div className={styles['policy-detail__search']}>
              <SearchInput placeholder="Search" aria-label="Search channels" />
            </div>
            <Button
              type="button"
              emphasis="quaternary"
              size="small"
              leadingIcon={<Icon glyph={<FilterVariantIcon />} />}
            >
              Filters
            </Button>
          </div>
          <table className={styles['channel-table']}>
            <caption className={styles['policy-detail__caption']}>
              Assigned channels
            </caption>
            <thead>
              <tr>
                <th className={styles['channel-table__head']} scope="col">
                  Name
                </th>
                <th className={styles['channel-table__head']} scope="col">
                  Team
                </th>
                <th className={styles['channel-table__head']} scope="col">
                  <span className={styles['channel-table__auto-add-head']}>
                    <Checkbox aria-label="Auto-add members for all channels">
                      Auto-add members
                    </Checkbox>
                    <span
                      className={styles['rule-table__glyph']}
                      aria-hidden="true"
                    >
                      <Icon size="16" glyph={<InformationOutlineIcon />} />
                    </span>
                  </span>
                </th>
                <th className={styles['channel-table__head']} scope="col">
                  <span className={styles['policy-detail__caption']}>Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ASSIGNED_CHANNELS.map((channel) => (
                <tr key={channel.name}>
                  <td className={styles['channel-table__cell']}>
                    <span className={styles['channel-table__name']}>
                      <span
                        className={styles['rule-table__glyph']}
                        aria-hidden="true"
                      >
                        <Icon size="16" glyph={<LockOutlineIcon />} />
                      </span>
                      {channel.name}
                    </span>
                  </td>
                  <td className={styles['channel-table__cell']}>{channel.team}</td>
                  <td className={styles['channel-table__cell']}>
                    <Checkbox aria-label={`Auto-add members to ${channel.name}`}>
                      Off
                    </Checkbox>
                  </td>
                  <td
                    className={`${styles['channel-table__cell']} ${styles['channel-table__remove']}`}
                  >
                    <Button type="button" emphasis="link" size="small">
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={styles['policy-detail__pagination']}>
            <span>
              1 - {ASSIGNED_CHANNELS.length} of {ASSIGNED_CHANNELS.length}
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
        title="Delete policy"
        subtitle="Remove all assigned resources (eg. Channels and Teams) to be able to delete this policy"
        headerActions={
          <Button type="button" emphasis="primary" destructive disabled>
            Delete
          </Button>
        }
      />
    </SystemConsoleFrame>
  );
}
