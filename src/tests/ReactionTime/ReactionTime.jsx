import { useEffect, useRef, useState } from "react";
import styles from "./ReactionTime.module.css";
import { getScores, submitScore } from "../../utils/scoreStorage";
import {
  getDailyChallenge,
  completeChallenge,
} from "../../utils/dailyChallenge";
import { addXP } from "../../utils/progressSystem";
import { useToast } from "../../components/Toast/useToast";
import { useSoundEffects } from "../../utils/soundEffects";
import GameHud from "../../components/GameHud/GameHud";
import GameResults from "../../components/GameResults/GameResults";

function ReactionTime() {
  const [phase, setPhase] = useState("idle"); // idle | waiting | ready | done | failed
  const [message, setMessage] = useState("Click Start to begin");
  const [result, setResult] = useState(null);
  const [isPersonalBest, setIsPersonalBest] = useState(false);
  const [best, setBest] = useState(() => getScores().reactionTime);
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
    setIsPersonalBest(false);

    const delay = Math.floor(Math.random() * 2500) + 1200;

    timeoutRef.current = setTimeout(() => {
      setPhase("ready");
      setMessage("CLICK!");
      soundEffects.timer.finalSecond();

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

    const submission = submitScore("reactionTime", reaction, "min");
    setIsPersonalBest(submission.isNewBest);
    if (submission.isNewBest) setBest(reaction);
    addXP(15);

    const challenge = getDailyChallenge();

    if (challenge.game === "reaction" && reaction <= challenge.target) {
      completeChallenge();
      if (!submission.isNewBest) soundEffects.achievement.dailyChallenge();
      showToast("Daily Challenge Complete! +XP Bonus");
    } else {
      if (!submission.isNewBest) soundEffects.game.complete();
      showToast("Score Saved!");
    }
  };

  const tooEarly = () => {
    cleanup();
    soundEffects.game.incorrect();
    setPhase("failed");
    setMessage("Too early! Click to retry");
    showToast("Too early!", "error");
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
      {phase === "done" ? (
        <GameResults
          gameKey="reactionTime"
          score={result}
          isPersonalBest={isPersonalBest}
          onRetry={startGame}
        />
      ) : (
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
          <GameHud
            metrics={[
              { label: "Best", value: best == null ? "--" : `${best} ms` },
              { label: "State", value: phase },
              { label: "Timer", value: phase === "ready" ? "LIVE" : "--" },
            ]}
          />
          <h1>{message}</h1>
          {phase === "idle" && <p>Tap anywhere to start</p>}
          {phase === "waiting" && <p>Wait for green signal...</p>}
          {phase === "ready" && <p>Tap NOW</p>}
          {phase === "failed" && <p>Too early. Tap anywhere to retry</p>}
        </div>
      )}
    </div>
  );
}

export default ReactionTime;