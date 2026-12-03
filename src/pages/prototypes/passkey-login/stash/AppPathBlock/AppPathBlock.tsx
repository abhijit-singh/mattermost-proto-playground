import { Divider } from '@mattermost/compass-ui/components/divider';
import { copy } from '../../passkeyCopy';
import styles from './AppPathBlock.module.scss';

/**
 * STASHED 2026-12-01. Not imported anywhere. See `../README.md`.
 *
 * Step 2's app path as build rounds 2 to 4 showed it in every phone-code
 * state: a `Divider` under the QR row, then "Already logged in to the
 * Mattermost app?" as a subhead and "Scan the code anyway." joined with the
 * app line (`appNextLogin`). The waiting notice came after it.
 *
 * Retired by G5·A·4 polish 6 (QR step density): the same text now sits in a
 * closed disclosure (`components/AppPathDisclosure`) after the waiting
 * notice, which moved directly under the QR code. Kept as it rendered.
 */
export default function AppPathBlock() {
  return (
    <>
      <Divider />
      <div className={styles['app-path-block']}>
        <p className={styles['app-path-block__subhead']}>{copy.appPathTitle}</p>
        <p className={styles['app-path-block__text']}>
          {`${copy.appPathBody} ${copy.appNextLogin}`}
        </p>
      </div>
    </>
  );
}
