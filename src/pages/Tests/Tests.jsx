import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getScores } from "../../utils/scoreStorage";
import { TESTS_LIST, formatBestScore } from "../../utils/gameConfig";
import styles from "./Tests.module.css";

function Tests() {
  const [scores, setScores] = useState(() => getScores());

  useEffect(() => {
    const refresh = () => setScores(getScores());
    window.addEventListener("brainforge:score", refresh);
    window.addEventListener("brainforge:cleared", refresh);
    return () => {
      window.removeEventListener("brainforge:score", refresh);
      window.removeEventListener("brainforge:cleared", refresh);
    };
  }, []);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.badge}>All Performance Tests</p>
        <h1>Choose Your Challenge</h1>
        <p>
          Train speed, precision, memory and focus with benchmark-grade games.
        </p>
      </section>

      <section className={styles.grid}>
        {TESTS_LIST.map((item) => {
          const best = scores[item.key];
          const hasBest = best != null;

          return (
            <Link key={item.key} to={item.path} className={styles.card}>
              <span className={styles.icon}>{item.icon}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <div className={`${styles.best} ${hasBest ? styles.hasBest : ""}`}>
                {hasBest ? (
                  <>
                    <span className={styles.bestLabel}>Personal Best</span>
                    <strong>{formatBestScore(item.key, best)}</strong>
                  </>
                ) : (
                  <span className={styles.noBest}>No record yet — play now</span>
                )}
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}

export default Tests;
