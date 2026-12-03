import { useEffect, useRef } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { FieldMessage } from '@mattermost/compass-ui/components/field-message';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { copy } from '../../passkeyCopy';
import type { Passkey } from '../../passkeyLoginData';
import PasskeyList from '../PasskeyList/PasskeyList';
import styles from './ProfileSecurityModal.module.scss';

export type PasskeysVariant =
  | 'normal'
  | 'adding'
  | 'limit'
  | 'recent-sign-in'
  | 'restriction'
  | 'restriction-24h'
  | 'not-supported'
  /** The OS sheet closed without a passkey (SC-5 in Profile). */
  | 'not-added'
  /** The device reported that policy blocks passkeys. */
  | 'blocked';

export interface PasskeysSectionProps {
  expanded: boolean;
  passkeys: Passkey[];
  variant: PasskeysVariant;
  /** Show AAGUID provider names instead of browser + OS (Q16 option). */
  aaguidNames?: boolean;
  /** The row in inline rename, if any (one at a time). */
  editingId: string | null;
  onEditingChange: (id: string | null) => void;
  onRename: (passkey: Passkey, name: string) => void;
  onEdit: () => void;
  onCollapse: () => void;
  /** Adds with the default name (browser + OS); rename comes after. */
  onAdd: () => void;
  onDelete: (passkey: Passkey) => void;
  onSetUpAnother: () => void;
  onLogOut: () => void;
}

/**
 * Profile → Security → Passkeys, in the shipped collapsed-row grammar
 * (`SettingItemMin` / `SettingItemMax`): a summary row with Edit that expands
 * in place. Precedent: Personal Access Tokens (`user_access_token_section`).
 *
 * Why no Compass for the row frame: there is no settings-row export (the
 * shipped `SettingItemMin` / `Max` are webapp components, `AdminPanel` is
 * System Console only). Everything inside it is Compass or PasskeyList.
 */
