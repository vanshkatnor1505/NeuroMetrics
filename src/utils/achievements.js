import { GAMES } from "./gameConfig";

export const ACHIEVEMENTS = [
  { id: "first_attempt", label: "First Steps", desc: "Complete your first test attempt", check: (stats) => stats.sessionCount >= 1 },
  { id: "five_sessions", label: "Regular Trainer", desc: "Play 5 sessions", check: (stats) => stats.sessionCount >= 5 },
  { id: "ten_sessions", label: "Dedicated Mind", desc: "Play 10 sessions", check: (stats) => stats.sessionCount >= 10 },
  { id: "all_games", label: "Full Spectrum", desc: "Attempt every benchmark", check: (stats) =>
    Object.keys(GAMES).every((g) => (stats.games[g]?.attempts || 0) > 0) },
  { id: "reaction_elite", label: "Lightning Reflex", desc: "Reaction under 250ms", check: (_, scores) => scores.reactionTime != null && scores.reactionTime < 250 },
  { id: "typing_pro", label: "Keyboard Warrior", desc: "Type 80+ WPM", check: (_, scores) => scores.typingWpm != null && scores.typingWpm >= 80 },
  { id: "streak_3", label: "On Fire", desc: "3-day streak", check: (stats) => stats.streak >= 3 },
  { id: "streak_7", label: "Unstoppable", desc: "7-day streak", check: (stats) => stats.streak >= 7 },
];

const UNLOCKED_KEY = "brainforge_achievements";

export const getUnlockedAchievements = () => {
  try {
    const data = localStorage.getItem(UNLOCKED_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const checkAchievements = (stats, scores, progress) => {
  const unlocked = getUnlockedAchievements();
  const mergedStats = { ...stats, streak: progress?.streak ?? stats.streak ?? 0 };
  const newlyUnlocked = [];

  for (const achievement of ACHIEVEMENTS) {
    if (unlocked.includes(achievement.id)) continue;
    if (achievement.check(mergedStats, scores)) {
      newlyUnlocked.push(achievement);
      unlocked.push(achievement.id);
    }
  }

  if (newlyUnlocked.length) {
    localStorage.setItem(UNLOCKED_KEY, JSON.stringify(unlocked));
  }

  return newlyUnlocked;
};
