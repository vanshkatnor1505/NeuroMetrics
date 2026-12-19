import { useRef, useCallback } from "react";
import { useSound } from "../hooks/useSound";
import { getSettings } from "./settingsStorage";

/**
 * Professional Low-Profile Sound FX Manager
 *
 * Designed for:
 * - Mobile-friendly audio
 * - Softer UX sounds
 * - Reduced listener fatigue
 * - Premium casual-game feel
 * - Better long-session comfort
 */

const SOUND_COOLDOWNS = {
  click: 70,
  hover: 35,
  success: 250,
  error: 350,
  warning: 220,
  correct: 100,
  incorrect: 220,
  tick: 50,
};

export const useSoundEffects = () => {
  const { playBeep, playPattern } = useSound();

  const soundTimestamps = useRef({});

  /**
   * Prevent overlap spam
   */
  const canPlay = useCallback((key) => {
    if (!getSettings().soundEnabled) return false;

    const now = performance.now();
    const lastPlayed = soundTimestamps.current[key] || 0;
    const cooldown = SOUND_COOLDOWNS[key] || 0;

    if (now - lastPlayed < cooldown) {
      return false;
    }

    soundTimestamps.current[key] = now;

    return true;
  }, []);

  /**
   * Tiny pitch variation
   * Makes sounds feel less robotic
   */
  const humanizeFrequency = (freq, variation = 4) => {
    return freq + (Math.random() * variation * 2 - variation);
  };

  /**
   * Safe beep helper
   */
  const safeBeep = (
    key,
    frequency,
    duration,
    volume = 0.02,
    variation = 3,
  ) => {
    if (!canPlay(key)) return;

    playBeep(
      humanizeFrequency(frequency, variation),
      duration,
      volume,
    );
  };

  /**
   * Melody helper
   */
  const playMelody = (key, notes, volume = 0.035) => {
    if (!canPlay(key)) return;

    playPattern(
      notes.map((note) => ({
        ...note,
        frequency: note.frequency
          ? humanizeFrequency(note.frequency, 2)
          : undefined,
      })),
      volume,
    );
  };

  return {
    /**
     * -------------------------
     * UI SOUNDS
     * -------------------------
     */
    ui: {
      click: () => {
        safeBeep("click", 520, 35, 0.01);
      },

      hover: () => {
        safeBeep("hover", 650, 18, 0.004);
      },

      success: () => {
        playMelody(
          "success",
          [
            { frequency: 440, duration: 60 },
            { frequency: 554, duration: 70 },
            { frequency: 659, duration: 100 },
          ],
          0.03,
        );
      },

      error: () => {
        playMelody(
          "error",
          [
            { frequency: 280, duration: 80 },
            { frequency: 220, duration: 140 },
          ],
          0.03,
        );
      },

      warning: () => {
        playMelody(
          "warning",
          [
            { frequency: 520, duration: 70, gap: 30 },
            { frequency: 520, duration: 70 },
          ],
          0.025,
        );
      },
    },

    /**
     * -------------------------
     * GAMEPLAY SOUNDS
     * -------------------------
     */
    game: {
      start: () => {
        playPattern(
          [
            { frequency: 330, duration: 70 },
            { frequency: 440, duration: 90 },
            { frequency: 554, duration: 120 },
          ],
          0.035,
        );
      },

      correct: () => {
        playMelody(
          "correct",
          [
            { frequency: 523, duration: 55 },
            { frequency: 659, duration: 70 },
            { frequency: 784, duration: 90 },
          ],
          0.035,
        );
      },

      incorrect: () => {
        playMelody(
          "incorrect",
          [
            { frequency: 320, duration: 80 },
            { frequency: 250, duration: 150 },
          ],
          0.035,
        );
      },

      levelUp: () => {
        playPattern(
          [
            { frequency: 440, duration: 70 },
            { frequency: 554, duration: 80 },
            { frequency: 659, duration: 90 },
            { frequency: 784, duration: 140 },
          ],
          0.04,
        );
      },

      combo: () => {
        playPattern(
          [
            { frequency: 659, duration: 45 },
            { frequency: 784, duration: 60 },
            { frequency: 880, duration: 80 },
          ],
          0.03,
        );
      },

      countdown: (count = 3) => {
        for (let i = 0; i < count; i++) {
          setTimeout(() => {
            playBeep(
              500 + i * 50,
              70,
              0.008,
            );
          }, i * 220);
        }
      },

      complete: () => {
        playPattern(
          [
            { frequency: 523, duration: 100 },
            { frequency: 659, duration: 120 },
            { frequency: 784, duration: 160 },
          ],
          0.03,
        );
      },

      fail: () => {
        playPattern(
          [
            { frequency: 280, duration: 90 },
            { frequency: 240, duration: 110 },
            { frequency: 196, duration: 180 },
          ],
          0.035,
        );
      },
    },

    /**
     * -------------------------
     * ACHIEVEMENTS
     * -------------------------
     */
    achievement: {
      unlock: () => {
        playPattern(
          [
            { frequency: 440, duration: 70 },
            { frequency: 554, duration: 80 },
            { frequency: 659, duration: 90 },
            { frequency: 784, duration: 160 },
          ],
          0.035,
        );
      },

      personalBest: () => {
        playPattern(
          [
            { frequency: 659, duration: 70 },
            { frequency: 784, duration: 80 },
            { frequency: 880, duration: 120 },
          ],
          0.04,
        );
      },

      dailyChallenge: () => {
        playPattern(
          [
            { frequency: 523, duration: 80 },
            { frequency: 659, duration: 90 },
            { frequency: 784, duration: 100 },
            { frequency: 988, duration: 180 },
          ],
          0.04,
        );
      },

      streak: () => {
        playPattern(
          [
            { frequency: 440, duration: 40 },
            { frequency: 554, duration: 50 },
            { frequency: 659, duration: 70 },
          ],
          0.03,
        );
      },
    },

    /**
     * -------------------------
     * TILE / MEMORY SOUNDS
     * -------------------------
     */
    tile: {
      activate: (index) => {
        const scale = [392, 440, 523, 587, 659, 698];

        safeBeep(
          `tile-${index}`,
          scale[index % scale.length],
          75,
          0.008,
          2,
        );
      },

      clear: () => {
        safeBeep(
          "tile-clear",
          784,
          60,
          0.012,
          2,
        );
      },
    },

    /**
     * -------------------------
     * TIMER SOUNDS
     * -------------------------
     */
    timer: {
      tick: () => {
        safeBeep(
          "tick",
          700,
          16,
          0.003,
          1,
        );
      },

      warning: () => {
        playPattern(
          [
            { frequency: 554, duration: 50, gap: 20 },
            { frequency: 554, duration: 50, gap: 20 },
            { frequency: 440, duration: 90 },
          ],
          0.03,
        );
      },

      finalSecond: () => {
        playPattern(
          [
            { frequency: 784, duration: 60 },
            { frequency: 659, duration: 80 },
          ],
          0.035,
        );
      },
    },
  };
};

export default useSoundEffects;