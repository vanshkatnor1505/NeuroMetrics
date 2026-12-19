import styles from "./Home.module.css";
import { Link } from "react-router-dom";

const tests = [
  {
    title: "Reaction Time",
    desc: "Measure how fast you react to visual changes.",
    icon: "⚡",
  },
  {
    title: "Typing Speed",
    desc: "Test your WPM and typing accuracy.",
    icon: "⌨️",
  },
  {
    title: "Aim Trainer",
    desc: "Improve mouse precision and click speed.",
    icon: "🎯",
  },
  {
    title: "Memory Test",
    desc: "Challenge your short-term memory skills.",
    icon: "🧠",
  },
];

function Home() {
  return (
    <div className={styles.page}>
      {/* HERO */}
      <section className={styles.hero}>
        <p className={styles.badge}>#1 Brain Performance Platform</p>

        <h1 className={styles.title}>
          Test Your Speed. <br />
          Train Your Mind.
        </h1>

        <p className={styles.subtitle}>
          Reaction time, memory, typing, focus and precision tests built for
          people who want to improve.
        </p>

        <div className={styles.actions}>
          <Link to="/tests" className={styles.primaryBtn}>
            Start Testing
          </Link>

          <Link to="/leaderboard" className={styles.secondaryBtn}>
            View Rankings
          </Link>
        </div>

        <div className={styles.stats}>
          <div>
            <h3>250K+</h3>
            <span>Tests Completed</span>
          </div>

          <div>
            <h3>180ms</h3>
            <span>Top Reaction</span>
          </div>

          <div>
            <h3>40K+</h3>
            <span>Players</span>
          </div>
        </div>
      </section>

      {/* TESTS */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Popular Challenges</h2>

        <div className={styles.grid}>
          {tests.map((item, index) => (
            <div key={index} className={styles.card}>
              <span className={styles.icon}>{item.icon}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;