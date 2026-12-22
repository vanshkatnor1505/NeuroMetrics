import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import {
  getDailyChallenge,
  isChallengeDone,
} from "../../utils/dailyChallenge";

import styles from "./DailyChallenge.module.css";

const challengePaths = {
  reaction: "/tests/reaction-time",
  typing: "/tests/typing-test",
  aim: "/tests/aim-trainer",
};

function DailyChallenge({ className = "" }) {
  const [challenge] = useState(() => getDailyChallenge());
  const [done, setDone] = useState(() => isChallengeDone());
  const ChallengeIcon = challenge.icon;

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
    <div className={`${styles.card} ${className}`}>
      <p className={styles.label}>Daily Challenge</p>

      <h3 className={styles.title}>
        <ChallengeIcon weight="light" aria-hidden="true" />
        {challenge.title}
      </h3>

      <span>{challenge.description}</span>

      {done ? (
        <div className={styles.done}>
          <CheckCircle weight="light" aria-hidden="true" />
          Completed Today
        </div>
      ) : (
        <div className={styles.pending}>Not Completed</div>
      )}

      {!done && (
        <Link to={challengePaths[challenge.game]} className={styles.startLink}>
          Start challenge <ArrowRight weight="light" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default DailyChallenge;