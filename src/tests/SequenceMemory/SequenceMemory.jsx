import { useEffect, useRef, useState } from "react";
import styles from "./SequenceMemory.module.css";
import { useToast } from "../../components/Toast/useToast";
import { addXP } from "../../utils/progressSystem";
import { submitScore } from "../../utils/scoreStorage";
import { useSoundEffects } from "../../utils/soundEffects";

const GRID_SIZE = 9;

function getRandomIndex() {
  return Math.floor(Math.random() * GRID_SIZE);
}

function SequenceMemory() {
  const [phase, setPhase] = useState("idle"); // idle | showing | input | failed
  const [sequence, setSequence] = useState([]);
  const [userInput, setUserInput] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [level, setLevel] = useState(0);

  const [best, setBest] = useState(
    Number(localStorage.getItem("sequence_best")) || 0
  );

  const { showToast } = useToast();
  const soundEffects = useSoundEffects();

  const lockRef = useRef(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  const saveBest = (val) => {
    if (val > best) {
      localStorage.setItem("sequence_best", val);
      setBest(val);
    }
  };

  const sleep = (ms) =>
    new Promise((res) => {
      timeoutRef.current = setTimeout(res, ms);
    });

  const flashSequence = async (seq, lvl) => {
    lockRef.current = true;
    setPhase("showing");

    // speed scales with level (controlled difficulty curve)
    const baseDelay = Math.max(250, 650 - lvl * 18);

    for (let i = 0; i < seq.length; i++) {
      setActiveIndex(seq[i]);
      soundEffects.tile.activate(seq[i]);
      await sleep(baseDelay);
      setActiveIndex(null);
      await sleep(180);
    }

    setPhase("input");
    lockRef.current = false;
  };

  const startGame = async () => {
    soundEffects.game.start();
    const first = getRandomIndex();

    const newSeq = [first];

    setSequence(newSeq);
    setUserInput([]);
    setLevel(1);

    await flashSequence(newSeq, 1);
  };

  const nextRound = async (updatedSeq, nextLevel) => {
    setUserInput([]);
    setSequence(updatedSeq);
    setLevel(nextLevel);

    await flashSequence(updatedSeq, nextLevel);
  };

  const handleTileClick = (index) => {
    if (phase !== "input" || lockRef.current) return;

    const nextInput = [...userInput, index];
    setUserInput(nextInput);

    const step = nextInput.length - 1;

    soundEffects.tile.activate(index);

    // WRONG
    if (nextInput[step] !== sequence[step]) {
      soundEffects.game.fail();
      setPhase("failed");

      saveBest(level);
      submitScore("sequenceMemory", level, "max");

      showToast("Wrong sequence!");
      return;
    }

    // CORRECT FULL SEQUENCE
    if (nextInput.length === sequence.length) {
      const nextLevel = level + 1;

      const newSeq = [...sequence, getRandomIndex()];

      setTimeout(() => {
        soundEffects.game.levelUp();
        addXP(12 + level);
        showToast(`Level ${nextLevel}`);
        nextRound(newSeq, nextLevel);
      }, 700);
    }
  };

  const resetGame = () => {
    setSequence([]);
    setUserInput([]);
    setActiveIndex(null);
    setLevel(0);
    setPhase("idle");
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
            <span>Best</span>
            <h3>{best}</h3>
          </div>

          <div>
            <span>Status</span>
            <h3>{phase}</h3>
          </div>
        </div>

        {/* IDLE */}
        {phase === "idle" && (
          <div className={styles.center}>
            <h1>Sequence Memory</h1>
            <p>
              Memorize and repeat the pattern. It grows every level.
            </p>

            <button className={styles.button} onClick={startGame}>
              Start Game
            </button>
          </div>
        )}

        {/* FAILED */}
        {phase === "failed" && (
          <div className={styles.center}>
            <h1>Game Over</h1>
            <p>Your Level: {level}</p>

            <button className={styles.button} onClick={resetGame}>
              Play Again
            </button>
          </div>
        )}

        {/* GRID */}
        {(phase === "showing" || phase === "input") && (
          <div className={styles.grid}>
            {Array.from({ length: GRID_SIZE }).map((_, i) => (
              <button
                key={i}
                onClick={() => handleTileClick(i)}
                className={`${styles.tile} ${
                  activeIndex === i ? styles.active : ""
                }`}
              />
            ))}
          </div>
        )}

        {/* HINT */}
        {phase === "input" && (
          <p className={styles.hint}>
            Repeat the sequence in order
          </p>
        )}
      </div>
    </div>
  );
}

export default SequenceMemory;