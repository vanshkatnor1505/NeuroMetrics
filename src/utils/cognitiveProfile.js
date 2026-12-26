import { GAMES } from "./gameConfig";

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

const normalize = (gameKey, value) => {
  if (value == null) return 0;

  switch (gameKey) {
    case "reactionTime":
      return clamp(((600 - value) / 500) * 100, 0, 100);
    case "typingWpm":
      return clamp((value / 120) * 100, 0, 100);
    case "aimTrainer":
      return clamp((value / 50) * 100, 0, 100);
    case "numberMemory":
      return clamp((value / 15) * 100, 0, 100);
    case "verbalMemory":
      return clamp((value / 80) * 100, 0, 100);
    case "sequenceMemory":
      return clamp((value / 40) * 100, 0, 100);
    case "visualMemory":
      return clamp((value / 40) * 100, 0, 100);
    case "chimpTest":
      return clamp((value / 18) * 100, 0, 100);
    case "memoryTiles":
      return clamp((value / 25) * 100, 0, 100);
    case "mathSpeed":
      return clamp((value / 80) * 100, 0, 100);
    default:
      return 0;
  }
};

export const getScorePercentileEstimate = (gameKey, value) =>
  clamp(Math.round(normalize(gameKey, value)), 1, 99);

const avg = (values) => {
  const valid = values.filter((v) => v > 0);
  if (!valid.length) return 0;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
};

export const COGNITIVE_AXES = [
  { key: "reaction", label: "Reaction", color: "#5b7cff" },
  { key: "speed", label: "Speed", color: "#5b7cff" },
  { key: "precision", label: "Precision", color: "#5b7cff" },
  { key: "memory", label: "Memory", color: "#5b7cff" },
  { key: "verbal", label: "Verbal", color: "#5b7cff" },
  { key: "spatial", label: "Spatial", color: "#5b7cff" },
];

export const getCognitiveProfile = (scores = {}) => {
  const byGame = {};
  for (const [key] of Object.entries(GAMES)) {
    byGame[key] = normalize(key, scores[key]);
  }

  const profile = {
    reaction: byGame.reactionTime,
    speed: avg([byGame.typingWpm, byGame.mathSpeed]),
    precision: byGame.aimTrainer,
    memory: avg([byGame.numberMemory, byGame.sequenceMemory, byGame.visualMemory]),
    verbal: byGame.verbalMemory,
    spatial: avg([byGame.chimpTest, byGame.memoryTiles]),
  };

  const values = COGNITIVE_AXES.map((axis) => profile[axis.key] || 0);
  const overall = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;

  return { profile, values, overall };
};

export const getAccuracyTrend = (gameStats) => {
  if (!gameStats?.accuracyHistory?.length) return null;
  const recent = gameStats.accuracyHistory.slice(-5);
  const older = gameStats.accuracyHistory.slice(-10, -5);
  if (!older.length) return { direction: "stable", delta: 0 };
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
  const delta = Math.round(recentAvg - olderAvg);
  return {
    direction: delta > 2 ? "up" : delta < -2 ? "down" : "stable",
    delta,
    recentAvg: Math.round(recentAvg),
  };
};
