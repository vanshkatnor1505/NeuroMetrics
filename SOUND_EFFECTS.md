# Sound Effects System

This document describes the sound effects implementation in Brain Benchmark.

## Overview

The application now includes a comprehensive sound effects system that provides audio feedback for:
- UI interactions (button clicks, hovers)
- Game events (start, correct, incorrect, level up, completion)
- Achievements and milestones
- Tile/button activations
- Timer events

## Architecture

### Core Components

#### 1. **`useSound` Hook** (`src/hooks/useSound.js`)
Low-level audio playback hook that provides two approaches:

**Web Audio API** (preferred)
- Uses the browser's Web Audio API for high-performance, synthesized sounds
- Supports concurrent sound playback
- Defers Audio Context initialization until first user interaction (required by modern browsers)

**HTML5 Audio** (fallback)
- Used if Web Audio API is unavailable
- Loads and plays sound files from URLs

**Methods:**
- `playSound(soundPath, volume)` - Play audio files
- `playBeep(frequency, duration, volume)` - Play a synthesized beep
- `playPattern(pattern, volume)` - Play a sequence of beeps

#### 2. **`useSoundEffects` Hook** (`src/utils/soundEffects.js`)
High-level sound effects manager that provides convenient methods organized by category:

```javascript
{
  ui: {
    click(),      // UI button click
    hover(),      // Button hover
    success(),    // Success/positive feedback
    error(),      // Error/negative feedback
    warning()     // Warning alert
  },
  game: {
    start(),      // Game start
    correct(),    // Correct answer/hit
    incorrect(),  // Wrong answer/miss
    levelUp(),    // Level/round progression
    countdown(n), // N beeps for countdown
    complete(),   // Game/level complete
    fail()        // Game over/failure
  },
  achievement: {
    unlock(),           // Achievement unlocked
    dailyChallenge(),   // Daily challenge complete
    personalBest()      // New personal best
  },
  tile: {
    activate(index),    // Tile click (frequency varies by index)
    clear()             // Tile clear/completion sound
  },
  timer: {
    tick(),      // Timer tick sound
    warning()    // Timer warning (time running out)
  }
}
```

## Integration Points

### Components Updated

#### 1. **ToastProvider** (`src/components/Toast/ToastProvider.jsx`)
- Plays achievement sound when achievement is unlocked
- Plays success sound for general notifications
- Plays personal best fanfare for new personal records
- Plays error sound for error messages

#### 2. **Button** (`src/components/Button/Button.jsx`)
- Plays click sound on button click
- Plays hover sound on mouse enter

### Tests Updated with Sound Effects

#### 1. **ReactionTime** (`src/tests/ReactionTime/`)
- `game.start()` - When test begins
- `game.correct()` - When signal appears (ready to click)
- `game.complete()` - On successful completion
- `game.incorrect()` - On clicking too early
- `achievement.dailyChallenge()` - When daily challenge completed

#### 2. **MemoryTiles** (`src/tests/MemoryTiles/`)
- `game.start()` - Game start
- `tile.activate(index)` - When tile is highlighted in pattern
- `game.correct()` - When correct tile is clicked
- `game.incorrect()` - When wrong tile is clicked
- `game.fail()` - Game over
- `game.levelUp()` - Advancing to next level

#### 3. **AimTrainer** (`src/tests/AimTrainer/`)
- `game.start()` - Game start
- `game.correct()` - On successful hit
- `game.incorrect()` - On miss/click in wrong area

#### 4. **ChimpTest** (`src/tests/ChimpTest/`)
- `game.start()` - Round start
- `tile.activate(value)` - When correct tile is clicked
- `game.levelUp()` - Advancing to next level
- `game.fail()` - Wrong sequence

#### 5. **VerbalMemory** (`src/tests/VerbalMemory/`)
- `game.start()` - Game start
- `game.correct()` - Correct word classification
- `game.incorrect()` - Wrong classification
- `game.fail()` - Game over (out of lives)

