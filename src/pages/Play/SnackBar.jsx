import styles from './Snackbar.module.css';

export default function SnackBar({ show, text, success }) {
  return (
    <div
      className={`${styles.container} ${show ? styles.enter : styles.leave} ${
        success ? styles.success : styles.error
      }`}
      role="status"
      aria-live="polite"
    >
      <span className={styles.diamond} aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
