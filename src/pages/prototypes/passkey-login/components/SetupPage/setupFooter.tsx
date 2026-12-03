import type { ReactNode } from 'react';
import { Button } from '@mattermost/compass-ui/components/button';
import { copy } from '../../passkeyCopy';
import type { SetupState } from './SetupPage';

/** Step 1 has a passkey on this device (or one already existed). */
export const STEP1_DONE: SetupState[] = [
  'computer-ready',
  'phone-code',
  'other-passkey',
  'phone-ready',
  'already-registered',
];

/** The skip-cost line's id, so "Skip for now" can point to it. */
export const SKIP_COST_ID = 'setup-skip-cost';

export interface SetupFooterInput {
  state: SetupState;
  variant: 'page' | 'modal';
  mode: 'computer' | 'phone';
  onSkip?: () => void;
  onGoToApp: () => void;
}

export interface SetupFooterParts {
  /** The skip-cost line, shown beside "Skip for now" only. */
  leading: ReactNode;
  /** The exit: "Skip for now", or the finish action. */
  actions: ReactNode;
}

/**
 * The setup's exit, shared by both frames (polish 1 and 5, G5·A·4):
 * - modal: rendered in the Compass `Modal` footer, so it stays in view while
 *   the body scrolls. The finish action is "Done": the modal already sits
 *   over the app, so it closes rather than navigates.
 * - page: rendered at the end of the page. The finish action is "Go to
 *   {site}", because the page has to take the person to the app.
 * "Skip for now" always has the skip-cost line beside it (fix 6), and is
 * described by it.
 */
export function setupFooter({
  state,
  variant,
  mode,
  onSkip,
  onGoToApp,
}: SetupFooterInput): SetupFooterParts {
  const exitLabel = variant === 'modal' ? copy.done : copy.goToApp;
  const step1Done = STEP1_DONE.includes(state);
  const finished = step1Done && (mode === 'phone' || state === 'phone-ready');
  const restricted = state === 'restriction' || state === 'restriction-24h';
  const limited = state === 'limit';

  if (finished) {
    return {
      leading: null,
      actions: (
        <Button emphasis="primary" onClick={onGoToApp}>
          {exitLabel}
        </Button>
      ),
    };
  }
  // Step 2 owns the primary until the phone is Ready. With no skip from a
  // link the person chose to open, the exit is just the way out.
  if (step1Done || restricted || limited || !onSkip) {
    return {
      leading: null,
      actions: (
        <Button emphasis="tertiary" onClick={onGoToApp}>
          {exitLabel}
        </Button>
      ),
    };
  }
  return {
    leading: copy.skipCost,
    actions: (
      <Button
        emphasis="tertiary"
        onClick={onSkip}
        aria-describedby={SKIP_COST_ID}
      >
        {copy.skipForNow}
      </Button>
    ),
  };
}
