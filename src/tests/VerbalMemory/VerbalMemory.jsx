import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./VerbalMemory.module.css";
import { useToast } from "../../components/Toast/useToast";
import { addXP } from "../../utils/progressSystem";
import { submitScore } from "../../utils/scoreStorage";
import { useSoundEffects } from "../../utils/soundEffects";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import GameHud from "../../components/GameHud/GameHud";
import GameResults from "../../components/GameResults/GameResults";

const WORD_POOL = [
  "planet","river","forest","shadow","window",
  "signal","orange","thunder","silver","rocket",
  "mirror","castle","future","memory","bridge",
  "hunter","canvas","flower","engine","summer",
  "storm","pencil","market","dragon","butter",
  "school","motion","danger","button","galaxy",
  "travel","circle","ladder","pirate","ticket",
  "island","camera","energy","pillow","temple",
  "desert","banana","anchor","doctor","jungle"
];

function VerbalMemory() {
  const [phase, setPhase] = useState("idle"); // idle | playing | over
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [isPersonalBest, setIsPersonalBest] = useState(false);

  const [best, setBest] = useState(
    Number(localStorage.getItem("verbal_memory_best")) || 0
  );

  const [seenWords, setSeenWords] = useState([]);
  const [currentWord, setCurrentWord] = useState("");
  const { showToast } = useToast();
  const soundEffects = useSoundEffects();

  const lockRef = useRef(false);
  const handleChoiceRef = useRef(null);

  const unseenWords = useMemo(() => {
    return WORD_POOL.filter(w => !seenWords.includes(w));
  }, [seenWords]);

  const saveBest = (val) => {
    if (val > best) {
      localStorage.setItem("verbal_memory_best", val);
      setBest(val);
    }
  };

  const pickWord = () => {
    // probability becomes slightly harder over time
    const seenChance = Math.min(60, 25 + score * 1.5);

    const useSeen =
      seenWords.length > 0 &&
      Math.random() * 100 < seenChance;

    if (useSeen) {
      const word =
        seenWords[Math.floor(Math.random() * seenWords.length)];
      setCurrentWord(word);
    } else {
      const pool = unseenWords.length ? unseenWords : WORD_POOL;
      const word =
        pool[Math.floor(Math.random() * pool.length)];
      setCurrentWord(word);
    }
  };

  const startGame = () => {
    soundEffects.game.start();
    setIsPersonalBest(false);
    setScore(0);
    setLives(3);
    setSeenWords([]);
    setPhase("playing");

    const first =
      WORD_POOL[Math.floor(Math.random() * WORD_POOL.length)];

    setCurrentWord(first);
  };

  const endGame = () => {
    saveBest(score);
    const submission = submitScore("verbalMemory", score, "max");
    setIsPersonalBest(submission.isNewBest);
    setPhase("over");
  };

  const registerWord = (word) => {
    setSeenWords(prev =>
      prev.includes(word) ? prev : [...prev, word]
    );
  };

  const handleChoice = (choice) => {
    if (phase !== "playing" || lockRef.current) return;

    lockRef.current = true;

    const hasSeen = seenWords.includes(currentWord);

    const correct =
      (choice === "seen" && hasSeen) ||
      (choice === "new" && !hasSeen);

    if (correct) {
      soundEffects.game.correct();
      const nextScore = score + 1;
      setScore(nextScore);

      // better scaling XP
      addXP(3 + Math.floor(nextScore / 5));

      showToast("+1 Correct");

      registerWord(currentWord);
      pickWord();

      lockRef.current = false;
    } else {
      soundEffects.game.incorrect();
      const nextLives = lives - 1;
      setLives(nextLives);

      showToast("Wrong!", "error");

      registerWord(currentWord);

      if (nextLives <= 0) {
        soundEffects.game.fail();
        endGame();
      } else {
        pickWord();
        lockRef.current = false;
      }
    }
  };

  useEffect(() => {
    handleChoiceRef.current = handleChoice;
  });

  useEffect(() => {
    const onKey = (e) => {
      if (phase !== "playing") return;

      if (e.key === "ArrowLeft") handleChoiceRef.current?.("seen");
      if (e.key === "ArrowRight") handleChoiceRef.current?.("new");
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  return (
    <div className={styles.page}>
      {phase === "over" ? (
        <GameResults
          gameKey="verbalMemory"
          score={score}
          isPersonalBest={isPersonalBest}
          onRetry={startGame}
        />
      ) : (
      <div className={styles.card}>
        {/* TOP */}
        <GameHud
          metrics={[
            { label: "Score", value: score },
            { label: "Lives", value: lives },
            { label: "Best", value: best },
          ]}
        />

        {/* IDLE */}
        {phase === "idle" && (
          <div className={styles.center}>
            <h1>Verbal Memory</h1>
            <p>
              Decide if the word has appeared before or is new.
            </p>

            <button className={styles.button} onClick={startGame}>
              Start Game
            </button>
          </div>
        )}

        {/* PLAYING */}
        {phase === "playing" && (
          <div className={styles.center}>
            <h1 className={styles.word}>{currentWord}</h1>

            <p>
              <ArrowLeft weight="light" aria-hidden="true" /> Seen | New{" "}
              <ArrowRight weight="light" aria-hidden="true" />
            </p>

            <div className={styles.actions}>
              <button
                className={styles.secondary}
                onClick={() => handleChoice("seen")}
              >
                Seen
              </button>

              <button
                className={styles.button}
                onClick={() => handleChoice("new")}
              >
                New
              </button>
            </div>
          </div>
        )}

      </div>
      )}
    </div>
  );
}

export default VerbalMemory;