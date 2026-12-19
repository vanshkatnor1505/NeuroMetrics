import { useEffect, useState } from "react";
import { getSettings, saveSettings, playSound } from "../../utils/settingsStorage";
import { clearAllData } from "../../utils/scoreStorage";
import { ACHIEVEMENTS, getUnlockedAchievements } from "../../utils/achievements";
import { useToast } from "../../components/Toast/useToast";
import styles from "./Settings.module.css";

function Settings() {
  const [settings, setSettings] = useState(getSettings);
  const [unlocked, setUnlocked] = useState(getUnlockedAchievements);
  const { showToast } = useToast();

  useEffect(() => {
    const handler = (e) => setSettings(e.detail);
    window.addEventListener("brainforge:settings", handler);
    return () => window.removeEventListener("brainforge:settings", handler);
  }, []);

  const update = (partial) => {
    const next = saveSettings(partial);
    setSettings(next);
    showToast("Settings saved", "info");
  };

  const handleSoundToggle = () => {
    const next = !settings.soundEnabled;
    update({ soundEnabled: next });
    if (next) playSound("success");
  };

  const handleClearData = () => {
    if (window.confirm("Clear all scores, stats, and achievements? This cannot be undone.")) {
      clearAllData();
      setUnlocked([]);
      showToast("All data cleared", "info");
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.badge}>Configuration</p>
        <h1>Settings</h1>
        <p>Customize your BrainForge experience</p>
      </section>

      <section className={styles.section}>
        <h2>Preferences</h2>

        <div className={styles.row}>
          <div>
            <h3>Sound Effects</h3>
            <p>Play audio feedback on scores and achievements</p>
          </div>
          <button
            type="button"
            className={`${styles.toggle} ${settings.soundEnabled ? styles.on : ""}`}
            onClick={handleSoundToggle}
            aria-pressed={settings.soundEnabled}
          >
            <span className={styles.knob} />
          </button>
        </div>

        <div className={styles.row}>
          <div>
            <h3>Difficulty</h3>
            <p>Default challenge intensity for supported tests</p>
          </div>
          <div className={styles.difficultyGroup}>
            {["easy", "normal", "hard"].map((level) => (
              <button
                key={level}
                type="button"
                className={`${styles.diffBtn} ${settings.difficulty === level ? styles.active : ""}`}
                onClick={() => update({ difficulty: level })}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Achievements</h2>
        <div className={styles.achievements}>
          {ACHIEVEMENTS.map((a) => (
            <div
              key={a.id}
              className={`${styles.achievement} ${unlocked.includes(a.id) ? styles.unlocked : ""}`}
            >
              <span className={styles.achIcon}>
                {unlocked.includes(a.id) ? "🏆" : "🔒"}
              </span>
              <div>
                <h4>{a.label}</h4>
                <p>{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>Data</h2>
        <button type="button" className={styles.danger} onClick={handleClearData}>
          Clear All Progress
        </button>
      </section>
    </div>
  );
}

export default Settings;
