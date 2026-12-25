import { useRef, useState } from "react";
import styles from "./MemoryTiles.module.css";
import { useToast } from "../../components/Toast/useToast";
import { addXP } from "../../utils/progressSystem";
import { submitScore } from "../../utils/scoreStorage";
import { useSoundEffects } from "../../utils/soundEffects";
import GameHud from "../../components/GameHud/GameHud";
import GameResults from "../../components/GameResults/GameResults";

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
  const [isPersonalBest, setIsPersonalBest] = useState(false);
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
      soundEffects.tile.activate(seq[i], GRID_SIZE);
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
    setIsPersonalBest(false);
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

    soundEffects.tile.activate(index, GRID_SIZE);

    if (index !== expected) {
      soundEffects.game.fail();
      setPhase("fail");

      saveBest(level);
      const submission = submitScore("memoryTiles", level, "max");
      setIsPersonalBest(submission.isNewBest);

      showToast("Wrong tile!", "error");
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

  return (
    <div className={styles.page}>
      {phase === "fail" ? (
        <GameResults
          gameKey="memoryTiles"
          score={level}
          isPersonalBest={isPersonalBest}
          onRetry={startGame}
        />
      ) : (
      <div className={styles.card}>
        {/* TOP */}
        <GameHud
          metrics={[
            { label: "Level", value: level },
            { label: "Best", value: best },
            { label: "Progress", value: `${userIndex}/${sequence.length}` },
          ]}
        />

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
                >
                  <span className={styles.tileFront} aria-hidden="true" />
                  <span className={styles.tileBack} aria-hidden="true" />
                </button>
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
      )}
    </div>
  );
}

export default MemoryTiles;