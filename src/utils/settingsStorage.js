const SETTINGS_KEY = "brainforge_settings";

const defaultSettings = {
  soundEnabled: true,
  difficulty: "normal",
};

export const getSettings = () => {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? { ...defaultSettings, ...JSON.parse(data) } : { ...defaultSettings };
  } catch {
    return { ...defaultSettings };
  }
};

export const saveSettings = (partial) => {
  const next = { ...getSettings(), ...partial };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("brainforge:settings", { detail: next }));
  return next;
};

export const playSound = (type = "success") => {
  if (!getSettings().soundEnabled) return;

  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const freqs = { success: 880, error: 220, achievement: 660 };
    osc.frequency.value = freqs[type] || 440;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  } catch {
    /* audio unavailable */
  }
};
