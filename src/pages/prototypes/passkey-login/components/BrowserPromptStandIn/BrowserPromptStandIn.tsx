import { useEffect, useRef } from 'react';
import styles from './BrowserPromptStandIn.module.scss';

/**
 * STAND-IN for the browser's own "Open Mattermost?" prompt that hands the
 * mattermost:// link to the desktop app. Browser-owned UI, drawn neutral
 * with a visible caption. Cancel leaves the page's "Return to the app".
 */
export interface BrowserPromptStandInProps {
  onOpen: () => void;
  onCancel: () => void;
}

export default function BrowserPromptStandIn({
  onOpen,
  onCancel,
}: BrowserPromptStandInProps) {
  const openRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    openRef.current?.focus();
  }, []);

  return (
    <div
      className={styles['browser-prompt']}
      role="dialog"
      aria-modal="false"
      data-wt-focus="browser-prompt"
      aria-label="Stand-in: browser prompt"
    >
      <p className={styles['browser-prompt__caption']}>
        Stand-in: browser prompt
      </p>
      <p className={styles['browser-prompt__title']}>Open Mattermost?</p>
      <p className={styles['browser-prompt__body']}>
        chat.example.com wants to open this application.
      </p>
      <div className={styles['browser-prompt__actions']}>
        <button
          type="button"
          className={styles['browser-prompt__button']}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          ref={openRef}
          type="button"
          className={[
            styles['browser-prompt__button'],
            styles['browser-prompt__button--default'],
          ].join(' ')}
          onClick={onOpen}
        >
          Open Mattermost
        </button>
      </div>
    </div>
  );
}
