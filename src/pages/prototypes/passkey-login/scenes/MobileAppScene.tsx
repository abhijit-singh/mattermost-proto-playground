import { useEffect, useState } from 'react';
import CheckCircleIcon from '@mattermost/compass-icons/components/check-circle';
import KeyVariantIcon from '@mattermost/compass-icons/components/key-variant';
import LaptopIcon from '@mattermost/compass-icons/components/laptop';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import {
  MobileChannelsSidebar,
  MobileHome,
  MobileModal,
  MobileTabBar,
  MobileTeamSidebar,
} from '@mattermost/compass-proto';
import DeviceFrame from '@/components/layout/DeviceFrame';
import MobileModalStage from '@/components/layout/MobileModalStage';
import MobileBrowser from '../components/MobileBrowser/MobileBrowser';
import OsPasskeySheet from '../components/OsPasskeySheet/OsPasskeySheet';
import PasskeyList from '../components/PasskeyList/PasskeyList';
import EnrollmentPage, {
  type EnrollmentState,
} from '../components/SystemBrowserPage/EnrollmentPage';
import ToastHost from '../components/ToastHost/ToastHost';
import { copy } from '../passkeyCopy';
import { PHONE_NAME, PHONE_PASSKEY, SITE, USER } from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';
import mobileStyles from './MobileAppScene.module.scss';

const BROWSER_STATE: Partial<Record<string, EnrollmentState>> = {
  'ticket-page': 'ready',
  waiting: 'waiting',
  result: 'success',
  'ticket-expired': 'expired',
  'not-added': 'not-added',
  'already-registered': 'already',
};

/**
 * Mobile app: native full-screen prompt (tech spec §3.2) → system sign-in
 * browser in ticket mode (iOS ASWebAuthenticationSession, Android Custom Tab)
 * → "Return to the app" → in-app success with "Next: your computer".
 *
 * The sheet body (hero icon, heading, text, stacked actions) stays local.
 * Why no Compass: `MobileModal` is the sheet and owns the title. `EmptyState`
 * (alpha.32) can hold the three actions through `actionSlot`, but it is for
 * a view with no content yet, it wraps itself in a scroll container inside
 * the sheet's own, its art slot takes an `Illustration` rather than a toned
 * status icon, and its title can't take the focus the success heading needs
 * when the app comes back (WCAG 2.4.3).
 */
