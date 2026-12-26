const SETTINGS_KEY = "brainforge_settings";

const defaultSettings = {
  masterVolume: 0.7,
  uiSoundsEnabled: true,
  gameSoundsEnabled: true,
  difficulty: "normal",
};

export const getSettings = () => {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) return { ...defaultSettings };

    const parsed = JSON.parse(data);
    const stored = parsed && typeof parsed === "object" ? parsed : {};
    const legacySoundEnabled = typeof stored.soundEnabled === "boolean"
      ? stored.soundEnabled
      : true;
    const storedVolume = Number(stored.masterVolume ?? defaultSettings.masterVolume);

    return {
      ...defaultSettings,
      ...stored,
      masterVolume: Number.isFinite(storedVolume)
        ? Math.min(1, Math.max(0, storedVolume))
        : defaultSettings.masterVolume,
      uiSoundsEnabled: typeof stored.uiSoundsEnabled === "boolean"
        ? stored.uiSoundsEnabled
        : legacySoundEnabled,
      gameSoundsEnabled: typeof stored.gameSoundsEnabled === "boolean"
        ? stored.gameSoundsEnabled
        : legacySoundEnabled,
    };
  } catch {
    return { ...defaultSettings };
  }
};

export const saveSettings = (partial) => {
  const next = {
    ...getSettings(),
    ...partial,
  };
  const requestedVolume = Number(next.masterVolume);
  next.masterVolume = Number.isFinite(requestedVolume)
    ? Math.min(1, Math.max(0, requestedVolume))
    : defaultSettings.masterVolume;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("brainforge:settings", { detail: next }));
  return next;
};
