import styles from "./GameHud.module.css";

function GameHud({ metrics }) {
  return (
    <div className={styles.hud} role="group" aria-label="Game status">
      {metrics.map((metric) => (
        <div className={styles.metric} key={metric.label}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
        </div>
      ))}
    </div>
  );
}

export default GameHud;
