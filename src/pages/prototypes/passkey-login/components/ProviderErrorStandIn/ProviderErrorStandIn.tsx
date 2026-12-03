import styles from './ProviderErrorStandIn.module.scss';

/**
 * STAND-IN for the identity provider's own error page while it is down
 * (Microsoft's page, out of Mattermost's reach). Never Mattermost UI: drawn
 * neutral with a visible caption, and the text is paraphrased, not copied.
 * The way back is the browser's Back button (B-2).
 */
export default function ProviderErrorStandIn() {
  return (
    <div className={styles['provider-error']}>
      <div
        className={styles['provider-error__panel']}
        data-wt-focus="provider-error-panel"
      >
        <p className={styles['provider-error__caption']}>
          Stand-in: Microsoft sign-in error page (not Mattermost)
        </p>
        <p className={styles['provider-error__brand']}>Microsoft</p>
        <p className={styles['provider-error__title']}>
          Sign-in isn’t available right now
        </p>
        <p className={styles['provider-error__body']}>
          The service couldn’t complete your request. Try again later.
        </p>
      </div>
    </div>
  );
}
