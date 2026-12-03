import { useEffect, useRef } from 'react';
import { Toast, type ToastType } from '@mattermost/compass-ui/components/toast';
import styles from './ToastHost.module.scss';

/**
 * Host for Compass Toast (visual chrome only): positions it at the bottom of
 * the nearest positioned frame and dismisses it after 5 s.
 *
 * Announcement (verify-2 leftover 2): a live region only announces text
 * inserted into it after it is in the DOM. Toast carries its own
 * `role="status"`, but it mounts together with its message, so screen
 * readers can miss it. The host therefore keeps one visually hidden status
 * region mounted for its whole life and puts the message text into it when a
 * toast shows. Toast still sets `role="status"` on itself (it can't be turned
 * off from outside); the host's region is the one that reliably announces.
 */
export interface ToastHostProps {
  message: string | null;
  type?: ToastType;
  onDismiss: () => void;
  /** Set B: one action on the toast (for example "Details"). */
  actionLabel?: string;
  onAction?: () => void;
  /**
   * Keep the toast until it is dismissed. A toast with an action stays, so
   * nobody loses the action to a timer (WCAG 2.2.1).
   */
  persist?: boolean;
  /** Guided-walkthrough anchor (`data-wt-focus`). No effect on the UI. */
  walkthroughFocus?: string;
}

export default function ToastHost({
  message,
  type = 'success',
  onDismiss,
  actionLabel,
  onAction,
  persist = false,
  walkthroughFocus,
}: ToastHostProps) {
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!message || persist) return;
    const t = window.setTimeout(() => dismissRef.current(), 5000);
    return () => window.clearTimeout(t);
  }, [message, persist]);

  return (
    <div className={styles['toast-host']} data-wt-focus={walkthroughFocus}>
      <p
        className={styles['toast-host__live']}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {message ?? ''}
      </p>
      {message ? (
        <Toast
          message={message}
          type={type}
          onDismiss={onDismiss}
          actionLabel={actionLabel}
          onAction={onAction}
        />
      ) : null}
    </div>
  );
}
