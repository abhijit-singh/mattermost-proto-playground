import { useId, useState, type ReactNode } from 'react';
import ChevronRightIcon from '@mattermost/compass-icons/components/chevron-right';
import { Icon } from '@mattermost/compass-ui/components/icon';
import styles from './AppPathDisclosure.module.scss';

/**
 * Step 2's "Already logged in to the Mattermost app?" behind a disclosure
 * (G5·A·4 polish 6), closed by default so the QR code and the waiting notice
 * lead the step.
 *
 * Why no Compass: Compass has no generic collapsible (`AdminPanel expandable`
 * is System Console only). Hand-built to the compass-build "Collapsible
 * section style": bordered, a full-width header button at least 44px tall
 * with a 16px chevron, grid `0fr` → `1fr` at `--duration-moderate`, the body
 * `inert` while closed. A collapsible export is the compass-design ask.
 */
export interface AppPathDisclosureProps {
  title: string;
  children: ReactNode;
}

export default function AppPathDisclosure({
  title,
  children,
}: AppPathDisclosureProps) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();

  return (
    <div
      className={[
        styles['app-path-disclosure'],
        open && styles['app-path-disclosure--open'],
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <button
        type="button"
        className={styles['app-path-disclosure__header']}
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon
          glyph={<ChevronRightIcon />}
          size="16"
          className={styles['app-path-disclosure__chevron']}
        />
        <span className={styles['app-path-disclosure__title']}>{title}</span>
      </button>
      <div className={styles['app-path-disclosure__collapse']}>
        <div
          id={bodyId}
          className={styles['app-path-disclosure__inner']}
          inert={!open}
        >
          <div className={styles['app-path-disclosure__body']}>{children}</div>
        </div>
      </div>
    </div>
  );
}
