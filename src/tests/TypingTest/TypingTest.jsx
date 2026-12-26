import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./TypingTest.module.css";
import { submitScore } from "../../utils/scoreStorage";
import {
  getDailyChallenge,
  completeChallenge,
} from "../../utils/dailyChallenge";
import { addXP } from "../../utils/progressSystem";
import { useToast } from "../../components/Toast/useToast";
import { useSoundEffects } from "../../utils/soundEffects";
import GameHud from "../../components/GameHud/GameHud";
import GameResults from "../../components/GameResults/GameResults";

const paragraphs = {
  easy: [
    "Success comes from consistent effort every day and small habits repeated over time.",
    "Focus on progress each morning and keep moving forward no matter how slow it feels.",
    "Confidence grows when you finish the tasks you promised yourself you would complete."
  ],
  medium: [
    "Discipline is the bridge between goals and achievement, especially when motivation fades and routine must take control of your actions.",
    "Most people overestimate what they can do in a day, yet underestimate what focused consistency can produce in a year.",
    "Learning becomes powerful when curiosity meets repetition, reflection, and the courage to improve weak areas."
  ],
  hard: [
    "Mastery rarely arrives through sudden inspiration; it is constructed through repetition, strategic correction, emotional control, and the willingness to remain uncomfortable longer than most people tolerate.",
    "High performers understand that momentum is fragile, which is why they protect routines, reduce distractions, and repeatedly execute fundamentals under pressure.",
    "Growth demands patience because meaningful progress often hides beneath ordinary days filled with effort, uncertainty, and delayed rewards."
  ]
};

const xpMap = {
  easy: 15,
  medium: 25,
  hard: 40
};

function TypingTest() {
  const inputRef = useRef(null);
  const rafRef = useRef(null);
  const startTimeRef = useRef(0);
  const submittedRef = useRef(false);

  const [difficulty, setDifficulty] = useState("easy");
  const [seed, setSeed] = useState(0);

  const [input, setInput] = useState("");
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isPersonalBest, setIsPersonalBest] = useState(false);
  const { showToast } = useToast();
  const soundEffects = useSoundEffects();

  const text = useMemo(() => {
    const pool = paragraphs[difficulty];
    return pool[seed % pool.length];
  }, [difficulty, seed]);

  const resetGame = () => {
    cancelAnimationFrame(rafRef.current);

    startTimeRef.current = 0;
    submittedRef.current = false;

    setInput("");
    setStarted(false);
    setFinished(false);
    setIsPersonalBest(false);
    setTimeLeft(30);
    setSeed((prev) => prev + 1);

    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  const changeDifficulty = (mode) => {
    if (started && !finished) return;

    setDifficulty(mode);
    setSeed((prev) => prev + 1);
    resetGame();
  };

  useEffect(() => {
    inputRef.current?.focus();
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    if (!started || finished) return;

    const duration = 30000;

    const tick = () => {
      const elapsed =
        performance.now() - startTimeRef.current;

      const remain = Math.max(
        0,
        Math.ceil((duration - elapsed) / 1000)
      );

      setTimeLeft(remain);

      if (elapsed >= duration) {
        setFinished(true);
        setTimeLeft(0);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
  }, [started, finished]);

  const handleChange = (e) => {
    if (finished) return;

    const value = e.target.value;

    if (!started) {
      soundEffects.game.start();
      setStarted(true);
      startTimeRef.current = performance.now();
    }

    if (value.length <= text.length) {
      setInput(value);
    }
  };

  const correctChars = input
    .split("")
    .filter((char, i) => char === text[i]).length;

  const typedChars = input.length;

  const accuracy =
    typedChars === 0
      ? 100
      : Math.round((correctChars / typedChars) * 100);

  const minutesElapsed = started
    ? Math.max((30000 - timeLeft * 1000) / 60000, 1 / 60)
    : 0.01;

  const wpm = Math.round(correctChars / 5 / minutesElapsed);

  useEffect(() => {
    if (!finished || !started) return;
    if (submittedRef.current) return;
    submittedRef.current = true;

    const submission = submitScore("typingWpm", wpm, { accuracy });
    setIsPersonalBest(submission.isNewBest);
    if (!submission.isNewBest) soundEffects.game.complete();

    const xp = xpMap[difficulty];
    addXP(xp);

    const challenge = getDailyChallenge();

    if (challenge.game === "typing" && wpm >= challenge.target) {
      completeChallenge();
      showToast(`Daily Challenge Complete! +${xp} XP`);
    } else {
      showToast(`Typing Score Saved! +${xp} XP`);
    }
  }, [finished, started, wpm, accuracy, difficulty, showToast, soundEffects]);

  const renderText = () => {
    return text.split("").map((char, i) => {
      let className = styles.pending;

      if (i < input.length) {
        className =
          input[i] === char
            ? styles.correct
            : styles.wrong;
      }

      return (
        <span key={i} className={className}>
          {char}
        </span>
      );
    });
  };

  return (
    <div className={styles.page}>
      {finished ? (
        <GameResults
          gameKey="typingWpm"
          score={wpm}
          isPersonalBest={isPersonalBest}
          onRetry={resetGame}
        />
      ) : (
      <div className={styles.card}>
        {/* DIFFICULTY */}
        <div className={styles.levels}>
          {["easy", "medium", "hard"].map((lvl) => (
            <button
              key={lvl}
              className={difficulty === lvl ? styles.active : ""}
              onClick={() => changeDifficulty(lvl)}
            >
              {lvl}
            </button>
          ))}
        </div>

        {/* TOP STATS */}
        <GameHud
          metrics={[
            { label: "Time", value: `${timeLeft}s` },
            { label: "Score", value: started ? `${wpm} WPM` : "0 WPM" },
            { label: "Accuracy", value: `${accuracy}%` },
          ]}
        />

        <h1 className={styles.title}>Typing Test</h1>

        <div className={styles.modeLabel}>
          {difficulty.toUpperCase()} MODE
        </div>

        <div className={styles.textBox}>
          {renderText()}
        </div>

        <textarea
          ref={inputRef}
          className={styles.input}
          placeholder="Start typing here..."
          value={input}
          onChange={handleChange}
          disabled={finished}
          spellCheck="false"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />

      </div>
      )}
    </div>
  );
}

export default TypingTest;