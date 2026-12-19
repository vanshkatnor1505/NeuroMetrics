import { useEffect, useRef, useState } from "react";
import styles from "./NumberMemory.module.css";
import { addXP } from "../../utils/progressSystem";
import { useToast } from "../../components/Toast/useToast";
import { submitScore } from "../../utils/scoreStorage";

function NumberMemory() {
  const inputRef = useRef(null);
  const timeoutRef = useRef(null);

  const [phase, setPhase] = useState("idle"); // idle | showing | typing | failed
  const [level, setLevel] = useState(1);
  const [number, setNumber] = useState("");
  const [input, setInput] = useState("");
  const { showToast } = useToast();

  const [best, setBest] = useState(
    Number(localStorage.getItem("number_memory_best")) || 1
  );

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  const randomDigit = () =>
    Math.floor(Math.random() * 10);

  const generateNumber = (digits) => {
    let result = "";

    for (let i = 0; i < digits; i++) {
      if (i === 0) {
        result += Math.floor(Math.random() * 9) + 1;
      } else {
        result += randomDigit();
      }
    }

    return result;
  };

  const getRevealTime = (digits) => {
    // smoother scaling (less predictable, more benchmark-like)
    return Math.min(6500, 1100 + digits * 320);
  };

  const saveBest = (lvl) => {
    if (lvl > best) {
      localStorage.setItem("number_memory_best", lvl);
      setBest(lvl);
    }
  };

  const startRound = (roundLevel) => {
    clearTimeout(timeoutRef.current);

    const digits = roundLevel + 2;
    const nextNumber = generateNumber(digits);

    setInput("");
    setNumber(nextNumber);
    setPhase("showing");

    timeoutRef.current = setTimeout(() => {
      setPhase("typing");

      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }, getRevealTime(digits));
  };

  const startGame = () => {
    setLevel(1);
    startRound(1);
  };

  const handleSubmit = () => {
    if (phase !== "typing") return;

    if (input.trim() === number) {
      const nextLevel = level + 1;

      setLevel(nextLevel);

      addXP(10 + level * 2);

      showToast(`Correct! Level ${nextLevel}`);

      setTimeout(() => {
        startRound(nextLevel);
      }, 800);
    } else {
      // SAVE SCORE PROPERLY
      saveBest(level);
      submitScore("numberMemory", level, "max");

      setPhase("failed");
      showToast("Wrong number!");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* TOP */}
        <div className={styles.top}>
          <div>
            <span>Level</span>
            <h3>{level}</h3>
          </div>

          <div>
            <span>Digits</span>
            <h3>{level + 2}</h3>
          </div>

          <div>
            <span>Best</span>
            <h3>{best}</h3>
          </div>
        </div>

        {/* IDLE */}
        {phase === "idle" && (
          <div className={styles.center}>
            <h1>Number Memory</h1>
            <p>
              Memorize increasing digit sequences. Precision matters.
            </p>

            <button className={styles.button} onClick={startGame}>
              Start Game
            </button>
          </div>
        )}

        {/* SHOWING */}
        {phase === "showing" && (
          <div className={styles.center}>
            <h1>Memorize</h1>
            <div className={styles.number}>{number}</div>
            <p>Focus carefully...</p>
          </div>
        )}

        {/* TYPING */}
        {phase === "typing" && (
          <div className={styles.center}>
            <h1>Type Number</h1>

            <input
              ref={inputRef}
              className={styles.input}
              value={input}
              onChange={(e) =>
                setInput(e.target.value.replace(/\D/g, ""))
              }
              onKeyDown={handleKeyDown}
              placeholder="Enter number"
              autoComplete="off"
            />

            <button className={styles.button} onClick={handleSubmit}>
              Submit
            </button>
          </div>
        )}

        {/* FAILED */}
        {phase === "failed" && (
          <div className={styles.center}>
            <h1>Game Over</h1>

            <p>
              Correct Number: <strong>{number}</strong>
            </p>

            <p>You reached Level {level}</p>

            <button className={styles.button} onClick={startGame}>
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default NumberMemory;