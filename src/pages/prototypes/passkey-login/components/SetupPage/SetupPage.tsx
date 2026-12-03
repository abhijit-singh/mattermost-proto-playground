import { useEffect, useRef, type ReactNode } from 'react';
import CellphoneIcon from '@mattermost/compass-icons/components/cellphone';
import LaptopIcon from '@mattermost/compass-icons/components/laptop';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { Spinner } from '@mattermost/compass-ui/components/spinner';
import { Tag } from '@mattermost/compass-ui/components/tag';
import { UserAvatar } from '@mattermost/compass-ui/components/user-avatar';
import { copy } from '../../passkeyCopy';
import { SETUP_URL, SITE, USER, type Passkey } from '../../passkeyLoginData';
import AppPathDisclosure from '../AppPathDisclosure/AppPathDisclosure';
import PasskeyList from '../PasskeyList/PasskeyList';
import QrCode from '../QrCode/QrCode';
import { SKIP_COST_ID, STEP1_DONE, setupFooter } from './setupFooter';
import styles from './SetupPage.module.scss';

/**
 * Option B's two steps, in two frames (hybrid, G7·A notes 2026-11-30):
 * - `variant="page"`: `{SiteURL}/passkeys/setup`, the page the phone (QR or
 *   short link), the admin notify email and Profile's "Set up another device"
 *   open. Site header, avatar and an h1.
 * - `variant="modal"`: the body of the post-log-in modal over the app on web
 *   and desktop (`components/SetupModal`). No header or h1: the Modal title
 *   names it, and the step headings step down to h3 under the Modal's h2.
 *   The exit ("Skip for now" with its cost line, or "Done") goes in the
 *   Modal's footer (`setupFooter`), so it stays in view while the body
 *   scrolls (G5·A·4 polish 1).
 * The step logic is shared; only the frame differs.
 *
 * Density (G5·A·4 polish 6): once step 2 is under way, step 1 compacts to its
 * one-line head (icon, title, Ready). In step 2 the waiting notice sits right
 * under the QR code, and the app path is behind a closed disclosure. In the
 * modal, "Your passkeys" shows only when both steps are Ready; on the page it
 * shows from step 1 Ready. The finished state says where passkeys live.
 *
 * Computer mode walks "This computer" then "Your phone"; phone mode (opened
 * by the QR code or link on a phone) has one step. Skippable, never the only
 * path (D4, G2 rule 1). Without `onSkip` (the page opened from a link, where
 * the person chose to come), there is no "Skip for now": the exit is "Go to
 * Mattermost" on the page and "Done" in the modal.
 *
 * Every message, status and action inside a step is a Compass export
 * (SectionNotice, Tag, Button, Spinner, Divider). Adding uses the default
 * name (browser + OS) with no name line; renaming lives in Profile → Security
 * (parent frame G2 rule 8, amended);
 * step 2's waiting line is an info `SectionNotice` with a `Spinner` as its
 * icon. "Your passkeys" is the shared PasskeyList. The app path disclosure is
 * `AppPathDisclosure` (no Compass collapsible). Kept custom, with why no
 * Compass:
 * - Page frame: Compass has no layout for a chrome-less page (the shipped
 *   MFA setup page is the precedent, and it is not a Compass layout).
 * - Step container: `card-button` and `tile-button` make the whole card one
 *   target, but a step holds its own buttons and a QR; `AdminPanel` is
 *   System Console only. A bordered-panel export is the compass-design ask.
 */
export type SetupState =
  | 'start'
  | 'waiting'
  | 'handoff'
  | 'computer-ready'
  | 'phone-code'
  | 'other-passkey'
  | 'phone-ready'
  | 'not-added'
  | 'skipped-device'
  | 'not-supported'
  | 'recent-sign-in'
  | 'recent-sign-in-inline'
  | 'limit'
  | 'already-registered'
  | 'restriction'
  | 'restriction-24h';

export interface SetupPageProps {
  state: SetupState;
  /** Page (links) or modal body (after log in). Default: page. */
  variant?: 'page' | 'modal';
  /** Computer: two steps. Phone: one step ("This phone"). */
  mode: 'computer' | 'phone';
  /** Desktop app hands step 1 off to the system browser. */
  client?: 'web' | 'desktop';
  /** Name of the passkey the phone added through the setup link. */
  phonePasskeyName?: string;
  /** Name of a passkey another device added while step 2 waited. */
  otherPasskeyName?: string;
  passkeys: Passkey[];
  onAdd: () => void;
  onTryAgain: () => void;
  onSkipDevice: () => void;
  /** "Skip for now". Omit when the person chose to come (setup-page scene). */
  onSkip?: () => void;
  onGoToApp: () => void;
  onLogOut: () => void;
  onReauthInline: () => void;
  onManage: () => void;
  /**
   * Opens Profile → Security from the other-passkey notice ("Didn't add
   * it?"), so the person can delete a passkey they don't know.
   */
  onOpenProfile?: () => void;
  /** Step 2's own action: shows the code and link for the phone. */
  onSetUpPhone?: () => void;
  onOpenBrowserAgain?: () => void;
  onCopyLink: () => void;
}

