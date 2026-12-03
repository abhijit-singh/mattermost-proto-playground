import type { ReactNode } from 'react';
import CheckboxBlankOutlineIcon from '@mattermost/compass-icons/components/checkbox-blank-outline';
import ChevronDownIcon from '@mattermost/compass-icons/components/chevron-down';
import CloseIcon from '@mattermost/compass-icons/components/close';
import MinusIcon from '@mattermost/compass-icons/components/minus';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { SITE } from '../../passkeyLoginData';
import styles from './DesktopAppWindow.module.scss';

/**
 * STAND-IN for the Mattermost desktop app window (Electron). The desktop app
 * repo was not searched (frame § Sources), so its title bar is approximated:
 * window controls, the server menu and the Messages tab. Inert.
 * Set B reuses it for the desktop sign-in hand-off.
 *
 * Window controls follow the OS, as `BrowserWindow` does (G5·B·2 polish 5):
 * macOS dots at the left (default, set A's macOS desktop story), Windows
 * minimize, maximize and close at the right (set B's login-desktop on
 * Windows).
 */
export interface DesktopAppWindowProps {
  children: ReactNode;
  className?: string;
  /** Window controls per OS. Default macOS (set A's desktop story). */
  platform?: 'windows' | 'macos';
}

export default function DesktopAppWindow({
  children,
  className,
  platform = 'macos',
}: DesktopAppWindowProps) {
  const mac = platform === 'macos';
  return (
    <section
      className={[styles['desktop-app-window'], className]
        .filter(Boolean)
        .join(' ')}
      aria-label="Mattermost desktop app"
    >
      <div
        className={styles['desktop-app-window__titlebar']}
        aria-hidden="true"
      >
        {mac ? (
          <span className={styles['desktop-app-window__dots']}>
            <span />
            <span />
            <span />
          </span>
        ) : null}
        <span className={styles['desktop-app-window__server']}>
          {SITE.name}
          <Icon glyph={<ChevronDownIcon />} size="12" />
        </span>
        <span className={styles['desktop-app-window__tab']}>Messages</span>
        {mac ? null : (
          <span className={styles['desktop-app-window__controls']}>
            <Icon glyph={<MinusIcon />} size="12" />
            <Icon glyph={<CheckboxBlankOutlineIcon />} size="12" />
            <Icon glyph={<CloseIcon />} size="12" />
          </span>
        )}
      </div>
      <div className={styles['desktop-app-window__viewport']}>{children}</div>
    </section>
  );
}
