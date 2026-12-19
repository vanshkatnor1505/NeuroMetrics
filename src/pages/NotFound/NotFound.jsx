import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import styles from "./NotFound.module.css";

function NotFound() {
  return (
    <div className={styles.page}>
      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className={styles.code}>404</p>
        <h1>Neural Path Not Found</h1>
        <p>
          The benchmark route you requested doesn&apos;t exist in this dimension.
          Return to the training grid and pick a challenge.
        </p>
        <div className={styles.actions}>
          <Link to="/" className={styles.primary}>
            Back to Home
          </Link>
          <Link to="/tests" className={styles.secondary}>
            Browse Tests
          </Link>
        </div>
      </motion.div>

      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: 16 }).map((_, i) => (
          <span key={i} className={styles.cell} />
        ))}
      </div>
    </div>
  );
}

export default NotFound;
