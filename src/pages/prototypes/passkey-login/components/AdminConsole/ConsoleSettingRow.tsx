import { useId, type ReactNode } from 'react';
import { Radio } from '@mattermost/compass-ui/components/radio';
import { adminCopy } from '../../passkeyCopy.admin';
import styles from './ConsoleSettingRow.module.scss';

/**
 * One System Console setting as on mock 02 and the shipped `bool` / `text`
 * settings: label in the left column, the control, help text and any extra
 * lines (the state line, recent changes) in the right column.
 *
 * Why not a Compass export: `Field` stacks its label over the control, and
 * `AdminPanel` is a whole section, not a row. Compass has no console setting
 * row (compass-design request: an admin console setting row, the
 * `layouts/admin-console` specimen's row as a component), so this composes Compass `Radio` (and the scene's `TextInput`) in the
 * layout of the compass-design `layouts/admin-console` specimen. Production
 * keeps the webapp's `BooleanSetting` / `TextSetting`.
 */
export interface ConsoleSettingRowProps {
  label: ReactNode;
  /** The label's id, so the control can point to it. */
  labelId: string;
  control: ReactNode;
  help?: ReactNode;
  /**
   * The help text's id. The scene passes the same id to the control's
   * `aria-describedby`, so the help is read with the control (G5·C·1
   * item 8).
   */
  helpId?: string;
  /** Lines under the help text (state line, recent changes, notices). */
  children?: ReactNode;
  walkthroughFocus?: string;
}

export default function ConsoleSettingRow({
  label,
  labelId,
  control,
  help,
  helpId,
  children,
  walkthroughFocus,
}: ConsoleSettingRowProps) {
  return (
    <div className={styles['console-setting']} data-wt-focus={walkthroughFocus}>
      <div className={styles['console-setting__label']} id={labelId}>
        {label}
      </div>
      <div className={styles['console-setting__fields']}>
        {control}
        {help ? (
          <p className={styles['console-setting__help']} id={helpId}>
            {help}
          </p>
        ) : null}
        {children}
      </div>
    </div>
  );
}

export interface BoolRadiosProps {
  value: boolean;
  onChange: (value: boolean) => void;
  labelledBy: string;
  /** Space-separated ids: the help text and the state line (item 8). */
  describedBy?: string;
  disabled?: boolean;
}

/** The shipped True / False pair for a `bool` setting (`admin.true`). */
export function BoolRadios({
  value,
  onChange,
  labelledBy,
  describedBy,
  disabled,
}: BoolRadiosProps) {
  const name = useId();
  return (
    <div
      className={styles['console-setting__radios']}
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
    >
      <Radio
        name={name}
        value="true"
        checked={value}
        disabled={disabled}
        onChange={() => onChange(true)}
      >
        {adminCopy.true}
      </Radio>
      <Radio
        name={name}
        value="false"
        checked={!value}
        disabled={disabled}
        onChange={() => onChange(false)}
      >
        {adminCopy.false}
      </Radio>
    </div>
  );
}
