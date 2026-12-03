import { useEffect, useId, useRef, useState } from 'react';
import { AdminConsoleFooter } from '@mattermost/compass-ui/components/admin-console-footer';
import { Button } from '@mattermost/compass-ui/components/button';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import AdminConfirmModal from '../components/AdminConsole/AdminConfirmModal';
import ConsoleFrame from '../components/AdminConsole/ConsoleFrame';
import ConsoleSettingRow from '../components/AdminConsole/ConsoleSettingRow';
import { adminCopy } from '../passkeyCopy.admin';
import { COVERAGE, SITE_URLS } from '../passkeyLoginData.admin';
import type { SceneProps } from './types';
import styles from './SiteUrlScene.module.scss';

/**
 * S13 (SC-C3), built from shipped code (HC5; no screenshot exists):
 * Environment → Web Server as `admin_definition.tsx` draws it, with the
 * shipped restart banner, Site URL, Test Live URL and Listen Address. What
 * passkeys add: a warning under Site URL once its host name changes while
 * passkeys exist, and a confirm on Save in the guest-access grammar. Only
 * self-hosted admins see this page (`RestrictSystemAdmin` hides it).
 *
 * Round 2 (G5·C·1): Save applies a same-host change at once, as shipped
 * (item 8). With an http Site URL while passkey login is saved as on, a
 * hint under the field says it won't turn on by itself; after an HTTPS
 * save, a notice sends the admin to Passkeys to confirm (item 2).
 * G5·C·2 polish 4: that notice sits in an always-mounted status region, so
 * it is announced when it appears. `http-off` is the http Site URL with
 * passkey login off (no hint): where Passkeys' "Go to Web Server" lands once
 * the held turn-on was set back to off (polish 1).
 * Verify-1 item 1: Save is disabled after a save, so focus moves to the
 * result: the Site URL field after the host-change confirm (`saved`), the
 * confirm-on-Passkeys notice after an HTTPS save (`https-saved`).
 */
function hostOf(url: string): string | null {
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

/** The saved Site URL for a state. */
function savedFor(stateId: string): string {
  if (stateId === 'http-blocked' || stateId === 'http-off') {
    return SITE_URLS.http;
  }
  if (stateId === 'saved') return SITE_URLS.changed;
  return SITE_URLS.current;
}

/** What the field shows when the state opens. */
function draftFor(stateId: string): string {
  if (stateId === 'host-changed' || stateId === 'confirm') {
    return SITE_URLS.changed;
  }
  return savedFor(stateId);
}

export default function SiteUrlScene({
  stateId,
  onState,
  goToScene,
}: SceneProps) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [savedUrl, setSavedUrl] = useState<string>(() => savedFor(stateId));
  const [url, setUrl] = useState<string>(() => draftFor(stateId));
  const [confirmOpen, setConfirmOpen] = useState(stateId === 'confirm');
  const ids = {
    url: useId(),
    urlHelp: useId(),
    listen: useId(),
    listenHelp: useId(),
    urlInput: useId(),
  };
  const heldNoticeRef = useRef<HTMLDivElement>(null);
  // Verify-1 item 1: an HTTPS save lands without a confirm, so focus moves
  // to the notice once it renders.
  const focusNoticeOnLoad = useRef(false);
  // Passkey login is saved as on but blocked by the http Site URL (Q58).
  const loginHeld = stateId === 'http-blocked';

  useEffect(() => {
    setSavedUrl(savedFor(stateId));
    setUrl(draftFor(stateId));
    setConfirmOpen(stateId === 'confirm');
    if (focusNoticeOnLoad.current) {
      focusNoticeOnLoad.current = false;
      requestAnimationFrame(() => heldNoticeRef.current?.focus());
    }
  }, [stateId]);

  const hostChanged = hostOf(url) !== hostOf(savedUrl);
  const dirty = url !== savedUrl;

  const onSave = () => {
    if (hostChanged) {
      onState('confirm');
      return;
    }
    if (loginHeld && url.startsWith('https://')) {
      focusNoticeOnLoad.current = true;
      onState('https-saved');
      return;
    }
    // Same host: the shipped Save applies at once.
    setSavedUrl(url);
  };

  return (
    <div className={styles['site-url']}>
      <ConsoleFrame
        page="web-server"
        path="/admin_console/environment/web_server"
        title={adminCopy.webServerTitle}
        frameRef={setFrame}
        onBackToSite={() => goToScene('admin-bar', 'admin-off')}
        footer={
          <AdminConsoleFooter
            saveLabel={adminCopy.save}
            saveDisabled={!dirty}
            onSave={onSave}
            onCancel={() => setUrl(savedUrl)}
          />
        }
      >
        <SectionNotice type="info" title={adminCopy.restartNotice} />
        <div role="status" className={styles['site-url__status']}>
          {stateId === 'https-saved' ? (
            <div
              ref={heldNoticeRef}
              tabIndex={-1}
              data-wt-focus="site-url-held-notice"
            >
              <SectionNotice
                type="warning"
                title={adminCopy.heldTitle}
                description={adminCopy.heldBody}
                secondaryButtonLabel={adminCopy.goToPasskeys}
                onSecondaryAction={() =>
                  goToScene('console-passkeys', 'blocked-cleared')
                }
              />
            </div>
          ) : null}
        </div>
        <div
          className={styles['site-url__settings']}
          data-wt-focus="site-url-field"
        >
          <ConsoleSettingRow
            label={adminCopy.siteUrlLabel}
            labelId={ids.url}
            help={adminCopy.siteUrlHelp}
            helpId={ids.urlHelp}
            control={
              <div className={styles['site-url__field']}>
                <TextInput
                  id={ids.urlInput}
                  type="url"
                  value={url}
                  aria-labelledby={ids.url}
                  aria-describedby={ids.urlHelp}
                  onChange={(e) => setUrl(e.target.value)}
                  message={
                    hostChanged
                      ? adminCopy.hostWarning(COVERAGE.withPasskey)
                      : loginHeld
                        ? adminCopy.httpHeldHint
                        : undefined
                  }
                  messageTone={hostChanged ? 'warning' : 'info'}
                />
                <Button emphasis="tertiary" size="small">
                  {adminCopy.testLiveUrl}
                </Button>
              </div>
            }
          />
          <ConsoleSettingRow
            label={adminCopy.listenLabel}
            labelId={ids.listen}
            help={adminCopy.listenHelp}
            helpId={ids.listenHelp}
            control={
              <div className={styles['site-url__field']}>
                <TextInput
                  defaultValue=":8065"
                  aria-labelledby={ids.listen}
                  aria-describedby={ids.listenHelp}
                />
              </div>
            }
          />
        </div>
        <AdminConfirmModal
          open={confirmOpen}
          title={adminCopy.hostConfirmTitle}
          confirmLabel={adminCopy.hostConfirmAction}
          destructive
          container={frame}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => onState('saved')}
          onExited={() => {
            // Verify-1 item 1: after the host change, focus the field that
            // now holds the new Site URL (the trigger, Save, is disabled).
            if (stateId === 'saved') {
              requestAnimationFrame(() =>
                document.getElementById(ids.urlInput)?.focus(),
              );
            }
          }}
        >
          <p>
            {adminCopy.hostConfirmBody(
              hostOf(savedUrl) ?? '',
              hostOf(url) ?? url,
              COVERAGE.withPasskey,
            )}
          </p>
        </AdminConfirmModal>
      </ConsoleFrame>
    </div>
  );
}
