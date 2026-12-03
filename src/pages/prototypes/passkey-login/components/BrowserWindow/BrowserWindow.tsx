import type { ReactNode } from 'react';
import ArrowLeftIcon from '@mattermost/compass-icons/components/arrow-left';
import ArrowRightIcon from '@mattermost/compass-icons/components/arrow-right';
import CheckboxBlankOutlineIcon from '@mattermost/compass-icons/components/checkbox-blank-outline';
import CloseIcon from '@mattermost/compass-icons/components/close';
import LockOutlineIcon from '@mattermost/compass-icons/components/lock-outline';
import MinusIcon from '@mattermost/compass-icons/components/minus';
import RefreshIcon from '@mattermost/compass-icons/components/refresh';
import { Icon } from '@mattermost/compass-ui/components/icon';
import styles from './BrowserWindow.module.scss';

/**
 * STAND-IN for a desktop web browser window (Edge, Chrome). Browser chrome is
 * not Mattermost UI; it is drawn flat and neutral, with an inert address bar,
 * only so reviewers can see which surface the page is in.
 *
 * G5·B·2 polish 5: the frame follows the computer's OS. Windows (the
 * default, set A's Edge-on-Windows story) puts minimize, maximize and close
 * at the right of the tab strip; macOS puts the three window dots at the
 * left. Scenes pass the review bar's platform; set A passes its own story
 * (web setup and the setup page: Windows; the desktop app: macOS).
 */
export type BrowserPlatform = 'windows' | 'macos';

export interface BrowserWindowProps {
  /** Address bar text, e.g. "chat.example.com/passkeys/setup". */
  url: string;
  tabTitle: string;
  children: ReactNode;
  className?: string;
  /** Region label for screen readers. */
  label?: string;
  /** Guided-walkthrough anchor (`data-wt-focus`). No effect on the UI. */
  walkthroughFocus?: string;
  /**
   * Makes the Back arrow a working control (set B round 2, item 6: Back
   * from the identity provider's error page). Without it the chrome is inert.
   */
  onBack?: () => void;
  /** Window chrome per OS. Default Windows. */
  platform?: BrowserPlatform;
  /** A click or focus inside the window (the scene raises it). */
  onRaise?: () => void;
}

export default function BrowserWindow({
  url,
  tabTitle,
  children,
  className,
  label = 'Web browser',
  walkthroughFocus,
  onBack,
  platform = 'windows',
  onRaise,
}: BrowserWindowProps) {
  const mac = platform === 'macos';
  return (
    <section
      className={[styles['browser-window'], className]
        .filter(Boolean)
        .join(' ')}
      aria-label={label}
      data-wt-focus={walkthroughFocus}
      onPointerDown={onRaise}
      onFocus={onRaise}
    >
      <div className={styles['browser-window__chrome']}>
        <div
          className={[
            styles['browser-window__tabs'],
            styles[`browser-window__tabs--${platform}`],
          ].join(' ')}
          aria-hidden="true"
        >
          {mac ? (
            <span className={styles['browser-window__dots']}>
              <span />
              <span />
              <span />
            </span>
          ) : null}
          <span className={styles['browser-window__tab']}>{tabTitle}</span>
          {mac ? null : (
            <span className={styles['browser-window__controls']}>
              <Icon glyph={<MinusIcon />} size="12" />
              <Icon glyph={<CheckboxBlankOutlineIcon />} size="12" />
              <Icon glyph={<CloseIcon />} size="12" />
            </span>
          )}
        </div>
        <div className={styles['browser-window__bar']}>
          {onBack ? (
            // Browser-owned control (stand-in), so not Compass chrome.
            <button
              type="button"
              className={styles['browser-window__back']}
              aria-label="Back"
              onClick={onBack}
            >
              <Icon glyph={<ArrowLeftIcon />} size="16" />
            </button>
          ) : null}
          <span className={styles['browser-window__inert']} aria-hidden="true">
            {onBack ? null : <Icon glyph={<ArrowLeftIcon />} size="16" />}
            <Icon glyph={<ArrowRightIcon />} size="16" />
            <Icon glyph={<RefreshIcon />} size="16" />
            <span className={styles['browser-window__address']}>
              <Icon glyph={<LockOutlineIcon />} size="12" />
              {url}
            </span>
          </span>
        </div>
      </div>
      <div className={styles['browser-window__viewport']}>{children}</div>
    </section>
  );
}
