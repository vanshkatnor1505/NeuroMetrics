const XP_KEY = "brainforge_xp";
const STREAK_KEY = "brainforge_streak";
const LAST_PLAY_KEY = "brainforge_last_play";

export const getProgress = () => {
  return {
    xp: Number(localStorage.getItem(XP_KEY)) || 0,
    streak: Number(localStorage.getItem(STREAK_KEY)) || 0,
    lastPlayed: localStorage.getItem(LAST_PLAY_KEY) || null,
  };
};

// XP system with a streak multiplier.
export const addXP = (baseXP) => {
  const data = getProgress();

  const today = new Date().toDateString();
  const last = data.lastPlayed;

  let streak = data.streak;

  if (last !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (last === yesterday.toDateString()) {
      streak += 1; // continue streak
    } else {
      streak = 1; // reset streak
    }
  }

  const multiplier = 1 + Math.min(streak * 0.1, 2); // max 3x total
  const finalXP = Math.floor(baseXP * multiplier);

  const xp = data.xp + finalXP;

  localStorage.setItem(XP_KEY, xp);
  localStorage.setItem(STREAK_KEY, streak);
  localStorage.setItem(LAST_PLAY_KEY, today);

  const progress = { xp, streak, gained: finalXP };
  window.dispatchEvent(new CustomEvent("brainforge:progress", { detail: progress }));
  return progress;
};

// Exponential level system.
export const getLevel = (xp) => {
  return Math.floor(0.1 * Math.sqrt(xp));
};

export const getXPForNextLevel = (level) => {
  return Math.pow((level + 1) / 0.1, 2);
};

export const getXPForLevel = (level) => {
  if (level <= 0) return 0;
  return Math.pow(level / 0.1, 2);
};

export const getLevelProgress = (xp) => {
  const level = getLevel(xp);
  const currentLevelXP = getXPForLevel(level);
  const nextLevelXP = getXPForNextLevel(level);
  const range = nextLevelXP - currentLevelXP;
  const progress = range > 0 ? ((xp - currentLevelXP) / range) * 100 : 0;

  return {
    level,
    xp,
    currentLevelXP: Math.floor(currentLevelXP),
    nextLevelXP: Math.floor(nextLevelXP),
    progress: Math.min(Math.max(progress, 0), 100),
    xpToNext: Math.max(Math.floor(nextLevelXP - xp), 0),
  };
};