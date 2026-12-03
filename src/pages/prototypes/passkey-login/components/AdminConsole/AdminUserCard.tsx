import { useId } from 'react';
import AtIcon from '@mattermost/compass-icons/components/at';
import CameraOutlineIcon from '@mattermost/compass-icons/components/camera-outline';
import EmailOutlineIcon from '@mattermost/compass-icons/components/email-outline';
import ShieldOutlineIcon from '@mattermost/compass-icons/components/shield-outline';
import { WithTooltip } from '@mattermost/compass-proto';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { IconButton } from '@mattermost/compass-ui/components/icon-button';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import { adminCopy } from '../../passkeyCopy.admin';
import { ADMIN_VIEW_USER } from '../../passkeyLoginData.admin';
import styles from './AdminUserCard.module.scss';

/**
 * STAND-IN for the shipped `AdminUserCard` on User Configuration (mock 04,
 * `system_user_detail.tsx`), unchanged by passkeys: avatar with the picture
 * button, name, user ID, the two-column fields and the footer buttons
 * (`emphasis` as shipped: secondary Reset, secondary destructive Deactivate,
 * tertiary Manage User Settings). Compass has no user-card export
 * (compass-design request: an admin user card for the
 * `layouts/admin-console` specimen); the fields and buttons inside are
 * Compass. Production keeps the webapp card.
 * The shipped reset button's label is kept as shipped (en.json).
 */
export default function AdminUserCard() {
  const u = ADMIN_VIEW_USER;
  const id = useId();
  const field = (name: string) => `${id}-${name}`;
  return (
    <section className={styles['admin-user-card']} aria-label={u.displayName}>
      <div className={styles['admin-user-card__head']}>
        <div className={styles['admin-user-card__avatar']}>
          <UserAvatar src={u.avatar} alt="" name={u.displayName} size="120" />
          <WithTooltip label={adminCopy.editPicture}>
            <IconButton
              icon={<Icon glyph={<CameraOutlineIcon />} />}
              size="x-small"
              rounded
              aria-label={adminCopy.editPicture}
              className={styles['admin-user-card__picture']}
            />
          </WithTooltip>
        </div>
        <div className={styles['admin-user-card__title']}>
          <h2 className={styles['admin-user-card__name']}>{u.displayName}</h2>
          <p className={styles['admin-user-card__id']}>
            {adminCopy.userId(u.userId)}
          </p>
        </div>
      </div>
      <div className={styles['admin-user-card__fields']}>
        <div className={styles['admin-user-card__field']}>
          <label htmlFor={field('username')}>{adminCopy.username}</label>
          <TextInput
            id={field('username')}
            defaultValue={u.username}
            leadingIcon={<Icon glyph={<AtIcon />} />}
          />
        </div>
        <div className={styles['admin-user-card__field']}>
          <label htmlFor={field('email')}>{adminCopy.email}</label>
          <TextInput
            id={field('email')}
            type="email"
            defaultValue={u.email}
            leadingIcon={<Icon glyph={<EmailOutlineIcon />} />}
          />
        </div>
        <div className={styles['admin-user-card__field']}>
          <label htmlFor={field('first')}>{adminCopy.firstName}</label>
          <TextInput id={field('first')} defaultValue={u.firstName} />
        </div>
        <div className={styles['admin-user-card__field']}>
          <label htmlFor={field('last')}>{adminCopy.lastName}</label>
          <TextInput id={field('last')} defaultValue={u.lastName} />
        </div>
        <div className={styles['admin-user-card__field']}>
          <span className={styles['admin-user-card__static-label']}>
            {adminCopy.authMethod}
          </span>
          <span className={styles['admin-user-card__static']}>
            <Icon glyph={<ShieldOutlineIcon />} size="16" />
            {u.authMethod}
          </span>
        </div>
        <div className={styles['admin-user-card__field']}>
          <label htmlFor={field('auth')}>{adminCopy.authData}</label>
          <TextInput
            id={field('auth')}
            defaultValue={u.authData}
            leadingIcon={<Icon glyph={<ShieldOutlineIcon />} />}
          />
        </div>
      </div>
      <div className={styles['admin-user-card__footer']}>
        <Button emphasis="secondary">{adminCopy.resetButton}</Button>
        <Button emphasis="secondary" destructive>
          {adminCopy.deactivate}
        </Button>
        <span className={styles['admin-user-card__spacer']} />
        <Button emphasis="tertiary">{adminCopy.manageSettings}</Button>
      </div>
    </section>
  );
}
