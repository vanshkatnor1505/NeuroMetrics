import { useEffect, useState } from "react";
import {
  getDailyChallenge,
  isChallengeDone,
} from "../../utils/dailyChallenge";

import styles from "./DailyChallenge.module.css";

function DailyChallenge() {
  const [challenge] = useState(() => getDailyChallenge());
  const [done, setDone] = useState(() => isChallengeDone());

  useEffect(() => {
    const syncDone = () => setDone(isChallengeDone());
    window.addEventListener("brainforge:challenge", syncDone);
    window.addEventListener("brainforge:score", syncDone);
    return () => {
      window.removeEventListener("brainforge:challenge", syncDone);
      window.removeEventListener("brainforge:score", syncDone);
    };
  }, []);

  return (
    <div className={styles.card}>
      <p className={styles.label}>Daily Challenge</p>

      <h3>{challenge.title}</h3>

      <span>{challenge.description}</span>

      {done ? (
        <div className={styles.done}>Completed Today ✓</div>
      ) : (
        <div className={styles.pending}>Not Completed</div>
      )}
    </div>
  );
}

export default DailyChallenge;