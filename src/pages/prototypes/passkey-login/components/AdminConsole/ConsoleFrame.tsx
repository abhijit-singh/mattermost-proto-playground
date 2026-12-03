import { useEffect, useRef, type ReactNode } from 'react';
import ChevronLeftIcon from '@mattermost/compass-icons/components/chevron-left';
import { AdminConsoleSidebar } from '@mattermost/compass-proto';
import { AdminConsoleHeader } from '@mattermost/compass-ui/components/admin-console-header';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Scrollbar } from '@mattermost/compass-ui/components/scrollbar';
import { adminCopy } from '../../passkeyCopy.admin';
import { SITE } from '../../passkeyLoginData';
import { ADMIN } from '../../passkeyLoginData.admin';
import BrowserWindow from '../BrowserWindow/BrowserWindow';
import { sidebarGroupsFor, type ConsolePage } from './consoleSidebarGroups';
import styles from './ConsoleFrame.module.scss';

/**
 * The System Console as on mock 02, in a browser window: the shipped
 * "Back to {siteName}" row, proto `AdminConsoleSidebar` (non-core,
 * compass-proto; product keeps the webapp's sidebar), Compass
 * `AdminConsoleHeader`, a scrolling body and an optional footer (Compass
 * `AdminConsoleFooter`, passed by the scene).
 *
 * Why not a Compass export: the console page shell exists only as the
 * compass-design `layouts/admin-console` specimen, which isn't importable,
 * so this composes the same parts. compass-design request: the
 * `layouts/admin-console` specimen as an importable shell (sidebar, header,
 * scrolling body, footer). Production keeps the webapp's `AdminConsole`.
 *
 * `banner` is the app-wide bar slot above everything (HC3): the shipped
 * `AnnouncementBarController` also renders in the System Console
 * (`admin_console.tsx`), so the admin-only bar shows here too.
 */
export interface ConsoleFrameProps {
  page: ConsolePage;
  /** Address bar path after the host, e.g. "/admin_console/…". */
  path: string;
  title: ReactNode;
  showBack?: boolean;
  onBack?: () => void;
  banner?: ReactNode;
  footer?: ReactNode;
  onBackToSite?: () => void;
  children: ReactNode;
  /** Frame-level layer (toasts): positioned over the whole console. */
  overlay?: ReactNode;
  /** Positioned layer for the scene's modals and toasts. */
  frameRef?: (el: HTMLDivElement | null) => void;
  /** Guided-walkthrough anchor (`data-wt-focus`). No effect on the UI. */
  walkthroughFocus?: string;
}

export default function ConsoleFrame({
  page,
  path,
  title,
  showBack = false,
  onBack,
  banner,
  footer,
  onBackToSite,
  children,
  overlay,
  frameRef,
  walkthroughFocus,
}: ConsoleFrameProps) {
  const sidebarRef = useRef<HTMLDivElement>(null);

  // The proto sidebar has no scroll-to-active; bring the active item into
  // view inside the sidebar's own scroller (never the page).
  useEffect(() => {
    const root = sidebarRef.current;
    const active = root?.querySelector<HTMLElement>('[aria-current]');
    const scroller = active?.closest<HTMLElement>('.simplebar-content-wrapper');
    if (!active || !scroller) return;
    const a = active.getBoundingClientRect();
    const s = scroller.getBoundingClientRect();
    scroller.scrollTop += a.top - s.top - s.height / 2;
  }, [page]);

  return (
    <BrowserWindow
      url={`${SITE.host}${path}`}
      tabTitle={`${adminCopy.consoleTitle} - ${SITE.name}`}
      className={styles['console-frame__window']}
      walkthroughFocus={walkthroughFocus}
    >
      <div className={styles['console-frame']} ref={frameRef}>
        {banner}
        <div className={styles['console-frame__backbar']}>
          <Button
            emphasis="link"
            size="small"
            leadingIcon={<Icon glyph={<ChevronLeftIcon />} />}
            onClick={onBackToSite}
          >
            {adminCopy.backToSite}
          </Button>
        </div>
        <div className={styles['console-frame__body']}>
          <div className={styles['console-frame__sidebar']} ref={sidebarRef}>
            <AdminConsoleSidebar
              consoleTitle={adminCopy.consoleTitle}
              userHandle={`@${ADMIN.username}`}
              userDisplayName={ADMIN.displayName}
              avatarAlt={ADMIN.displayName}
              groups={sidebarGroupsFor(page)}
            />
          </div>
          <main className={styles['console-frame__main']}>
            <AdminConsoleHeader
              title={title}
              showBack={showBack}
              onBackClick={onBack}
              ariaLabelBack={adminCopy.back}
            />
            <div className={styles['console-frame__scroll']}>
              <Scrollbar className={styles['console-frame__scrollbar']}>
                <div className={styles['console-frame__content']}>
                  {children}
                </div>
              </Scrollbar>
            </div>
            {footer}
          </main>
        </div>
        {overlay}
      </div>
    </BrowserWindow>
  );
}
