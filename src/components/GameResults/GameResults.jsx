import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy } from "@phosphor-icons/react";
import { GAMES, TESTS_LIST } from "../../utils/gameConfig";
import { getScorePercentileEstimate } from "../../utils/cognitiveProfile";
import styles from "./GameResults.module.css";

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  delay: `${(index % 8) * 0.13}s`,
  duration: `${1.6 + (index % 5) * 0.2}s`,
  rotation: `${(index * 31) % 180}deg`,
}));

const ordinal = (value) => {
  const remainder = value % 100;
  if (remainder >= 11 && remainder <= 13) return `${value}th`;

  switch (value % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
};

function GameResults({
  gameKey,
  score,
  unit = GAMES[gameKey].unit,
  isPersonalBest,
  onRetry,
}) {
  const [countedScore, setCountedScore] = useState(0);
  const game = GAMES[gameKey];
  const gameIndex = TESTS_LIST.findIndex((test) => test.key === gameKey);
  const nextGame = TESTS_LIST[(gameIndex + 1) % TESTS_LIST.length];
  const percentile = getScorePercentileEstimate(gameKey, score);

  useEffect(() => {
    let frameId;
    const startTime = performance.now();
    const duration = 1100;

    const updateScore = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setCountedScore(Math.round(score * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(updateScore);
      }
    };

    frameId = requestAnimationFrame(updateScore);
    return () => cancelAnimationFrame(frameId);
  }, [score]);

  return (
    <section className={styles.results} aria-labelledby="results-title">
      {isPersonalBest && (
        <div className={styles.confetti} aria-hidden="true">
          {CONFETTI_PIECES.map((piece, index) => (
            <span
              className={styles.confettiPiece}
              key={index}
              style={{
                left: piece.left,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
                rotate: piece.rotation,
              }}
            />
          ))}
        </div>
      )}

      <p className={styles.eyebrow}>{game.title} / RESULTS</p>
      <h1 className={styles.title} id="results-title">
        {isPersonalBest ? "Personal best." : "Session complete."}
      </h1>

      <p className={styles.scoreLabel}>FINAL SCORE</p>
      <div
        className={styles.score}
        aria-label={`Final score: ${score} ${unit}`}
      >
        {countedScore}
        <span>{unit}</span>
      </div>

      <p className={styles.percentile}>
        Estimated at the <strong>{ordinal(percentile)} percentile</strong>
        <span>Score-band estimate</span>
      </p>

      {isPersonalBest && (
        <p className={styles.personalBest}>
          <Trophy weight="light" aria-hidden="true" />
          New personal best
        </p>
      )}

      <div className={styles.actions}>
        <button className={styles.retry} onClick={onRetry} type="button">
          Retry
        </button>
        <Link className={styles.next} to={nextGame.path}>
          Next test
        </Link>
      </div>
    </section>
  );
}

export default GameResults;
