import { useEffect, useRef, useState } from "react";
import styles from "./ChimpTest.module.css";
import { useToast } from "../../components/Toast/useToast";
import { addXP } from "../../utils/progressSystem";
import { submitScore } from "../../utils/scoreStorage";
import { useSoundEffects } from "../../utils/soundEffects";
import GameHud from "../../components/GameHud/GameHud";
import GameResults from "../../components/GameResults/GameResults";

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function generateGrid(size, count) {
  const total = size * size;
  const numbers = Array.from({ length: total }, (_, i) => i + 1);

  const selected = shuffle(numbers).slice(0, count);

  const grid = Array(total).fill(null);

  selected.forEach((num, idx) => {
    grid[numbers.indexOf(num)] = idx + 1;
  });

  return grid;
}

function ChimpTest() {
  const [phase, setPhase] = useState("idle"); // idle | preview | playing | fail
  const [level, setLevel] = useState(1);
  const [isPersonalBest, setIsPersonalBest] = useState(false);
  const [gridSize, setGridSize] = useState(4);

  const [grid, setGrid] = useState([]);
  const [expected, setExpected] = useState(1);

  const [showNumbers, setShowNumbers] = useState(true);

  const [best, setBest] = useState(
    Number(localStorage.getItem("chimp_best")) || 0
  );

  const { showToast } = useToast();
  const soundEffects = useSoundEffects();
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  const saveBest = (val) => {
    if (val > best) {
      localStorage.setItem("chimp_best", val);
      setBest(val);
    }
  };

  const startRound = (lvl) => {
    const size = lvl < 4 ? 4 : lvl < 8 ? 5 : 6;

    const count = Math.min(4 + Math.floor(lvl / 2), size * size);

    const newGrid = generateGrid(size, count);

    setGridSize(size);
    setGrid(newGrid);
    setExpected(1);
    setShowNumbers(true);
    setPhase("preview");

    clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      setShowNumbers(false);
      setPhase("playing");
    }, 1200 + count * 120);
  };

  const startGame = () => {
    soundEffects.game.start();
    setIsPersonalBest(false);
    setLevel(1);
    startRound(1);
  };

  const handleClick = (index) => {
    if (phase !== "playing" || showNumbers) return;

    const value = grid[index];

    if (value !== expected) {
      soundEffects.game.fail();
      setPhase("fail");

      saveBest(level);
      const submission = submitScore("chimpTest", level, "max");
      setIsPersonalBest(submission.isNewBest);

      showToast("Wrong order!", "error");
      return;
    }

    soundEffects.tile.activate(index, gridSize);
    soundEffects.game.correct();
    const nextExpected = expected + 1;
    setExpected(nextExpected);

    addXP(10 + level);

    const maxValue = Math.max(...grid.filter(Boolean));

    if (nextExpected > maxValue) {
      soundEffects.game.levelUp();
      const nextLevel = level + 1;

      setLevel(nextLevel);

      showToast(`Level ${nextLevel}`);

      setTimeout(() => {
        startRound(nextLevel);
      }, 900);
    }
  };

  return (
    <div className={styles.page}>
      {phase === "fail" ? (
        <GameResults
          gameKey="chimpTest"
          score={level}
          isPersonalBest={isPersonalBest}
          onRetry={startGame}
        />
      ) : (
      <div className={styles.card}>
        {/* TOP STATS */}
        <GameHud
          metrics={[
            { label: "Level", value: level },
            { label: "Next", value: expected },
            { label: "Best", value: best },
          ]}
        />

        {/* IDLE */}
        {phase === "idle" && (
          <div className={styles.center}>
            <h1>Chimp Test</h1>
            <p>
              Memorize numbers in order. They disappear quickly.
              Tap them from 1 through the highest number.
            </p>

            <button className={styles.button} onClick={startGame}>
              Start Game
            </button>
          </div>
        )}

        {/* GRID */}
        {(phase === "preview" || phase === "playing") && (
          <div
            className={styles.grid}
            style={{
              gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
            }}
          >
            {grid.map((val, i) => (
              <button
                key={i}
                onClick={() => handleClick(i)}
                className={styles.tile}
              >
                {showNumbers && val ? val : ""}
              </button>
            ))}
          </div>
        )}

        {/* HINT */}
        {phase === "playing" && (
          <p className={styles.hint}>
            Click numbers in correct order
          </p>
        )}
      </div>
      )}
    </div>
  );
}

export default ChimpTest;