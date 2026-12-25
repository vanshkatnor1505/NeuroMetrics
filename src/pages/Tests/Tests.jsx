import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Link } from "react-router-dom";
import { getScores } from "../../utils/scoreStorage";
import { TESTS_LIST, formatBestScore } from "../../utils/gameConfig";
import styles from "./Tests.module.css";

const MotionLink = motion.create(Link);
const springConfig = { stiffness: 180, damping: 22, mass: 0.6 };

function TestCard({ item, best, hasBest }) {
  const prefersReducedMotion = useReducedMotion();
  const targetRotateX = useMotionValue(0);
  const targetRotateY = useMotionValue(0);
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);
  const rotateX = useSpring(targetRotateX, springConfig);
  const rotateY = useSpring(targetRotateY, springConfig);
  const highlightX = useTransform(useSpring(pointerX, springConfig), (value) => `${value}%`);
  const highlightY = useTransform(useSpring(pointerY, springConfig), (value) => `${value}%`);

  useEffect(() => {
    if (!prefersReducedMotion) return;
    targetRotateX.set(0);
    targetRotateY.set(0);
    pointerX.set(50);
    pointerY.set(50);
  }, [pointerX, pointerY, prefersReducedMotion, targetRotateX, targetRotateY]);

  const handlePointerMove = (event) => {
    if (prefersReducedMotion || event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
    const tiltX = (x - 0.5) * 2;
    const tiltY = (0.5 - y) * 2;
    const tiltLength = Math.hypot(tiltX, tiltY);
    const tiltScale = Math.min(1, 1 / tiltLength);

    targetRotateX.set(tiltY * 8 * tiltScale);
    targetRotateY.set(tiltX * 8 * tiltScale);
    pointerX.set(x * 100);
    pointerY.set(y * 100);
  };

  const resetPointer = () => {
    targetRotateX.set(0);
    targetRotateY.set(0);
    pointerX.set(50);
    pointerY.set(50);
  };

  const Icon = item.icon;

  return (
    <MotionLink
      to={item.path}
      className={styles.card}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      onPointerCancel={resetPointer}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
        "--highlight-x": highlightX,
        "--highlight-y": highlightY,
      }}
    >
      <span className={styles.icon}>
        <Icon weight="light" aria-hidden="true" />
      </span>
      <h3>{item.title}</h3>
      <p>{item.desc}</p>
      <div className={`${styles.best} ${hasBest ? styles.hasBest : ""}`}>
        {hasBest ? (
          <>
            <span className={styles.bestLabel}>Personal Best</span>
            <strong>{formatBestScore(item.key, best)}</strong>
          </>
        ) : (
          <span className={styles.noBest}>No record yet — play now</span>
        )}
      </div>
    </MotionLink>
  );
}

function Tests() {
  const [scores, setScores] = useState(() => getScores());

  useEffect(() => {
    const refresh = () => setScores(getScores());
    window.addEventListener("brainforge:score", refresh);
    window.addEventListener("brainforge:cleared", refresh);
    return () => {
      window.removeEventListener("brainforge:score", refresh);
      window.removeEventListener("brainforge:cleared", refresh);
    };
  }, []);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.badge}>All Performance Tests</p>
        <h1>Choose Your Challenge</h1>
        <p>
          Train speed, precision, memory and focus with benchmark-grade games.
        </p>
      </section>

      <section className={styles.grid}>
        {TESTS_LIST.map((item) => {
          const best = scores[item.key];
          const hasBest = best != null;

          return (
            <TestCard
              key={item.key}
              item={item}
              best={best}
              hasBest={hasBest}
            />
          );
        })}
      </section>
    </div>
  );
}

export default Tests;