// Focus targets step 1's body for these, so its new content is read out.
// 'handoff' replaces the focused Add button with "Finish in your browser".
const STEP1_RESULT: SetupState[] = [
  'handoff',
  'computer-ready',
  'not-added',
  'skipped-device',
  'already-registered',
  'recent-sign-in',
  'recent-sign-in-inline',
];

/** Step 2 shows the code and link while it waits for the phone. */
const CODE_SHOWN: SetupState[] = ['phone-code', 'other-passkey'];

/** Step 2 is under way: step 1 compacts to its one-line Ready head. */
const STEP1_COMPACT: SetupState[] = [
  'phone-code',
  'other-passkey',
  'phone-ready',
];

export default function SetupPage({
  state,
  variant = 'page',
  mode,
  phonePasskeyName = 'Safari on iPhone',
  otherPasskeyName = 'Firefox on Windows',
  passkeys,
  onAdd,
  onTryAgain,
  onSkipDevice,
  onSkip,
  onGoToApp,
  onLogOut,
  onReauthInline,
  onManage,
  onOpenProfile,
  onSetUpPhone,
  onOpenBrowserAgain,
  onCopyLink,
}: SetupPageProps) {
  const step1BodyRef = useRef<HTMLDivElement>(null);
  const step2BodyRef = useRef<HTMLDivElement>(null);
  const device = mode === 'phone' ? 'phone' : 'computer';
  const isModal = variant === 'modal';
  // The Modal title is an h2, so its sections step down one level.
  const SectionHeading = isModal ? 'h3' : 'h2';

  // Focus moves to the step's result when the ceremony ends, and to step 2
  // when its button is replaced by the code (WCAG 2.4.3).
  useEffect(() => {
    if (STEP1_RESULT.includes(state)) step1BodyRef.current?.focus();
    if (state === 'phone-code') step2BodyRef.current?.focus();
  }, [state]);

  const restricted = state === 'restriction' || state === 'restriction-24h';
  const limited = state === 'limit';
  const step1Done = STEP1_DONE.includes(state);
  const step1Compact = mode === 'computer' && STEP1_COMPACT.includes(state);
  const step2Ready = mode === 'computer' && state === 'phone-ready';
  const step2Open =
    mode === 'computer' &&
    !restricted &&
    !limited &&
    !['start', 'waiting', 'handoff'].includes(state);
  const codeShown = CODE_SHOWN.includes(state);
  const finished = step1Done && (mode === 'phone' || step2Ready);
  // In the modal the list waits for both steps; the step tags say the rest.
  const showList = step1Done && passkeys.length > 0 && (!isModal || finished);
  // A notice in step 1 already carries an action; step 2's button steps down.
  const step1HasAction = [
    'not-added',
    'recent-sign-in',
    'recent-sign-in-inline',
  ].includes(state);

  const text = (t: ReactNode) => (
    <p className={styles['setup-page__text']}>{t}</p>
  );

  const step1Tag = step1Done ? (
    <Tag type="success" size="small" label={copy.ready} />
  ) : state === 'skipped-device' ? (
    <Tag size="small" label={copy.skippedTag} />
  ) : state === 'not-supported' ? (
    <Tag size="small" label={copy.notSupportedTag} />
  ) : (
    <Tag size="small" label={copy.notYet} />
  );

  let step1Body: ReactNode;
  switch (state) {
    case 'start':
    case 'waiting':
      step1Body = (
        <>
          <div className={styles['setup-page__step-actions']}>
            <Button
              emphasis="primary"
              onClick={onAdd}
              loading={state === 'waiting'}
              disabled={state === 'waiting'}
            >
              {copy.addPasskey}
            </Button>
            {/* Before a first attempt only: after a failed add, step 2 is
                already open, so the notice offers just Try again. */}
            {mode === 'computer' && state === 'start' ? (
              <Button emphasis="tertiary" onClick={onSkipDevice}>
                {copy.skipThisDevice}
              </Button>
            ) : null}
          </div>
        </>
      );
      break;
    case 'handoff':
      step1Body = (
        <>
          <p className={styles['setup-page__subhead']}>
            {copy.finishInBrowser}
          </p>
          {text(copy.finishInBrowserBody)}
          <Button emphasis="tertiary" size="small" onClick={onOpenBrowserAgain}>
            {copy.openBrowserAgain}
          </Button>
        </>
      );
      break;
    case 'computer-ready':
    case 'phone-code':
    case 'other-passkey':
    case 'phone-ready':
      step1Body =
        mode === 'phone' ? (
          <>
            {text(copy.phoneReadyHere)}
            {text(copy.appNextLogin)}
          </>
        ) : (
          text(copy.computerReady)
        );
      break;
    case 'already-registered':
      step1Body = (
        <>
          <p className={styles['setup-page__subhead']}>
            {copy.alreadyTitle(device)}
          </p>
          {text(copy.alreadyBody)}
        </>
      );
      break;
    case 'not-added':
      step1Body = (
        <>
          <SectionNotice
            type="warning"
            title={copy.notAddedTitle}
            description={copy.notAddedBody}
            primaryButtonLabel={copy.tryAgain}
            onPrimaryAction={onTryAgain}
          />
          <p className={styles['setup-page__help']}>{copy.notAddedPolicy}</p>
        </>
      );
      break;
    case 'skipped-device':
      step1Body = text(copy.skippedThisDevice);
      break;
    case 'not-supported':
      step1Body = text(copy.notSupported);
      break;
    case 'recent-sign-in':
    case 'recent-sign-in-inline':
      step1Body = (
        <SectionNotice
          type="warning"
          title={copy.recentTitle}
          description={
            state === 'recent-sign-in' ? copy.recentBody : copy.recentInlineBody
          }
          primaryButtonLabel={
            state === 'recent-sign-in'
              ? copy.recentAction
              : copy.recentInlineAction
          }
          onPrimaryAction={
            state === 'recent-sign-in' ? onLogOut : onReauthInline
          }
        />
      );
      break;
    default:
      step1Body = null;
  }

  // Step 2 renders as lead, then its live region, then trail, so the live
  // region keeps one place in the tree across states (announcements) while
  // the waiting notice still sits right under the QR code.
  let step2Lead: ReactNode = text(copy.step2Later);
  let step2Trail: ReactNode = null;
  if (step2Open && step2Ready) {
    step2Lead = null;
  } else if (step2Open && codeShown) {
    step2Lead = (
      <div
        className={styles['setup-page__qr-row']}
        data-wt-focus="setup-phone-code"
      >
        <QrCode alt={copy.qrAlt} />
        <div className={styles['setup-page__qr-text']}>
          <p className={styles['setup-page__subhead']}>{copy.scanTitle}</p>
          {text(copy.orGoTo(SETUP_URL))}
          <Button emphasis="link" size="small" onClick={onCopyLink}>
            {copy.copyLink}
          </Button>
          <p className={styles['setup-page__help']}>{copy.scanHelp}</p>
        </div>
      </div>
    );
    step2Trail = (
      <>
        {state === 'other-passkey' ? (
          // "Didn't add it?" is answered by an action that opens Profile →
          // Security (verify-2 leftover 3); the text-only line is stashed
          // (stash/OtherPasskeyTextNotice).
          <SectionNotice
            type="info"
            title={copy.otherPasskeyTitle}
            description={
              onOpenProfile
                ? `${copy.otherPasskeyBody(otherPasskeyName)} ${copy.otherPasskeyNotYou}`
                : copy.otherPasskeyBody(otherPasskeyName)
            }
            secondaryButtonLabel={
              onOpenProfile ? copy.deleteInProfile : undefined
            }
            onSecondaryAction={onOpenProfile}
          />
        ) : null}
        <AppPathDisclosure title={copy.appPathTitle}>
          {text(`${copy.appPathBody} ${copy.appNextLogin}`)}
        </AppPathDisclosure>
      </>
    );
  } else if (step2Open) {
    step2Lead = (
      <>
        {text(copy.step2NotYet)}
        <Button
          emphasis={step1HasAction ? 'tertiary' : 'primary'}
          onClick={onSetUpPhone}
        >
          {copy.setUpPhone}
        </Button>
      </>
    );
  }

  // Step 2 status, inside step 2's own live region (one source, fix 4).
  const step2Status = step2Ready ? (
    <SectionNotice
      type="success"
      title={copy.phonePasskeyAdded(phonePasskeyName)}
      description={copy.appNextLogin}
    />
  ) : codeShown ? (
    // The Spinner is decorative: step 2's live region already announces the
    // notice title, so its own status role stays out of the a11y tree.
    <SectionNotice
      type="info"
      icon={<Spinner size="20" aria-hidden="true" />}
      title={copy.waitingForPhone}
    />
  ) : null;

  // The page renders its own exit; the modal's goes in the Modal footer.
  const footer = isModal
    ? null
    : setupFooter({ state, variant, mode, onSkip, onGoToApp });

  return (
    <div
      className={[styles['setup-page'], isModal && styles['setup-page--modal']]
        .filter(Boolean)
        .join(' ')}
    >
      {isModal ? null : (
        <header className={styles['setup-page__header']}>
          <div className={styles['setup-page__identity']}>
            <span className={styles['setup-page__site']}>{SITE.name}</span>
            <span aria-hidden="true">·</span>
            <span>{SITE.host}</span>
          </div>
          <UserAvatar src={USER.avatar} alt={USER.displayName} size="24" />
        </header>
      )}

      <div className={styles['setup-page__main']}>
        <div className={styles['setup-page__intro']}>
          {isModal ? null : (
            <h1 className={styles['setup-page__title']}>{copy.setupTitle}</h1>
          )}
          {text(copy.setupPurpose)}
        </div>

        {restricted ? (
          <SectionNotice
            type="info"
            title={copy.restrictionTitle}
            description={
              state === 'restriction-24h'
                ? `${copy.restrictionBody} ${copy.restriction24h}`
                : copy.restrictionBody
            }
            primaryButtonLabel={copy.logOut}
            onPrimaryAction={onLogOut}
          />
        ) : null}

        {limited ? (
          <SectionNotice
            type="warning"
            title={copy.limitTitle}
            description={copy.limit}
            primaryButtonLabel={copy.managePasskeys}
            onPrimaryAction={onManage}
          />
        ) : null}

        {!restricted ? (
          <ol className={styles['setup-page__steps']}>
            <li
              className={[
                styles['setup-page__step'],
                step1Compact && styles['setup-page__step--compact'],
              ]
                .filter(Boolean)
                .join(' ')}
              data-wt-focus="setup-step-1"
            >
              <div className={styles['setup-page__step-head']}>
                <Icon
                  glyph={mode === 'phone' ? <CellphoneIcon /> : <LaptopIcon />}
                  size="20"
                  className={styles['setup-page__step-icon']}
                />
                <SectionHeading className={styles['setup-page__step-title']}>
                  {mode === 'phone' ? copy.step1PhoneTitle : copy.step1Title}
                </SectionHeading>
                {step1Tag}
              </div>
              {!limited && !step1Compact ? (
                <div
                  ref={step1BodyRef}
                  tabIndex={-1}
                  className={styles['setup-page__step-body']}
                >
                  {step1Body}
                </div>
              ) : null}
            </li>

            {mode === 'computer' ? (
              <li
                className={styles['setup-page__step']}
                data-wt-focus="setup-step-2"
              >
                <div className={styles['setup-page__step-head']}>
                  <Icon
                    glyph={<CellphoneIcon />}
                    size="20"
                    className={styles['setup-page__step-icon']}
                  />
                  <SectionHeading className={styles['setup-page__step-title']}>
                    {copy.step2Title}
                  </SectionHeading>
                  {step2Ready ? (
                    <Tag type="success" size="small" label={copy.ready} />
                  ) : (
                    <Tag size="small" label={copy.notYet} />
                  )}
                </div>
                {limited ? null : (
                  <div
                    ref={step2BodyRef}
                    tabIndex={-1}
                    className={styles['setup-page__step-body']}
                  >
                    {step2Lead}
                    {step2Open ? (
                      <div
                        role="status"
                        aria-live="polite"
                        className={styles['setup-page__live']}
                      >
                        {step2Status}
                      </div>
                    ) : null}
                    {step2Trail}
                  </div>
                )}
              </li>
            ) : null}
          </ol>
        ) : null}

        {showList ? (
          <section
            className={styles['setup-page__list']}
            aria-labelledby="setup-page-your-passkeys"
            data-wt-focus="setup-passkeys"
          >
            <SectionHeading
              id="setup-page-your-passkeys"
              className={styles['setup-page__list-title']}
            >
              {copy.yourPasskeys}
            </SectionHeading>
            <PasskeyList
              passkeys={passkeys}
              aria-labelledby="setup-page-your-passkeys"
            />
            {finished ? (
              <p className={styles['setup-page__help']}>{copy.finishedWhere}</p>
            ) : null}
          </section>
        ) : null}

        {footer ? (
          <div className={styles['setup-page__footer']}>
            {footer.leading ? (
              <p id={SKIP_COST_ID} className={styles['setup-page__help']}>
                {footer.leading}
              </p>
            ) : null}
            {footer.actions}
          </div>
        ) : null}
        <p
          className={styles['setup-page__status-region']}
          role="status"
          aria-live="polite"
        >
          {state === 'waiting'
            ? copy.waiting
            : state === 'not-added'
              ? copy.notAddedTitle
              : ''}
        </p>
      </div>
    </div>
  );
}
