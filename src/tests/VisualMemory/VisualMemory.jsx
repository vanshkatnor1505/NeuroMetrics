import { useEffect, useRef, useState } from "react";
import styles from "./VisualMemory.module.css";
import { useToast } from "../../components/Toast/useToast";
import { addXP } from "../../utils/progressSystem";
import { submitScore } from "../../utils/scoreStorage";
import { useSoundEffects } from "../../utils/soundEffects";
import GameHud from "../../components/GameHud/GameHud";
import GameResults from "../../components/GameResults/GameResults";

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
  const [isPersonalBest, setIsPersonalBest] = useState(false);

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

  // Also update the global leaderboard.
  const saveBest = (val) => {
    if (val > best) {
      localStorage.setItem("visual_memory_best", val);
      setBest(val);
    }

    return submitScore("visualMemory", val, "max");
  };

  const flashPattern = async (cells) => {
    lockRef.current = true;
    setPhase("show");

    for (let i = 0; i < cells.length; i++) {
      setActiveFlash([cells[i]]);
      soundEffects.tile.activate(cells[i], gridSize);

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
    soundEffects.game.start();
    setIsPersonalBest(false);
    setLevel(1);
    await startRound(1);
  };

  const handleClick = (index) => {
    if (phase !== "input" || lockRef.current) return;

    if (selected.includes(index)) return;

    const next = [...selected, index];
    setSelected(next);

    soundEffects.tile.activate(index, gridSize);

    const isCorrect = pattern.includes(index);

    if (!isCorrect) {
      soundEffects.game.fail();
      setPhase("fail");

      const submission = saveBest(level);
      setIsPersonalBest(submission.isNewBest);

      showToast("Wrong Tile!", "error");
      return;
    }

    soundEffects.game.correct();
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

  return (
    <div className={styles.page}>
      {phase === "fail" ? (
        <GameResults
          gameKey="visualMemory"
          score={level}
          isPersonalBest={isPersonalBest}
          onRetry={startGame}
        />
      ) : (
      <div className={styles.card}>
        <GameHud
          metrics={[
            { label: "Level", value: level },
            { label: "Best", value: best },
            { label: "Grid", value: `${gridSize} × ${gridSize}` },
          ]}
        />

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
              >
                <span className={styles.tileFront} aria-hidden="true" />
                <span className={styles.tileBack} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}

        {phase === "input" && (
          <p className={styles.hint}>
            Repeat the pattern
          </p>
        )}
      </div>
      )}
    </div>
  );
}

export default VisualMemory;