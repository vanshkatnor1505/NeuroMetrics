import { Component } from "react";
import { Link } from "react-router-dom";
import { WarningCircle } from "@phosphor-icons/react";
import styles from "./ErrorBoundary.module.css";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.page}>
          <div className={styles.card}>
            <WarningCircle
              className={styles.icon}
              weight="light"
              aria-hidden="true"
            />
            <h1>Something went wrong</h1>
            <p>
              BrainForge hit an unexpected error. Your saved scores are still
              safe in local storage.
            </p>
            {import.meta.env.DEV && this.state.error && (
              <pre className={styles.errorDetail}>
                {this.state.error.message}
              </pre>
            )}
            <div className={styles.actions}>
              <button type="button" onClick={this.handleRetry} className={styles.primary}>
                Try Again
              </button>
              <Link to="/" className={styles.secondary}>
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
