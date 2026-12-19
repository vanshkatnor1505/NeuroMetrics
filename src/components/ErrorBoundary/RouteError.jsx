import { useRouteError, Link } from "react-router-dom";
import styles from "../ErrorBoundary/ErrorBoundary.module.css";

function RouteError() {
  const error = useRouteError();
  const message = error?.statusText || error?.message || "Unknown error";

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <span className={styles.icon}>⚠</span>
        <h1>Route Error</h1>
        <p>Something went wrong loading this page.</p>
        {import.meta.env.DEV && (
          <pre className={styles.errorDetail}>{message}</pre>
        )}
        <div className={styles.actions}>
          <Link to="/" className={styles.primary}>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default RouteError;
