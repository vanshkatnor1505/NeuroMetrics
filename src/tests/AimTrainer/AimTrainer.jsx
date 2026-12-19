import { useEffect, useRef, useState } from "react";
import styles from "./AimTrainer.module.css";
import { submitScore } from "../../utils/scoreStorage";
import {
  getDailyChallenge,
  completeChallenge,
} from "../../utils/dailyChallenge";
import { addXP } from "../../utils/progressSystem";
import { useToast } from "../../components/Toast/useToast";
import { useSoundEffects } from "../../utils/soundEffects";

function AimTrainer() {
  const timerRef = useRef(null);
  const arenaRef = useRef(null);
  const scoreRef = useRef(0);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const comboRef = useRef(0);
  const { showToast } = useToast();
  const soundEffects = useSoundEffects();

  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);

  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [combo, setCombo] = useState(0);

  const [target, setTarget] = useState({
    top: 35,
    left: 35,
    size: 70,
    id: 0,
  });

  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  const accuracy =
    hits + misses === 0
      ? 100
      : Math.round((hits / (hits + misses)) * 100);

  // dynamic difficulty scaling
  const getTargetSize = () => {
    if (score >= 50) return 40;
    if (score >= 35) return 48;
    if (score >= 20) return 56;
    if (score >= 10) return 64;
    return 72;
  };

  const spawnTarget = () => {
    const size = getTargetSize();

    const padding = 10;

    const top = Math.random() * (90 - padding) + padding;
    const left = Math.random() * (90 - padding) + padding;

    setTarget((prev) => ({
      top,
      left,
      size,
      id: prev.id + 1,
    }));
  };

  const finishGame = () => {
    clearInterval(timerRef.current);

    setStarted(false);
    setFinished(true);

    const finalAccuracy =
      hitsRef.current + missesRef.current === 0
        ? 100
        : Math.round((hitsRef.current / (hitsRef.current + missesRef.current)) * 100);

    submitScore("aimTrainer", scoreRef.current, { accuracy: finalAccuracy });

    addXP(18 + Math.floor(scoreRef.current / 5));

    const challenge = getDailyChallenge();

    if (challenge.game === "aim" && scoreRef.current >= challenge.target) {
      completeChallenge();
      showToast("Daily Challenge Complete! +XP Bonus");
    } else {
      showToast("Score Saved!");
    }
  };

  const startGame = () => {
    clearInterval(timerRef.current);
    soundEffects.game.start();

    setStarted(true);
    setFinished(false);

    setScore(0);
    setHits(0);
    setMisses(0);
    setCombo(0);
    setTimeLeft(30);

    scoreRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    comboRef.current = 0;

    spawnTarget();

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const hitTarget = (e) => {
    e.stopPropagation();

    if (!started || finished) return;

    soundEffects.game.correct();
    const newCombo = comboRef.current + 1;

    let gain = 1;
    if (newCombo >= 10) gain = 3;
    else if (newCombo >= 5) gain = 2;

    scoreRef.current = scoreRef.current + gain;
    hitsRef.current = hitsRef.current + 1;
    comboRef.current = newCombo;

    setScore((prev) => prev + gain);
    setHits((prev) => prev + 1);
    setCombo(newCombo);

    spawnTarget();
  };

  const missArena = () => {
    if (!started || finished) return;

    soundEffects.game.incorrect();
    missesRef.current = missesRef.current + 1;
    comboRef.current = 0;

    setMisses((prev) => prev + 1);
    setCombo(0);
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* TOP STATS */}
        <div className={styles.top}>
          <div>
            <span>Time</span>
            <h3>{timeLeft}s</h3>
          </div>

          <div>
            <span>Score</span>
            <h3>{score}</h3>
          </div>

          <div>
            <span>Accuracy</span>
            <h3>{accuracy}%</h3>
          </div>

          <div>
            <span>Combo</span>
            <h3>x{combo}</h3>
          </div>
        </div>

        {/* START SCREEN */}
        {!started && !finished && (
          <div className={styles.center}>
            <h1>Aim Trainer</h1>
            <p>Hit targets quickly. Missing resets combo streak.</p>

            <button className={styles.button} onClick={startGame}>
              Start Game
            </button>
          </div>
        )}

        {/* GAME OVER */}
        {finished && (
          <div className={styles.center}>
            <h1>Finished</h1>

            <p>Score: {score}</p>
            <p>Hits: {hits}</p>
            <p>Misses: {misses}</p>
            <p>Accuracy: {accuracy}%</p>

            <button className={styles.button} onClick={startGame}>
              Play Again
            </button>
          </div>
        )}

        {/* GAME ARENA */}
        {started && !finished && (
          <div
            ref={arenaRef}
            className={styles.arena}
            onPointerDown={missArena}
          >
            <button
              key={target.id}
              className={styles.target}
              onPointerDown={hitTarget}
              style={{
                top: `${target.top}%`,
                left: `${target.left}%`,
                width: `${target.size}px`,
                height: `${target.size}px`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default AimTrainer;