#### 6. **SequenceMemory** (`src/tests/SequenceMemory/`)
- `game.start()` - Game start
- `tile.activate(index)` - Pattern playback
- `tile.activate(index)` - Player input
- `game.fail()` - Wrong sequence
- `game.levelUp()` - Level advancement

#### 7. **VisualMemory** (`src/tests/VisualMemory/`)
- `game.start()` - Round start
- `tile.activate(index)` - Pattern flash during preview
- `tile.activate(index)` - Player clicks
- `game.fail()` - Wrong tile selected
- `game.levelUp()` - Level advancement

## Usage Guide

### Using Sound Effects in a Component

```javascript
import { useSoundEffects } from '../../utils/soundEffects';

function MyComponent() {
  const soundEffects = useSoundEffects();

  const handleClick = () => {
    soundEffects.ui.click();
    // ... do something
  };

  const handleGameStart = () => {
    soundEffects.game.start();
    // ... start game
  };

  return (
    <button onClick={handleClick}>Click me</button>
  );
}
```

### Sound Frequencies Reference

For `tile.activate()`, different tile indices produce different frequencies:
- Index 0: 523 Hz (C5)
- Index 1: 587 Hz (D5)
- Index 2: 659 Hz (E5)
- Index 3: 784 Hz (G5)
- Pattern repeats for indices > 3

This creates a musical quality to tile interactions.

## Audio Context Initialization

The Web Audio API requires user interaction before audio can play (browser security policy).

The system handles this automatically:
1. Audio Context is not created until first user click or touch
2. After initialization, all sound effects work normally
3. If Web Audio API is unavailable, falls back to HTML5 Audio

## Customization

### Adjusting Volumes

All sound effect methods accept optional volume parameter (0-1):

```javascript
soundEffects.ui.click();        // Default volume
soundEffects.ui.click(0.1);     // 10% volume
soundEffects.game.correct(0.5); // 50% volume
```

### Modifying Sound Patterns

Edit `src/utils/soundEffects.js` to change frequencies, durations, or patterns:

```javascript
success: () =>
  playPattern(
    [
      { frequency: 523, duration: 100 }, // C5
      { frequency: 659, duration: 100 }, // E5
      { frequency: 784, duration: 150 }, // G5
    ],
    0.25
  ),
```

### Adding Sound Files

To use audio files instead of synthesized sounds:

1. Add sound files to `public/sounds/` directory
2. Use the `playSound()` method in `useSound` hook:

```javascript
const soundEffects = useSoundEffects();
await soundEffects.playSound('/sounds/success.mp3', 0.5);
```

## Browser Support

- **Web Audio API**: Supported in all modern browsers (Chrome, Firefox, Safari, Edge)
- **HTML5 Audio**: Fallback for older browsers or if Web Audio API fails
- **Audio Formats**: MP3 is widely supported; consider WebM for better compression

## Performance Considerations

1. **Web Audio API** is more efficient than creating new Audio elements
2. Sound playback is non-blocking and won't freeze the UI
3. Multiple sounds can play simultaneously without performance impact
4. Audio Context initialization happens only once per session

## Troubleshooting

### Sounds not playing?

1. **Check browser console** for errors
2. **Verify Audio Context** was initialized (check first user interaction)
3. **Test audio permissions** - some browsers require user permission
4. **Check volume levels** - system volume and browser volume both affect output

### Sounds too loud/quiet?

Adjust volume parameters in sound effect calls or globally modify `soundEffects.js`

### Want to disable sounds?

Temporarily mock the sound effects:

```javascript
const mockSoundEffects = {
  ui: { click: () => {}, hover: () => {} },
  game: { start: () => {}, correct: () => {} },
  // ... etc
};
```

## Future Enhancements

Potential improvements:
- [ ] Settings page to toggle sound effects on/off
- [ ] User volume control slider
- [ ] Premium audio files (instead of synthesized sounds)
- [ ] Music/background audio option
- [ ] Haptic feedback on mobile devices
- [ ] Localized sound packs
