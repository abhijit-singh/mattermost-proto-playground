import { useState, type ReactNode } from 'react';
import LockOutlineIcon from '@mattermost/compass-icons/components/lock-outline';
import SettingsOutlineIcon from '@mattermost/compass-icons/components/settings-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { MenuItem } from '@mattermost/compass-ui/components/menu-item';
import { Modal, ModalOverlay } from '@mattermost/compass-ui/components/modal';
import { copy } from '../../passkeyCopy';
import { SITE, USER } from '../../passkeyLoginData';
import styles from './ProfileSecurityModal.module.scss';

/**
 * Profile modal (account menu → Profile) on Security, in the shipped layout:
 * a left nav (Profile Settings, Security) beside the section pane. The nav
 * mirrors the sibling video-calls `SettingsSidebar`: Compass `MenuItem` rows
 * with `active` and `aria-current`, used as they ship (no deep overrides).
 * That component is not imported because its tabs are the Settings modal's.
 *
 * Security follows the shipped `user_settings_security.tsx` render order:
 * MFA, OAuth 2.0 Applications, Personal Access Tokens, Sign-in Method, then
 * the new Passkeys row, then the two links. Shipped hides Sign-in Method when
 * the server doesn't allow switching (this SSO-only server), so the row
 * renders only when `showSignInMethod` is set. Only Passkeys and the
 * Sign-in Method row are live; the other rows' Edit buttons and the two
 * links are disabled buttons (never aria-hidden).
 */
export interface ProfileSecurityModalProps {
  open: boolean;
  onClose: () => void;
  container: HTMLElement | null;
  /** The Passkeys section (PasskeysSection). */
  passkeys: ReactNode;
  /** Render the Sign-in Method row (servers that allow switching only). */
  showSignInMethod?: boolean;
  /** The Sign-in Method row is expanded (shipped SettingItemMax). */
  signInExpanded?: boolean;
  onSignInEdit?: () => void;
  onSignInClose?: () => void;
}

type SectionKey = 'profile' | 'security';

const NAV: { key: SectionKey; label: string; glyph: React.ReactElement }[] = [
  {
    key: 'profile',
    label: copy.profileSettingsTab,
    glyph: <SettingsOutlineIcon />,
  },
  { key: 'security', label: copy.securityTab, glyph: <LockOutlineIcon /> },
];

/**
 * Inert collapsed row in the shipped `SettingItemMin` grammar. Why no
 * Compass: there is no settings-row export (`AdminPanel` is System Console
 * only), so the row stays local and shares its block with Passkeys.
 */
function StaticRow({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className={styles['profile-security__section']}>
      <div className={styles['profile-security__summary']}>
        <h4 className={styles['profile-security__section-title']}>{title}</h4>
        <p className={styles['profile-security__section-description']}>
          {description}
        </p>
        {/* Not in this prototype: visibly and programmatically disabled. */}
        <Button
          emphasis="link"
          size="small"
          className={styles['profile-security__edit']}
          aria-label={`${copy.edit} ${title}`}
          disabled
        >
          {copy.edit}
        </Button>
      </div>
    </section>
  );
}

/**
 * Shipped Sign-in Method row, drawn only for a server that allows switching.
 * Expanded, it shows the shipped "one sign-in method" line so the Passkeys
 * row below can be read against it. No switch option is drawn.
 */
function SignInMethodRow({
  expanded,
  onEdit,
  onClose,
}: {
  expanded: boolean;
  onEdit?: () => void;
  onClose?: () => void;
}) {
  const panelId = 'sign-in-method-panel';
  return (
    <section
      className={[
        styles['profile-security__section'],
        expanded && styles['profile-security__section--expanded'],
      ]
        .filter(Boolean)
        .join(' ')}
      aria-labelledby="sign-in-method-title"
    >
      <div className={styles['profile-security__summary']}>
        <h4
          id="sign-in-method-title"
          className={styles['profile-security__section-title']}
        >
          {copy.signInMethodTitle}
        </h4>
        {!expanded ? (
          <>
            <p className={styles['profile-security__section-description']}>
              {SITE.provider}
            </p>
            <Button
              emphasis="link"
              size="small"
              onClick={onEdit}
              aria-expanded={false}
              aria-controls={panelId}
              aria-label={`${copy.edit} ${copy.signInMethodTitle}`}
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
            <p className={styles['profile-security__help']}>{copy.oneSignIn}</p>
            <div className={styles['profile-security__panel-actions']}>
              <Button
                emphasis="tertiary"
                size="small"
                onClick={onClose}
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

export default function ProfileSecurityModal({
  open,
  onClose,
  container,
  passkeys,
  showSignInMethod = false,
  signInExpanded = false,
  onSignInEdit,
  onSignInClose,
}: ProfileSecurityModalProps) {
  const [section, setSection] = useState<SectionKey>('security');

  return (
    <ModalOverlay
      open={open}
      container={container}
      lockScroll={false}
      onClose={onClose}
      style={{ position: 'absolute' }}
    >
      <Modal
        open={open}
        title={copy.profileTitle}
        size="large"
        bodyPadding="none"
        className={styles['profile-security']}
        onClose={onClose}
      >
        <div className={styles['profile-security__frame']}>
          <div className={styles['profile-security__layout']}>
            <nav
              className={styles['profile-security__nav']}
              aria-label={copy.profileTitle}
            >
              <div className={styles['profile-security__nav-list']}>
                {NAV.map((item) => (
                  <MenuItem
                    key={item.key}
                    id={`profile-nav-${item.key}`}
                    label={item.label}
                    leadingVisual={<Icon glyph={item.glyph} />}
                    active={item.key === section}
                    aria-current={item.key === section ? 'page' : undefined}
                    onClick={() => setSection(item.key)}
                  />
                ))}
              </div>
            </nav>

            <section
              className={styles['profile-security__pane']}
              aria-labelledby={`profile-nav-${section}`}
            >
              {section === 'security' ? (
                <>
                  <div className={styles['profile-security__list-wrap']}>
                    <StaticRow
                      title="Multi-factor Authentication"
                      description="Inactive"
                    />
                    <StaticRow
                      title="OAuth 2.0 Applications"
                      description="Click 'Edit' to manage your OAuth 2.0 Applications"
                    />
                    <StaticRow
                      title="Personal Access Tokens"
                      description="Click 'Edit' to manage your personal access tokens"
                    />
                    {showSignInMethod ? (
                      <SignInMethodRow
                        expanded={signInExpanded}
                        onEdit={onSignInEdit}
                        onClose={onSignInClose}
                      />
                    ) : null}
                    {passkeys}
                  </div>
                  <div className={styles['profile-security__links']}>
                    {/* Not in this prototype: disabled, not hidden. */}
                    <Button emphasis="link" size="small" disabled>
                      View Access History
                    </Button>
                    <Button emphasis="link" size="small" disabled>
                      View and Log Out of Active Sessions
                    </Button>
                  </div>
                </>
              ) : (
                <div className={styles['profile-security__list-wrap']}>
                  <StaticRow title="Full Name" description={USER.displayName} />
                  <StaticRow title="Username" description={USER.username} />
                  <StaticRow title="Email" description={USER.email} />
                </div>
              )}
            </section>
          </div>
        </div>
      </Modal>
    </ModalOverlay>
  );
}
