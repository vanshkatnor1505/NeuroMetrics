import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Fire,
  Hexagon,
  TrendDown,
  TrendUp,
} from "@phosphor-icons/react";
import { getScores, getStats } from "../../utils/scoreStorage";
import { getRank } from "../../utils/rankSystem";
import { getProgress, getLevelProgress } from "../../utils/progressSystem";
import { getCognitiveProfile, COGNITIVE_AXES, getAccuracyTrend } from "../../utils/cognitiveProfile";
import { TESTS_LIST, formatBestScore } from "../../utils/gameConfig";
import DailyChallenge from "../../components/DailyChallenge/DailyChallenge";
import RadarChart from "../../components/RadarChart/RadarChart";
import styles from "./Leaderboard.module.css";

function Leaderboard() {
  const [scores, setScores] = useState(() => getScores() || {});
  const [stats, setStats] = useState(
    () => getStats() || { sessionCount: 0, games: {} }
  );
  const [progress, setProgress] = useState(
    () => getProgress() || { xp: 0, streak: 0 }
  );

  useEffect(() => {
    const onUpdate = () => {
      setScores(getScores() || {});
      setStats(getStats() || { sessionCount: 0, games: {} });
      setProgress(getProgress() || { xp: 0, streak: 0 });
    };
    window.addEventListener("brainforge:score", onUpdate);
    window.addEventListener("brainforge:cleared", onUpdate);
    window.addEventListener("brainforge:progress", onUpdate);
    return () => {
      window.removeEventListener("brainforge:score", onUpdate);
      window.removeEventListener("brainforge:cleared", onUpdate);
      window.removeEventListener("brainforge:progress", onUpdate);
    };
  }, []);

  const rank = getRank(scores || {});
  const levelData = getLevelProgress(progress.xp);
  const cognitive = useMemo(() => getCognitiveProfile(scores), [scores]);

  return (
    <div className={styles.page}>
      <h1>Performance Profile</h1>

      <DailyChallenge />

      <motion.div
        className={`${styles.rankCard} ${styles[rank.className]}`}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
      >
        <div className={styles.rankBadge}>
          <motion.span
            className={styles.badgeGlow}
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
          <span className={styles.badgeInner}>
            <Hexagon weight="light" aria-hidden="true" />
          </span>
        </div>
        <p>Your Rank</p>
        <motion.h2
          key={rank.name}
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35 }}
        >
          {rank.name}
        </motion.h2>
        <span>{rank.points} Power Points</span>
      </motion.div>

      <div className={styles.xpSection}>
        <div className={styles.xpHeader}>
          <span>Level {levelData.level}</span>
          <span>{levelData.xpToNext} XP to Level {levelData.level + 1}</span>
        </div>
        <div className={styles.xpBar}>
          <motion.div
            className={styles.xpFill}
            initial={{ width: 0 }}
            animate={{ width: `${levelData.progress}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className={styles.progressCard}>
        <div>
          <p>Brain Level</p>
          <h3>{levelData.level}</h3>
        </div>
        <div>
          <p>Total XP</p>
          <h3>{progress.xp}</h3>
        </div>
        <div>
          <p>Streak</p>
          <h3 className={styles.streakValue}>
            {progress.streak}
            <Fire weight="light" aria-hidden="true" />
          </h3>
        </div>
        <div>
          <p>Sessions</p>
          <h3>{stats.sessionCount}</h3>
        </div>
        <div>
          <p>Cognitive Score</p>
          <h3>{cognitive.overall}%</h3>
        </div>
      </div>

      <section className={styles.radarSection}>
        <h2>Cognitive Radar</h2>
        <RadarChart values={cognitive.values} />
        <div className={styles.axisGrid}>
          {COGNITIVE_AXES.map((axis, i) => (
            <div key={axis.key} className={styles.axisItem}>
              <span style={{ color: axis.color }}>{axis.label}</span>
              <strong>{Math.round(cognitive.values[i])}%</strong>
            </div>
          ))}
        </div>
      </section>

      <div className={styles.grid}>
        {TESTS_LIST.map((game) => {
          const gameStats = stats.games?.[game.key];
          const trend = getAccuracyTrend(gameStats);
          const attempts = gameStats?.attempts ?? 0;
          const Icon = game.icon;

          return (
            <div key={game.key} className={styles.card}>
              <span className={styles.gameLabel}>
                <Icon weight="light" aria-hidden="true" />
                {game.title}
              </span>
              <h3>{formatBestScore(game.key, scores[game.key]) ?? "--"}</h3>
              <div className={styles.meta}>
                <small>{attempts} attempts</small>
                {trend && (
                  <small className={styles[trend.direction]}>
                    Accuracy {trend.recentAvg}%
                    {trend.direction === "up" && (
                      <TrendUp weight="light" aria-hidden="true" />
                    )}
                    {trend.direction === "down" && (
                      <TrendDown weight="light" aria-hidden="true" />
                    )}
                  </small>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Leaderboard;