export default function MobileAppScene({
  stateId,
  onState,
  platform,
}: SceneProps) {
  const [toast, setToast] = useState<string | null>(null);
  const name = PHONE_NAME[platform];
  const browserState = BROWSER_STATE[stateId];
  // "Skip for now", "Done" and the close button dismiss the app's sheet.
  const [closed, setClosed] = useState(false);
  useEffect(() => setClosed(false), [stateId]);
  const close = () => setClosed(true);
  const promptOpen = !closed && (stateId === 'prompt' || stateId === 'limit');
  const successOpen = !closed && stateId === 'in-app-success';

  // Focus moves to the success heading when the app comes back (WCAG 2.4.3).
  useEffect(() => {
    if (!successOpen) return;
    const t = window.setTimeout(
      () => document.getElementById('mobile-success-heading')?.focus(),
      350,
    );
    return () => window.clearTimeout(t);
  }, [successOpen]);

  const home = (
    <MobileHome
      teamSidebar={
        <MobileTeamSidebar
          activeTeamId="operations"
          teams={[{ id: 'operations', name: 'Operations', initials: 'Op' }]}
        />
      }
      channelsSidebar={
        <MobileChannelsSidebar teamName="Operations" subtitle={SITE.name} />
      }
      tabBar={
        <MobileTabBar
          activeTab="home"
          profileSrc={USER.avatar}
          profileAlt={USER.displayName}
        />
      }
    />
  );

  const prompt = (
    <MobileModal title={copy.passkeysTitle} onCloseClick={close}>
      <div className={mobileStyles['mobile-passkey']}>
        <Icon
          glyph={<KeyVariantIcon />}
          size="40"
          className={mobileStyles['mobile-passkey__hero']}
        />
        {stateId === 'limit' ? (
          <>
            <h2 className={mobileStyles['mobile-passkey__title']}>
              {copy.limitTitle}
            </h2>
            <p className={mobileStyles['mobile-passkey__text']}>{copy.limit}</p>
            <p className={mobileStyles['mobile-passkey__text']}>
              {copy.limitMobile}
            </p>
            <div className={mobileStyles['mobile-passkey__actions']}>
              <Button emphasis="primary" size="large" onClick={close}>
                {copy.done}
              </Button>
            </div>
          </>
        ) : (
          <>
            <h2 className={mobileStyles['mobile-passkey__title']}>
              {copy.promptHeading('phone')}
            </h2>
            <p className={mobileStyles['mobile-passkey__text']}>
              {copy.promptBody('phone')}
            </p>
            <div
              className={mobileStyles['mobile-passkey__actions']}
              data-wt-focus="mobile-prompt-actions"
            >
              <Button
                emphasis="primary"
                size="large"
                onClick={() => onState('ticket-page')}
              >
                {copy.addPasskey}
              </Button>
              <Button emphasis="tertiary" size="large" onClick={close}>
                {copy.skipForNow}
              </Button>
              {/* The app checks for the passkey itself (Q2) and closes the
                  prompt; it never opens the system browser for this. */}
              <Button emphasis="link" onClick={close}>
                {copy.alreadyHave}
              </Button>
            </div>
          </>
        )}
      </div>
    </MobileModal>
  );

  const success = (
    <MobileModal title={copy.passkeysTitle} onCloseClick={close}>
      <div className={mobileStyles['mobile-passkey']}>
        <Icon
          glyph={<CheckCircleIcon />}
          size="40"
          className={mobileStyles['mobile-passkey__hero--success']}
        />
        <h2
          id="mobile-success-heading"
          className={mobileStyles['mobile-passkey__title']}
          tabIndex={-1}
        >
          {copy.phoneNowReady}
        </h2>
        <PasskeyList
          size="mobile"
          passkeys={[{ ...PHONE_PASSKEY, id: 'pk-this-phone', name }]}
        />
        <SectionNotice
          type="info"
          icon={<Icon glyph={<LaptopIcon />} />}
          title={copy.nextComputer}
          description={copy.nextComputerBody}
          secondaryButtonLabel={copy.copyLink}
          onSecondaryAction={() => setToast(copy.linkCopied)}
        />
        <div className={mobileStyles['mobile-passkey__actions']}>
          <Button emphasis="primary" size="large" onClick={close}>
            {copy.done}
          </Button>
        </div>
      </div>
    </MobileModal>
  );

  return (
    <div className={[styles.scene, styles['scene--center']].join(' ')}>
      <div className={styles['scene__device']}>
        <DeviceFrame insetContent={false}>
          <div className={styles['scene__phone-screen']}>
            <MobileModalStage
              open={promptOpen || successOpen || Boolean(browserState)}
              modal={successOpen ? success : prompt}
            >
              {home}
            </MobileModalStage>
            {browserState ? (
              <div className={styles['scene__sheet-layer']}>
                <MobileBrowser
                  kind={platform === 'ios' ? 'auth-session' : 'custom-tab'}
                  onClose={() => onState('prompt')}
                >
                  <EnrollmentPage
                    state={browserState}
                    client={platform}
                    device="phone"
                    defaultName={name}
                    onAdd={() => onState('waiting')}
                    // Expired too: the app gets a new ticket and the add
                    // starts again in one step (2.2.1).
                    onTryAgain={() => onState('waiting')}
                    onReturn={() =>
                      onState(
                        browserState === 'success' || browserState === 'already'
                          ? 'in-app-success'
                          : 'prompt',
                      )
                    }
                    onCancel={() => onState('prompt')}
                  />
                </MobileBrowser>
                {browserState === 'waiting' ? (
                  <OsPasskeySheet
                    variant={platform === 'ios' ? 'ios-face-id' : 'android'}
                    onConfirm={() => onState('result')}
                    onCancel={() => onState('not-added')}
                  />
                ) : null}
              </div>
            ) : null}
            <ToastHost message={toast} onDismiss={() => setToast(null)} />
          </div>
        </DeviceFrame>
      </div>
    </div>
  );
}
