import styles from './AutofillStandIn.module.scss';

/**
 * STAND-IN for the browser's autofill list (Q45, WebAuthn conditional
 * mediation). The browser owns this list, not Mattermost; it is drawn
 * neutral with a visible "Stand-in" caption. Choosing the saved passkey
 * runs the ceremony with no button press.
 */
export interface AutofillStandInProps {
  account: string;
  site: string;
  onPick: () => void;
}

export default function AutofillStandIn({
  account,
  site,
  onPick,
}: AutofillStandInProps) {
  return (
    <div className={styles['autofill']}>
      <p className={styles['autofill__caption']}>
        Stand-in: browser autofill (Edge)
      </p>
      <button
        type="button"
        className={styles['autofill__item']}
        onClick={onPick}
      >
        <span className={styles['autofill__account']}>{account}</span>
        <span className={styles['autofill__meta']}>Passkey · {site}</span>
      </button>
    </div>
  );
}
