import { GAMES } from "./gameConfig";
import { checkAchievements } from "./achievements";
import { getProgress } from "./progressSystem";
import { playSound } from "./settingsStorage";

const STORAGE_KEY = "brainforge_scores";
const STATS_KEY = "brainforge_stats";
const HISTORY_LIMIT = 30;

const defaultScores = Object.fromEntries(
  Object.keys(GAMES).map((key) => [key, null])
);

const defaultGameStats = () => ({
  attempts: 0,
  history: [],
  accuracyHistory: [],
});

const defaultStats = () => ({
  sessionCount: 0,
  games: Object.fromEntries(
    Object.keys(GAMES).map((key) => [key, defaultGameStats()])
  ),
});

export const getScores = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? { ...defaultScores, ...JSON.parse(data) } : { ...defaultScores };
  } catch {
    return { ...defaultScores };
  }
};

export const getStats = () => {
  try {
    const data = localStorage.getItem(STATS_KEY);
    if (!data) return defaultStats();
    const parsed = JSON.parse(data);
    return {
      ...defaultStats(),
      ...parsed,
      games: { ...defaultStats().games, ...parsed.games },
    };
  } catch {
    return defaultStats();
  }
};

const saveScores = (data) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const saveStats = (data) => {
  localStorage.setItem(STATS_KEY, JSON.stringify(data));
};

const emit = (type, detail) => {
  window.dispatchEvent(new CustomEvent(`brainforge:${type}`, { detail }));
};

const isBetter = (game, current, value) => {
  const lowerIsBetter = GAMES[game]?.lowerIsBetter ?? false;
  if (current === null || current === undefined) return true;
  return lowerIsBetter ? value < current : value > current;
};

/**
 * Single entry point for all games.
 * @param {string} game - Game key from GAMES
 * @param {number} value - Score value
 * @param {{ accuracy?: number, isSession?: boolean }} options
 */
export const submitScore = (game, value, options = {}) => {
  if (!(game in GAMES)) {
    console.warn("Unknown game:", game);
    return { isNewBest: false };
  }

  const { accuracy, isSession = true } =
    typeof options === "string"
      ? { accuracy: undefined, isSession: true }
      : options;

  const scores = getScores();
  const stats = getStats();
  const current = scores[game];
  const gameStats = stats.games[game] || defaultGameStats();

  gameStats.attempts += 1;
  gameStats.history = [
    { value, accuracy: accuracy ?? null, ts: Date.now() },
    ...gameStats.history,
  ].slice(0, HISTORY_LIMIT);

  if (accuracy != null) {
    gameStats.accuracyHistory = [
      ...gameStats.accuracyHistory,
      accuracy,
    ].slice(-HISTORY_LIMIT);
  }

  stats.games[game] = gameStats;
  if (isSession) stats.sessionCount += 1;

  const isNewBest = isBetter(game, current, value);

  if (isNewBest) {
    scores[game] = value;
    saveScores(scores);
    playSound("success");
  }

  saveStats(stats);

  emit("score", { game, value, isNewBest, scores, stats });

  const progress = getProgress();
  const newAchievements = checkAchievements(stats, scores, progress);
  for (const achievement of newAchievements) {
    playSound("achievement");
    emit("achievement", achievement);
  }

  return { isNewBest, stats, scores };
};

export const getGameStats = (game) => {
  const stats = getStats();
  return stats.games[game] || defaultGameStats();
};

export const getPersonalBest = (game) => getScores()[game];

export const clearAllData = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(STATS_KEY);
  localStorage.removeItem("brainforge_xp");
  localStorage.removeItem("brainforge_streak");
  localStorage.removeItem("brainforge_last_play");
  localStorage.removeItem("brainforge_achievements");
  emit("cleared");
};
