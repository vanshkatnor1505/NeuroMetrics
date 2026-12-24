import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "@phosphor-icons/react";
import brainParticlesImage from "../../assets/brain-particles.svg";
import DailyChallenge from "../../components/DailyChallenge/DailyChallenge";
import RadarChart from "../../components/RadarChart/RadarChart";
import { getProgress } from "../../utils/progressSystem";
import { getRank } from "../../utils/rankSystem";
import { getScores } from "../../utils/scoreStorage";
import { getCognitiveProfile } from "../../utils/cognitiveProfile";
import styles from "./Home.module.css";

const HeroBrain3D = lazy(() => import("../../components/HeroBrain3D/HeroBrain3D"));

function Home() {
  const [scores, setScores] = useState(getScores);
  const [progress, setProgress] = useState(getProgress);
  const [showThreeDimensionalBrain, setShowThreeDimensionalBrain] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(min-width: 769px) and (prefers-reduced-motion: no-preference)"
    );
    const updateBrainMode = () => setShowThreeDimensionalBrain(motionPreference.matches);

    updateBrainMode();
    motionPreference.addEventListener("change", updateBrainMode);

    return () => motionPreference.removeEventListener("change", updateBrainMode);
  }, []);

  useEffect(() => {
    const updateDashboard = () => {
      setScores(getScores());
      setProgress(getProgress());
    };

    window.addEventListener("brainforge:score", updateDashboard);
    window.addEventListener("brainforge:cleared", updateDashboard);
    window.addEventListener("brainforge:progress", updateDashboard);
    return () => {
      window.removeEventListener("brainforge:score", updateDashboard);
      window.removeEventListener("brainforge:cleared", updateDashboard);
      window.removeEventListener("brainforge:progress", updateDashboard);
    };
  }, []);

  const rank = getRank(scores);
  const cognitive = getCognitiveProfile(scores);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <h1 className={styles.title}>Measure how your mind performs.</h1>
          <p className={styles.subtitle}>
            Benchmark your focus, memory, speed, and precision with short,
            science-inspired challenges.
          </p>
          <div className={styles.actions}>
            <Link to="/tests" className={styles.primaryBtn}>
              Explore tests
            </Link>
            <Link to="/leaderboard" className={styles.secondaryBtn}>
              View your profile <ArrowUpRight weight="light" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className={styles.brainVisual} aria-hidden="true">
          {showThreeDimensionalBrain ? (
            <Suspense
              fallback={
                <img
                  className={styles.brainStatic}
                  src={brainParticlesImage}
                  alt=""
                />
              }
            >
              <HeroBrain3D />
            </Suspense>
          ) : (
            <img className={styles.brainStatic} src={brainParticlesImage} alt="" />
          )}
        </div>
      </section>

      <section className={styles.bento} aria-label="Your cognitive dashboard">
        <DailyChallenge className={styles.challengeCard} />

        <article className={`${styles.widget} ${styles.streakCard}`}>
          <span className={styles.widgetLabel}>Current streak</span>
          <strong className={styles.widgetValue}>{progress.streak}</strong>
          <span className={styles.widgetNote}>days in a row</span>
        </article>

        <Link
          to="/leaderboard"
          className={`${styles.widget} ${styles.rankCard}`}
          aria-label={`View profile, ${rank.name} rank`}
        >
          <span className={styles.widgetLabel}>Your rank</span>
          <strong className={styles.widgetValue}>{rank.name}</strong>
          <span className={styles.widgetNote}>View profile</span>
        </Link>

        <article className={`${styles.widget} ${styles.radarCard}`}>
          <div className={styles.radarHeading}>
            <span className={styles.widgetLabel}>Cognitive radar</span>
            <span className={styles.overall}>{cognitive.overall}% overall</span>
          </div>
          <RadarChart values={cognitive.values} size={260} />
        </article>
      </section>
    </div>
  );
}

export default Home;