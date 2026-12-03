import SetupPage, {
  type SetupPageProps,
} from '../../components/SetupPage/SetupPage';

/**
 * STASHED (verify-2 leftover 1, 2026-12-01). The phone page (`phone-browser`
 * scene, `/passkeys/setup` opened from the QR code or short link) with
 * "Skip for now" and the skip-cost line in its footer. Live, the phone page
 * gets no `onSkip`, like `setup-page`: the person chose to open it, so the
 * exit is "Go to Team Chat" (option B, "Opened from a link").
 *
 * Not imported by live code. Pass `onSkip` to bring the phone's Skip back.
 */
export type PhoneModeSkipProps = Omit<SetupPageProps, 'mode' | 'variant'> & {
  onSkip: () => void;
};

export default function PhoneModeSkip(props: PhoneModeSkipProps) {
  return <SetupPage {...props} variant="page" mode="phone" />;
}