export default function PasskeysSection({
  expanded,
  passkeys,
  variant,
  aaguidNames = false,
  editingId,
  onEditingChange,
  onRename,
  onEdit,
  onCollapse,
  onAdd,
  onDelete,
  onSetUpAnother,
  onLogOut,
}: PasskeysSectionProps) {
  const restricted = variant === 'restriction' || variant === 'restriction-24h';
  const panelId = 'passkeys-section-panel';
  const failed = variant === 'not-added' || variant === 'blocked';
  // A row tagged "This device" means this device already has a passkey, so
  // Add steps down to tertiary and says so (verify-2 leftover 3).
  const hasThisDevice = passkeys.some((p) => p.thisDevice);
  const addEmphasis = hasThisDevice
    ? 'tertiary'
    : editingId
      ? 'secondary'
      : 'primary';

  // Focus returns to the Add button when the OS sheet closes (WCAG 2.4.3).
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const prevVariant = useRef(variant);
  useEffect(() => {
    if (prevVariant.current === 'adding' && variant !== 'adding') {
      addButtonRef.current?.focus();
    }
    prevVariant.current = variant;
  }, [variant]);

  return (
    <section
      className={[
        styles['profile-security__section'],
        expanded && styles['profile-security__section--expanded'],
      ]
        .filter(Boolean)
        .join(' ')}
      aria-labelledby="passkeys-section-title"
    >
      <div className={styles['profile-security__summary']}>
        {/* tabIndex -1: focus lands here after the last row is deleted. */}
        <h4
          id="passkeys-section-title"
          tabIndex={-1}
          className={styles['profile-security__section-title']}
        >
          {copy.passkeysTitle}
        </h4>
        {!expanded ? (
          <>
            <p className={styles['profile-security__section-description']}>
              {copy.passkeysSummary(passkeys.length)}
            </p>
            <Button
              emphasis="link"
              size="small"
              onClick={onEdit}
              aria-expanded={false}
              aria-controls={panelId}
              aria-label={copy.editPasskeysLabel}
              className={styles['profile-security__edit']}
            >
              {copy.edit}
            </Button>
          </>
        ) : null}
      </div>

      <div className={styles['profile-security__collapse']}>
        <div
          id={panelId}
          className={styles['profile-security__collapse-inner']}
          aria-hidden={!expanded}
          inert={!expanded}
        >
          <div className={styles['profile-security__panel']}>
            <p className={styles['profile-security__help']}>
              {copy.passkeysDescription}
            </p>

            {restricted ? (
              <SectionNotice
                type="info"
                title={copy.restrictionTitle}
                description={
                  variant === 'restriction-24h'
                    ? `${copy.restrictionBody} ${copy.restriction24h}`
                    : copy.restrictionBody
                }
                primaryButtonLabel={copy.logOut}
                onPrimaryAction={onLogOut}
              />
            ) : null}

            {passkeys.length === 0 ? (
              <p className={styles['profile-security__help']}>
                {copy.emptyList}
              </p>
            ) : (
              <PasskeyList
                passkeys={passkeys}
                aaguidNames={aaguidNames}
                showUsage
                onDelete={onDelete}
                onRename={onRename}
                editingId={editingId}
                onEditingChange={onEditingChange}
                aria-labelledby="passkeys-section-title"
                walkthroughFocus="profile-passkey-list"
              />
            )}

            {!restricted ? (
              <div
                className={styles['profile-security__add']}
                data-wt-focus="profile-passkeys-add"
              >
                <h5 className={styles['profile-security__add-title']}>
                  {copy.addOnThisDevice}
                </h5>
                {variant === 'not-supported' ? (
                  <p className={styles['profile-security__help']}>
                    {copy.notSupported}
                  </p>
                ) : variant === 'recent-sign-in' ? (
                  <SectionNotice
                    type="warning"
                    title={copy.recentTitle}
                    description={copy.recentBody}
                    primaryButtonLabel={copy.recentAction}
                    onPrimaryAction={onLogOut}
                  />
                ) : (
                  <>
                    {/* Persistent live region: the failure is announced when
                        it appears, while focus returns to Try again (fix 4). */}
                    <div
                      role="alert"
                      className={styles['profile-security__alert']}
                    >
                      {failed ? (
                        <SectionNotice
                          type="warning"
                          title={
                            variant === 'blocked'
                              ? copy.blockedTitle
                              : copy.notAddedTitle
                          }
                          description={
                            variant === 'blocked'
                              ? copy.blockedBody
                              : copy.notAddedBody
                          }
                        />
                      ) : null}
                      {variant === 'not-added' ? (
                        <p className={styles['profile-security__help']}>
                          {copy.notAddedPolicy}
                        </p>
                      ) : null}
                    </div>
                    {hasThisDevice && variant !== 'limit' ? (
                      <p className={styles['profile-security__help']}>
                        {copy.thisDeviceHasOne}
                      </p>
                    ) : null}
                    {/* Tertiary when this device already has a passkey;
                        secondary while a row is being renamed, so the row's
                        Save stays the one primary in view. */}
                    <Button
                      ref={addButtonRef}
                      emphasis={addEmphasis}
                      size="small"
                      onClick={onAdd}
                      loading={variant === 'adding'}
                      disabled={variant === 'adding' || variant === 'limit'}
                    >
                      {failed ? copy.tryAgain : copy.addPasskey}
                    </Button>
                    {variant === 'limit' ? (
                      <FieldMessage tone="info" message={copy.limit} />
                    ) : null}
                  </>
                )}
                <p
                  className={styles['profile-security__status']}
                  role="status"
                  aria-live="polite"
                >
                  {variant === 'adding' ? copy.waiting : ''}
                </p>
              </div>
            ) : null}

            {/* Hidden in a passkey session: setup would only refuse, and the
                notice above already says why (verify-2 leftover 3). */}
            {!restricted ? (
              <div className={styles['profile-security__another']}>
                <Button emphasis="link" size="small" onClick={onSetUpAnother}>
                  {copy.setUpAnother}
                </Button>
              </div>
            ) : null}

            <div className={styles['profile-security__panel-actions']}>
              <Button
                emphasis="tertiary"
                size="small"
                onClick={onCollapse}
                aria-expanded={true}
                aria-controls={panelId}
              >
                {copy.close}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
