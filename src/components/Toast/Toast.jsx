import styles from "./Toast.module.css";

function Toast({ text }) {
  if (!text) return null;

  return <div className={styles.toast}>{text}</div>;
}

export default Toast;