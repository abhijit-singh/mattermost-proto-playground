import { useEffect, useRef } from 'react';
import AlertOutlineIcon from '@mattermost/compass-icons/components/alert-outline';
import CheckCircleIcon from '@mattermost/compass-icons/components/check-circle';
import ClockOutlineIcon from '@mattermost/compass-icons/components/clock-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Spinner } from '@mattermost/compass-ui/components/spinner';
import { copy, type DeviceWord } from '../../passkeyCopy';
import { USER } from '../../passkeyLoginData';
import SystemBrowserPage from './SystemBrowserPage';
import styles from './EnrollmentPage.module.scss';

/**
 * The setup page in ticket mode (SC-1): one step, opened by the desktop or
 * mobile app with a single-use ticket. Every result names what happened,
 * offers one next step, and keeps "Return to the app" visible.
 *
 * The result block (status icon, heading, text) stays local. Why no Compass:
 * `EmptyState` (alpha.32) was re-tested. Its `actionSlot` can hold Try again
 * plus Return to the app and its hints, so actions are not the blocker. It
 * still does not fit: its art slot takes an `Illustration`, not a toned
 * status icon (success, warning, danger); its title takes no ref or
 * tabIndex, so it can't take the focus the result needs when the ceremony
 * ends (WCAG 2.4.3); and it wraps itself in a scroll container meant for a
 * view with no content yet. `SectionNotice` is a notice inside a page, not
 * the page's own heading.
 */
export type EnrollmentState =
  | 'ready'
  | 'waiting'
  | 'success'
  | 'already'
  | 'not-added'
  | 'expired'
  | 'limit'
  | 'error';

export type EnrollmentClient = 'desktop' | 'ios' | 'android';

export interface EnrollmentPageProps {
  state: EnrollmentState;
  client: EnrollmentClient;
  device: DeviceWord;
  /**
   * The default name (browser + OS) the passkey gets. There is no name
   * field while adding; renaming lives in Profile → Security.
   */
  defaultName: string;
  onAdd: () => void;
  onTryAgain: () => void;
  onReturn: () => void;
  onCancel: () => void;
}

const RESULT_STATES: EnrollmentState[] = [
  'success',
  'already',
  'not-added',
  'expired',
  'limit',
  'error',
];

export default function EnrollmentPage({
  state,
  client,
  device,
  defaultName,
  onAdd,
  onTryAgain,
  onReturn,
  onCancel,
}: EnrollmentPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isResult = RESULT_STATES.includes(state);

  // WCAG 2.4.3 / 4.1.3: focus moves to the result heading when the ceremony ends.
  useEffect(() => {
    if (isResult) headingRef.current?.focus();
  }, [isResult, state]);

  const returnBlock = (primary: boolean) => (
    <div className={styles['enrollment-page__return']}>
      <Button
        emphasis={primary ? 'primary' : 'tertiary'}
        onClick={onReturn}
        className={styles['enrollment-page__wide']}
      >
        {copy.returnToApp}
      </Button>
      {client === 'desktop' ? (
        <p className={styles['enrollment-page__hint']}>{copy.desktopPrompt}</p>
      ) : null}
      <p className={styles['enrollment-page__hint']}>{copy.closeTab}</p>
    </div>
  );

  let body;
  if (!isResult) {
    body = (
      <>
        <div className={styles['enrollment-page__intro']}>
          <h1 className={styles['enrollment-page__heading']}>
            {copy.promptHeading(device)}
          </h1>
          <p className={styles['enrollment-page__text']}>{copy.purpose}</p>
        </div>
        <div
          className={styles['enrollment-page__actions']}
          data-wt-focus="enrollment-actions"
        >
          <Button
            emphasis="primary"
            onClick={onAdd}
            loading={state === 'waiting'}
            disabled={state === 'waiting'}
            className={styles['enrollment-page__wide']}
          >
            {copy.addPasskey}
          </Button>
          <Button
            emphasis="tertiary"
            onClick={onCancel}
            className={styles['enrollment-page__wide']}
          >
            {copy.cancelReturn}
          </Button>
        </div>
      </>
    );
  } else {
    const result = {
      success: {
        icon: <CheckCircleIcon />,
        tone: 'success',
        title: copy.addedTitle,
        text: copy.addedBody(defaultName),
      },
      already: {
        icon: <CheckCircleIcon />,
        tone: 'success',
        title: copy.alreadyTitle(device),
        text: copy.alreadyBody,
      },
      'not-added': {
        icon: <AlertOutlineIcon />,
        tone: 'warning',
        title: copy.notAddedTitle,
        text: copy.notAddedBody,
      },
      expired: {
        icon: <ClockOutlineIcon />,
        tone: 'warning',
        title: copy.expiredTitle,
        text: copy.expiredBody,
      },
      limit: {
        icon: <AlertOutlineIcon />,
        tone: 'warning',
        title: copy.limitTitle,
        text: `${copy.limit} ${copy.limitMobile}`,
      },
      error: {
        icon: <AlertOutlineIcon />,
        tone: 'danger',
        title: copy.errorTitle,
        text: copy.errorBody,
      },
    }[state as Exclude<EnrollmentState, 'ready' | 'waiting'>];
    // Expired restarts in one step (WCAG 2.2.1): Try again gets a new ticket
    // and starts the add again.
    const canRetry =
      state === 'not-added' || state === 'error' || state === 'expired';

    body = (
      <>
        <div className={styles['enrollment-page__intro']}>
          <Icon
            glyph={result.icon}
            size="32"
            className={[
              styles['enrollment-page__result-icon'],
              styles[`enrollment-page__result-icon--${result.tone}`],
            ].join(' ')}
          />
          <h1
            ref={headingRef}
            tabIndex={-1}
            className={styles['enrollment-page__heading']}
          >
            {result.title}
          </h1>
          <p className={styles['enrollment-page__text']}>{result.text}</p>
          {state === 'not-added' ? (
            <p className={styles['enrollment-page__text']}>
              {copy.notAddedPolicy}
            </p>
          ) : null}
        </div>
        {canRetry ? (
          <Button
            emphasis="primary"
            onClick={onTryAgain}
            className={styles['enrollment-page__wide']}
          >
            {copy.tryAgain}
          </Button>
        ) : null}
        {returnBlock(!canRetry)}
      </>
    );
  }

  return (
    <SystemBrowserPage account={copy.accountSlot(USER.displayName)}>
      {body}
      <div
        className={styles['enrollment-page__status']}
        aria-live="polite"
        role="status"
      >
        {state === 'waiting' ? (
          <>
            <Spinner size="16" aria-hidden="true" />
            {copy.waiting}
          </>
        ) : null}
      </div>
    </SystemBrowserPage>
  );
}
