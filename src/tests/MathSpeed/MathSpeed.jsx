import { useEffect, useRef, useState } from "react";
import styles from "./MathSpeed.module.css";
import { useToast } from "../../components/Toast/useToast";
import { addXP } from "../../utils/progressSystem";
import { submitScore } from "../../utils/scoreStorage";
import { useSoundEffects } from "../../utils/soundEffects";

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateQuestion(level) {
  let a, b, op, answer;

  if (level <= 3) {
    a = getRandomInt(1, 20);
    b = getRandomInt(1, 20);
    op = "+";
    answer = a + b;
  } else if (level <= 6) {
    const ops = ["+", "-", "*"];
    op = ops[getRandomInt(0, ops.length - 1)];

    a = getRandomInt(5, 30);
    b = getRandomInt(1, 20);

    if (op === "+") answer = a + b;
    if (op === "-") answer = a - b;
    if (op === "*") answer = a * b;
  } else {
    const ops = ["+", "-", "*", "/"];
    op = ops[getRandomInt(0, ops.length - 1)];

    if (op === "/") {
      b = getRandomInt(2, 12);
      answer = getRandomInt(2, 12);
      a = b * answer;
    } else {
      a = getRandomInt(10, 50);
      b = getRandomInt(2, 25);

      if (op === "+") answer = a + b;
      if (op === "-") answer = a - b;
      if (op === "*") answer = a * b;
    }
  }

  return {
    text: `${a} ${op} ${b}`,
    answer,
  };
}

function MathSpeed() {
  const [phase, setPhase] = useState("idle"); // idle | playing | over
  const [question, setQuestion] = useState(null);
  const [input, setInput] = useState("");

  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);

  const [best, setBest] = useState(
    Number(localStorage.getItem("math_speed_best")) || 0
  );

  const { showToast } = useToast();
  const soundEffects = useSoundEffects();
  const intervalRef = useRef(null);
  const endGameRef = useRef(null);

  const saveBest = (val) => {
    if (val > best) {
      localStorage.setItem("math_speed_best", val);
      setBest(val);
    }
  };

  const getTimeLimit = (lvl) => {
    // smoother difficulty curve (more human-like)
    return Math.max(3, 9 - Math.floor(lvl / 2));
  };

  const nextQuestion = (lvl) => {
    const q = generateQuestion(lvl);
    setQuestion(q);
    setInput("");
    setTimeLeft(getTimeLimit(lvl));
  };

  const startGame = () => {
    clearInterval(intervalRef.current);
    soundEffects.game.start();

    setScore(0);
    setLevel(1);
    setStreak(0);
    setPhase("playing");

    nextQuestion(1);
  };

  const endGame = () => {
    clearInterval(intervalRef.current);

    saveBest(score);
    submitScore("mathSpeed", score, "max");

    addXP(15 + Math.floor(score / 2));

    setPhase("over");
  };

  useEffect(() => {
    endGameRef.current = endGame;
  });

  const submit = () => {
    if (!question) return;

    const userAns = Number(input);

    if (userAns === question.answer) {
      soundEffects.game.correct();
      const newStreak = streak + 1;

      const bonus = newStreak >= 5 ? 2 : 1;
      const newScore = score + bonus + Math.floor(newStreak / 4);

      const newLevel = 1 + Math.floor(newScore / 6);

      setScore(newScore);
      setStreak(newStreak);
      setLevel(newLevel);

      addXP(5 + newLevel);

      showToast("Correct!");

      nextQuestion(newLevel);
    } else {
      soundEffects.game.incorrect();
      showToast("Wrong!");
      endGame();
    }
  };

  useEffect(() => {
    if (phase !== "playing") return;

    clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          endGameRef.current?.();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [phase]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") submit();
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* TOP */}
        <div className={styles.top}>
          <div>
            <span>Score</span>
            <h3>{score}</h3>
          </div>

          <div>
            <span>Level</span>
            <h3>{level}</h3>
          </div>

          <div>
            <span>Best</span>
            <h3>{best}</h3>
          </div>
        </div>

        {/* IDLE */}
        {phase === "idle" && (
          <div className={styles.center}>
            <h1>Math Speed</h1>
            <p>
              Solve fast. Difficulty increases dynamically with your performance.
            </p>

            <button className={styles.button} onClick={startGame}>
              Start Game
            </button>
          </div>
        )}

        {/* PLAYING */}
        {phase === "playing" && question && (
          <div className={styles.center}>
            <h1 className={styles.q}>{question.text}</h1>

            <p>Time Left: {timeLeft}s</p>
            <p>Streak: {streak}</p>

            <input
              className={styles.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />

            <button className={styles.button} onClick={submit}>
              Submit
            </button>
          </div>
        )}

        {/* GAME OVER */}
        {phase === "over" && (
          <div className={styles.center}>
            <h1>Game Over</h1>

            <p>Your Score: {score}</p>

            <button className={styles.button} onClick={startGame}>
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MathSpeed;