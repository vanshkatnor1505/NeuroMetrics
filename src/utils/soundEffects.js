import { useCallback, useEffect, useMemo, useRef } from "react";
import { Howl, Howler } from "howler";
import { getSettings } from "./settingsStorage";

const UI_VOLUME = 0.4;
const GAME_VOLUME = 0.6;
const MAX_STREAK = 5;

const SOUND_SPRITE = {
  buttonClick: [0, 100],
  gameStart: [140, 148],
  uiSuccess: [328, 290],
  uiError: [658, 165],
  gameCorrect: [862, 320],
  gameWrong: [1222, 340],
  countdownTick: [1602, 23],
  noteC: [1665, 240],
  noteD: [1945, 240],
  noteE: [2225, 240],
  noteG: [2505, 240],
  noteA: [2785, 240],
  countdownGo: [3065, 280],
  levelUp: [3385, 474],
  personalBest: [3899, 720],
};

let sprite;

if (typeof window !== "undefined") {
  window.addEventListener("brainforge:settings", (event) => {
    Howler.volume(event.detail.masterVolume);
  });
}

const getSoundSprite = () => {
  if (!sprite) {
    sprite = new Howl({
      src: ["/audio/neuro-sfx.wav"],
      format: ["wav"],
      sprite: SOUND_SPRITE,
      onloaderror: (_id, error) => {
        console.error("Failed to load the sound sprite:", error);
      },
      onplayerror: (_id, error) => {
        console.error("Failed to play a sound sprite segment:", error);
      },
    });
  }
  return sprite;
};

const pitchForStreak = (streak) => 2 ** (streak / 12);

export const useSoundEffects = () => {
  const streakRef = useRef(0);
  const timeoutIdsRef = useRef(new Set());

  const play = useCallback((name, category, options = {}) => {
    const settings = getSettings();
    const enabled = category === "ui"
      ? settings.uiSoundsEnabled
      : settings.gameSoundsEnabled;

    if (!enabled) return;

    Howler.volume(settings.masterVolume);

    const sound = getSoundSprite();
    const id = sound.play(name);
    sound.volume(category === "ui" ? UI_VOLUME : GAME_VOLUME, id);

    if (options.rate !== undefined) sound.rate(options.rate, id);
    if (options.pan !== undefined && Howler.usingWebAudio) {
      sound.stereo(options.pan, id);
    }
  }, []);

  const playCountdown = useCallback((count = 3) => {
    const delay = 250;
    const tickCount = Math.max(0, Math.floor(count));

    for (let index = 0; index < tickCount; index += 1) {
      const timeoutId = window.setTimeout(() => {
        timeoutIdsRef.current.delete(timeoutId);
        play("countdownTick", "game");
      }, index * delay);
      timeoutIdsRef.current.add(timeoutId);
    }

    const goTimeoutId = window.setTimeout(() => {
      timeoutIdsRef.current.delete(goTimeoutId);
      play("countdownGo", "game");
    }, tickCount * delay);
    timeoutIdsRef.current.add(goTimeoutId);
  }, [play]);

  useEffect(() => () => {
    timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    timeoutIdsRef.current.clear();
  }, []);

  return useMemo(() => ({
    ui: {
      click: () => play("buttonClick", "ui"),
      success: () => play("uiSuccess", "ui"),
      error: () => play("uiError", "ui"),
      warning: () => play("uiError", "ui"),
    },
    game: {
      start: () => {
        streakRef.current = 0;
        play("gameStart", "game");
      },
      correct: () => {
        const rate = pitchForStreak(streakRef.current);
        streakRef.current = Math.min(streakRef.current + 1, MAX_STREAK);
        play("gameCorrect", "game", { rate });
      },
      incorrect: () => {
        streakRef.current = 0;
        play("gameWrong", "game");
      },
      levelUp: () => play("levelUp", "game"),
      combo: () => play("gameCorrect", "game"),
      countdown: playCountdown,
      complete: () => play("uiSuccess", "game"),
      fail: () => {
        streakRef.current = 0;
        play("gameWrong", "game");
      },
    },
    achievement: {
      unlock: () => play("levelUp", "game"),
      personalBest: () => play("personalBest", "game"),
      dailyChallenge: () => play("levelUp", "game"),
      streak: () => play("levelUp", "game"),
    },
    tile: {
      activate: (index, columns = 4) => {
        const notes = ["noteC", "noteD", "noteE", "noteG", "noteA"];
        const tileIndex = Math.max(0, Math.floor(index));
        const columnCount = Math.max(1, Math.floor(columns));
        const column = tileIndex % columnCount;
        const pan = columnCount > 1 ? (column / (columnCount - 1)) * 2 - 1 : 0;

        play(notes[tileIndex % notes.length], "game", {
          rate: pitchForStreak(streakRef.current),
          pan,
        });
      },
      clear: () => play("gameCorrect", "game"),
    },
    timer: {
      tick: () => play("countdownTick", "game"),
      warning: () => play("gameWrong", "game"),
      finalSecond: () => play("countdownGo", "game"),
    },
  }), [play, playCountdown]);
};

export default useSoundEffects;
