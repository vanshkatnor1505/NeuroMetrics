import { useEffect, useState } from "react";
import { getSettings, saveSettings } from "../../utils/settingsStorage";
import { clearAllData } from "../../utils/scoreStorage";
import { ACHIEVEMENTS, getUnlockedAchievements } from "../../utils/achievements";
import { useToast } from "../../components/Toast/useToast";
import { LockKey, Trophy } from "@phosphor-icons/react";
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

  const update = (partial, notify = true) => {
    const next = saveSettings(partial);
    setSettings(next);
    if (notify) showToast("Settings saved", "info");
  };

  const handleToggle = (setting) => {
    update({ [setting]: !settings[setting] });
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
            <h3>Master volume</h3>
            <p>Set the overall sound level</p>
          </div>
          <label className={styles.volumeControl}>
            <span className={styles.volumeValue}>
              {Math.round(settings.masterVolume * 100)}%
            </span>
            <input
              className={styles.volumeSlider}
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={settings.masterVolume}
              onChange={(event) =>
                update({ masterVolume: Number(event.target.value) }, false)
              }
              aria-label="Master volume"
            />
          </label>
        </div>

        <div className={styles.row}>
          <div>
            <h3>UI sounds</h3>
            <p>Button clicks and interface feedback</p>
          </div>
          <button
            type="button"
            className={`${styles.toggle} ${settings.uiSoundsEnabled ? styles.on : ""}`}
            onClick={() => handleToggle("uiSoundsEnabled")}
            aria-label="Toggle UI sounds"
            aria-pressed={settings.uiSoundsEnabled}
          >
            <span className={styles.knob} />
          </button>
        </div>

        <div className={styles.row}>
          <div>
            <h3>Game sounds</h3>
            <p>Gameplay, memory notes, and results</p>
          </div>
          <button
            type="button"
            className={`${styles.toggle} ${settings.gameSoundsEnabled ? styles.on : ""}`}
            onClick={() => handleToggle("gameSoundsEnabled")}
            aria-label="Toggle game sounds"
            aria-pressed={settings.gameSoundsEnabled}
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
          {ACHIEVEMENTS.map((a) => {
            const isUnlocked = unlocked.includes(a.id);
            const Icon = isUnlocked ? Trophy : LockKey;

            return (
              <div
                key={a.id}
                className={`${styles.achievement} ${isUnlocked ? styles.unlocked : ""}`}
              >
                <span className={styles.achIcon}>
                  <Icon weight="light" aria-hidden="true" />
                </span>
                <div>
                  <h4>{a.label}</h4>
                  <p>{a.desc}</p>
                </div>
              </div>
            );
          })}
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
