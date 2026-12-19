import { useCallback, useRef, useEffect } from 'react';

/**
 * Custom hook for playing sound effects
 * Handles audio context setup, concurrent sound playback, and volume control
 */
export const useSound = () => {
  const audioContextRef = useRef(null);
  const soundsRef = useRef({});

  // Initialize Audio Context
  const timeoutIdsRef = useRef([]);

  useEffect(() => {
    const initAudioContext = async () => {
      if (!audioContextRef.current) {
        try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          audioContextRef.current = new AudioContext();
          if (audioContextRef.current.state === 'suspended') {
            await audioContextRef.current.resume();
          }
        } catch (error) {
          console.warn('Web Audio API not supported:', error);
        }
      }
    };

    // Initialize on first interaction
    const handleFirstInteraction = async () => {
      await initAudioContext();
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };

    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
      timeoutIdsRef.current.forEach((id) => clearTimeout(id));
      timeoutIdsRef.current = [];
    };
  }, []);

  /**
   * Play a sound effect from URL
   * @param {string} soundPath - Path to sound file (e.g., '/sounds/click.mp3')
   * @param {number} volume - Volume level (0-1), default 0.5
   */
  const playSound = useCallback(async (soundPath, volume = 0.5) => {
    try {
      // Try Web Audio API first for better performance
      if (audioContextRef.current) {
        if (!soundsRef.current[soundPath]) {
          const response = await fetch(soundPath);
          const arrayBuffer = await response.arrayBuffer();
          const audioBuffer = await audioContextRef.current.decodeAudioData(
            arrayBuffer
          );
          soundsRef.current[soundPath] = audioBuffer;
        }

        const source = audioContextRef.current.createBufferSource();
        const gainNode = audioContextRef.current.createGain();

        source.buffer = soundsRef.current[soundPath];
        gainNode.gain.value = Math.min(1, Math.max(0, volume));

        source.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);
        source.start(0);
      } else {
        // Fallback to HTML5 Audio
        const audio = new Audio(soundPath);
        audio.volume = Math.min(1, Math.max(0, volume));
        audio.play().catch(() => {
          // Silently fail if audio can't play
        });
      }
    } catch (error) {
      console.warn('Failed to play sound:', soundPath, error);
    }
  }, []);

  /**
   * Play a sequence of beeps using Web Audio API
   * @param {number} frequency - Frequency in Hz (default 800)
   * @param {number} duration - Duration in milliseconds (default 100)
   * @param {number} volume - Volume level (0-1, default 0.3)
   */
  const playBeep = useCallback(
    (frequency = 800, duration = 100, volume = 0.3) => {
      if (!audioContextRef.current) return;

      try {
        const ctx = audioContextRef.current;
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.frequency.value = frequency;
        osc.type = 'sine';
        gainNode.gain.value = volume;

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration / 1000);
      } catch (error) {
        console.warn('Failed to play beep:', error);
      }
    },
    []
  );

  /**
   * Play multiple beeps in sequence
   * @param {Array<{frequency, duration, delay}>} pattern - Array of beep patterns
   * @param {number} volume - Volume level (0-1)
   */
  const playPattern = useCallback(
    (pattern, volume = 0.3) => {
      let delay = 0;
      pattern.forEach(({ frequency = 800, duration = 100, gap = 50 }) => {
        const timeoutId = window.setTimeout(() => {
          playBeep(frequency, duration, volume);
        }, delay);
        timeoutIdsRef.current.push(timeoutId);
        delay += duration + gap;
      });
    },
    [playBeep]
  );

  return {
    playSound,
    playBeep,
    playPattern,
  };
};

export default useSound;
