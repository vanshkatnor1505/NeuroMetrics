import { useEffect, useRef, useState } from "react";
import styles from "./ReactionTime.module.css";
import { submitScore } from "../../utils/scoreStorage";
import {
  getDailyChallenge,
  completeChallenge,
} from "../../utils/dailyChallenge";
import { addXP } from "../../utils/progressSystem";
import { useToast } from "../../components/Toast/useToast";
import { useSoundEffects } from "../../utils/soundEffects";

function ReactionTime() {
  const [phase, setPhase] = useState("idle"); // idle | waiting | ready | done | failed
  const [message, setMessage] = useState("Click Start to begin");
  const [result, setResult] = useState(null);
  const { showToast } = useToast();
  const soundEffects = useSoundEffects();

  const timeoutRef = useRef(null);
  const startTimeRef = useRef(0);
  const readyRef = useRef(false);

  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
    };
  }, []);

  const cleanup = () => {
    clearTimeout(timeoutRef.current);
    readyRef.current = false;
    startTimeRef.current = 0;
  };

  const startGame = () => {
    cleanup();
    
    soundEffects.game.start();

    setPhase("waiting");
    setMessage("Wait for green...");
    setResult(null);

    const delay = Math.floor(Math.random() * 2500) + 1200;

    timeoutRef.current = setTimeout(() => {
      setPhase("ready");
      setMessage("CLICK!");
      soundEffects.game.correct();

      // high-precision timestamp start (no RAF needed)
      startTimeRef.current = performance.now();
      readyRef.current = true;
    }, delay);
  };

  const completeRun = (reaction) => {
    readyRef.current = false;
    setResult(reaction);
    setPhase("done");
    setMessage("Your Reaction Time");

    submitScore("reactionTime", reaction, "min");
    addXP(15);

    const challenge = getDailyChallenge();

    if (challenge.game === "reaction" && reaction <= challenge.target) {
      completeChallenge();
      soundEffects.achievement.dailyChallenge();
      showToast("Daily Challenge Complete! +XP Bonus");
    } else {
      soundEffects.game.complete();
      showToast("Score Saved!");
    }
  };

  const tooEarly = () => {
    cleanup();
    soundEffects.game.incorrect();
    setPhase("failed");
    setMessage("Too early! Click to retry");
    showToast("Too early!");
  };

  const handlePress = (e) => {
    e.preventDefault();

    if (phase === "idle") {
      startGame();
      return;
    }

    if (phase === "waiting") {
      tooEarly();
      return;
    }

    if (phase === "ready") {
      if (!readyRef.current) {
        startGame();
        return;
      }

      const reaction = Math.max(
        1,
        Math.round(performance.now() - startTimeRef.current)
      );

      completeRun(reaction);
      return;
    }

    if (phase === "done" || phase === "failed") {
      startGame();
    }
  };

  return (
    <div className={styles.page}>
      <div
        className={`${styles.card} ${styles[phase]}`}
        onPointerDown={handlePress}
        role="button"
        tabIndex={0}
        style={{
          userSelect: "none",
          touchAction: "manipulation",
          WebkitTapHighlightColor: "transparent",
          cursor: "pointer",
        }}
      >
        <h1>{message}</h1>

        {result !== null && <h2>{result} ms</h2>}

        {phase === "idle" && <p>Tap anywhere to start</p>}
        {phase === "waiting" && <p>Wait for green signal...</p>}
        {phase === "ready" && <p>Tap NOW</p>}
        {phase === "done" && <p>Tap anywhere to retry</p>}
        {phase === "failed" && <p>Tap anywhere to retry</p>}
      </div>
    </div>
  );
}

export default ReactionTime;