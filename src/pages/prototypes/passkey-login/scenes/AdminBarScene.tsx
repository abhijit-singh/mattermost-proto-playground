import AdminPasskeyBar from '../components/AdminConsole/AdminPasskeyBar';
import ChannelsApp from '../components/ChannelsApp/ChannelsApp';
import { ADMIN } from '../passkeyLoginData.admin';
import { USER } from '../passkeyLoginData';
import type { SceneProps } from './types';
import sceneStyles from './Scene.module.scss';
import styles from './AdminBarScene.module.scss';

/**
 * HC3: the app as a system admin sees it while passkey login is on: the
 * admin-only bar sits above the app on every page, whoever or whatever
 * turned passkey login on (here a script, through a personal access token).
 * "Review setting" opens System Console → Passkeys. A regular user sees no
 * bar.
 * `admin-off` is the admin's own app with passkey login off (no bar): where
 * the console's "Back to {site}" lands while it is off (G5·C·1 item 8).
 */
export default function AdminBarScene({ stateId, goToScene }: SceneProps) {
  const admin = stateId !== 'regular-user';
  const barShown = stateId === 'admin';
  return (
    <div className={sceneStyles.scene}>
      <div className={sceneStyles['scene__app']}>
        <div className={styles['admin-bar']} data-wt-focus="admin-bar">
          {barShown ? (
            <AdminPasskeyBar
              onReview={() => goToScene('console-passkeys', 'on-by-token')}
            />
          ) : null}
          <div className={styles['admin-bar__app']}>
            <ChannelsApp
              user={
                admin
                  ? { displayName: ADMIN.displayName }
                  : { avatar: USER.avatar, displayName: USER.displayName }
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
