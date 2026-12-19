import { useEffect, useRef, useState } from "react";
import styles from "./VisualMemory.module.css";
import { useToast } from "../../components/Toast/useToast";
import { addXP } from "../../utils/progressSystem";
import { submitScore } from "../../utils/scoreStorage";
import { useSoundEffects } from "../../utils/soundEffects";

const BASE_SIZE = 4;

function getRandomSet(size, count) {
  const set = new Set();

  while (set.size < count) {
    set.add(Math.floor(Math.random() * (size * size)));
  }

  return Array.from(set);
}

function VisualMemory() {
  const [phase, setPhase] = useState("idle"); // idle | show | input | fail
  const [level, setLevel] = useState(1);
  const [gridSize, setGridSize] = useState(BASE_SIZE);

  const [pattern, setPattern] = useState([]);
  const [selected, setSelected] = useState([]);

  const [activeFlash, setActiveFlash] = useState([]);
  const [best, setBest] = useState(
    Number(localStorage.getItem("visual_memory_best")) || 0
  );

  const { showToast } = useToast();
  const soundEffects = useSoundEffects();
  const lockRef = useRef(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  // ✅ UPDATED: now also updates global leaderboard
  const saveBest = (val) => {
    if (val > best) {
      localStorage.setItem("visual_memory_best", val);
      setBest(val);
    }

    // 🔥 GLOBAL SCORE SAVE
    submitScore("visualMemory", val, "max");
  };

  const flashPattern = async (cells) => {
    lockRef.current = true;
    setPhase("show");

    for (let i = 0; i < cells.length; i++) {
      setActiveFlash([cells[i]]);
      soundEffects.tile.activate(cells[i]);

      await new Promise((res) => {
        timeoutRef.current = setTimeout(
          res,
          Math.max(200, 500 - level * 20)
        );
      });

      setActiveFlash([]);

      await new Promise((res) => {
        timeoutRef.current = setTimeout(
          res,
          Math.max(80, 200 - level * 8)
        );
      });
    }

    setPhase("input");
    lockRef.current = false;
  };

  const startRound = async (lvl = 1) => {
    soundEffects.game.start();
    const size = lvl < 5 ? 4 : lvl < 10 ? 5 : 6;

    const count = Math.min(
      2 + Math.floor(lvl / 2),
      size * size - 1
    );

    const newPattern = getRandomSet(size, count);

    setGridSize(size);
    setPattern(newPattern);
    setSelected([]);

    await flashPattern(newPattern);
  };

  const startGame = async () => {
    setLevel(1);
    await startRound(1);
  };

  const handleClick = (index) => {
    if (phase !== "input" || lockRef.current) return;

    if (selected.includes(index)) return;

    const next = [...selected, index];
    setSelected(next);

    soundEffects.tile.activate(index);

    const isCorrect = pattern.includes(index);

    if (!isCorrect) {
      soundEffects.game.fail();
      setPhase("fail");

      saveBest(level);

      showToast("Wrong Tile!");
      return;
    }

    if (next.length === pattern.length) {
      const nextLevel = level + 1;

      setLevel(nextLevel);
      soundEffects.game.levelUp();
      addXP(14 + level * 2);

      showToast(`Level ${nextLevel}`);

      setTimeout(() => {
        startRound(nextLevel);
      }, 800);
    }
  };

  const resetGame = () => {
    setLevel(1);
    setPattern([]);
    setSelected([]);
    setActiveFlash([]);
    setPhase("idle");
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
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
            <span>Grid</span>
            <h3>
              {gridSize}x{gridSize}
            </h3>
          </div>
        </div>

        {phase === "idle" && (
          <div className={styles.center}>
            <h1>Visual Memory</h1>
            <p>
              Memorize glowing tiles, then repeat the pattern.
              Difficulty increases every round.
            </p>

            <button
              className={styles.button}
              onClick={startGame}
            >
              Start Game
            </button>
          </div>
        )}

        {phase === "fail" && (
          <div className={styles.center}>
            <h1>Game Over</h1>

            <p>Your Level: {level}</p>

            <button
              className={styles.button}
              onClick={resetGame}
            >
              Play Again
            </button>
          </div>
        )}

        {(phase === "show" || phase === "input") && (
          <div
            className={styles.grid}
            style={{
              gridTemplateColumns: `repeat(${gridSize}, 1fr)`
            }}
          >
            {Array.from({
              length: gridSize * gridSize
            }).map((_, i) => (
              <button
                key={i}
                onClick={() => handleClick(i)}
                className={`${styles.tile} ${
                  activeFlash.includes(i)
                    ? styles.active
                    : ""
                } ${
                  selected.includes(i)
                    ? styles.selected
                    : ""
                }`}
              />
            ))}
          </div>
        )}

        {phase === "input" && (
          <p className={styles.hint}>
            Repeat the pattern
          </p>
        )}
      </div>
    </div>
  );
}

export default VisualMemory;