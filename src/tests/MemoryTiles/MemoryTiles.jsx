import { useRef, useState } from "react";
import styles from "./MemoryTiles.module.css";
import { useToast } from "../../components/Toast/useToast";
import { addXP } from "../../utils/progressSystem";
import { submitScore } from "../../utils/scoreStorage";
import { useSoundEffects } from "../../utils/soundEffects";

const GRID_SIZE = 4;

function getRandomTile(count) {
  return Math.floor(Math.random() * count);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function MemoryTiles() {
  const [phase, setPhase] = useState("idle"); // idle | showing | input | fail
  const [level, setLevel] = useState(1);
  const [sequence, setSequence] = useState([]);
  const [userIndex, setUserIndex] = useState(0);

  const [activeTile, setActiveTile] = useState(null);

  const [best, setBest] = useState(
    Number(localStorage.getItem("memory_tiles_best")) || 0
  );

  const { showToast } = useToast();
  const soundEffects = useSoundEffects();
  const lockRef = useRef(false);

  const saveBest = (val) => {
    if (val > best) {
      localStorage.setItem("memory_tiles_best", val);
      setBest(val);
    }
  };

  const generateSequence = (lvl) => {
    const length = 2 + Math.floor(lvl / 2);

    return Array.from({ length }, () =>
      getRandomTile(GRID_SIZE * GRID_SIZE)
    );
  };

  const playSequence = async (seq, lvl) => {
    lockRef.current = true;
    setPhase("showing");

    // speed increases with level (but controlled, no chaos)
    const baseDelay = Math.max(150, 500 - lvl * 18);

    for (let i = 0; i < seq.length; i++) {
      setActiveTile(seq[i]);
      soundEffects.tile.activate(seq[i]);
      await sleep(baseDelay);
      setActiveTile(null);
      await sleep(120);
    }

    setPhase("input");
    setUserIndex(0);
    lockRef.current = false;
  };

  const startLevel = async (lvl) => {
    const seq = generateSequence(lvl);
    setSequence(seq);
    await playSequence(seq, lvl);
  };

  const startGame = async () => {
    soundEffects.game.start();
    setLevel(1);
    await startLevel(1);
  };

  const nextLevel = async (lvl) => {
    soundEffects.game.levelUp();
    await startLevel(lvl);
  };

  const handleClick = (index) => {
    if (phase !== "input" || lockRef.current) return;

    const expected = sequence[userIndex];

    soundEffects.tile.activate(index);

    if (index !== expected) {
      soundEffects.game.fail();
      setPhase("fail");

      saveBest(level);
      submitScore("memoryTiles", level, "max");

      showToast("Wrong tile!");
      return;
    }

    soundEffects.game.correct();
    const next = userIndex + 1;
    setUserIndex(next);

    if (next === sequence.length) {
      const newLevel = level + 1;
      setLevel(newLevel);

      addXP(8 + newLevel);

      showToast(`Level ${newLevel}`);

      setTimeout(() => {
        nextLevel(newLevel);
      }, 600);
    }
  };

  const resetGame = () => {
    setPhase("idle");
    setLevel(1);
    setSequence([]);
    setUserIndex(0);
    setActiveTile(null);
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
            <span>Progress</span>
            <h3>
              {userIndex}/{sequence.length}
            </h3>
          </div>
        </div>

        {/* IDLE */}
        {phase === "idle" && (
          <div className={styles.center}>
            <h1>Memory Tiles</h1>
            <p>
              Memorize the pattern. It gets faster and longer every level.
            </p>

            <button className={styles.button} onClick={startGame}>
              Start Game
            </button>
          </div>
        )}

        {/* FAIL */}
        {phase === "fail" && (
          <div className={styles.center}>
            <h1>Game Over</h1>
            <p>Level Reached: {level}</p>

            <button className={styles.button} onClick={resetGame}>
              Play Again
            </button>
          </div>
        )}

        {/* GRID */}
        {(phase === "showing" || phase === "input") && (
          <div className={styles.grid}>
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map(
              (_, i) => (
                <button
                  key={i}
                  onClick={() => handleClick(i)}
                  className={`${styles.tile} ${
                    activeTile === i ? styles.active : ""
                  }`}
                />
              )
            )}
          </div>
        )}

        {/* HINT */}
        {phase === "input" && (
          <p className={styles.hint}>
            Repeat the sequence exactly
          </p>
        )}
      </div>
    </div>
  );
}

export default MemoryTiles;