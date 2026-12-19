export const GAMES = {
  reactionTime: {
    key: "reactionTime",
    title: "Reaction Time",
    path: "/tests/reaction-time",
    icon: "⚡",
    desc: "Measure your response speed.",
    unit: "ms",
    lowerIsBetter: true,
    domain: "reaction",
  },
  typingWpm: {
    key: "typingWpm",
    title: "Typing Test",
    path: "/tests/typing-test",
    icon: "⌨️",
    desc: "Check WPM and typing accuracy.",
    unit: "WPM",
    lowerIsBetter: false,
    domain: "speed",
  },
  aimTrainer: {
    key: "aimTrainer",
    title: "Aim Trainer",
    path: "/tests/aim-trainer",
    icon: "🎯",
    desc: "Improve click precision and speed.",
    unit: "pts",
    lowerIsBetter: false,
    domain: "precision",
  },
  numberMemory: {
    key: "numberMemory",
    title: "Number Memory",
    path: "/tests/number-memory",
    icon: "🔢",
    desc: "Memorize numbers that grow longer each round.",
    unit: "digits",
    lowerIsBetter: false,
    domain: "memory",
  },
  verbalMemory: {
    key: "verbalMemory",
    title: "Verbal Memory",
    path: "/tests/verbal-memory",
    icon: "📚",
    desc: "Remember words and detect repeats.",
    unit: "words",
    lowerIsBetter: false,
    domain: "verbal",
  },
  sequenceMemory: {
    key: "sequenceMemory",
    title: "Sequence Memory",
    path: "/tests/sequence-memory",
    icon: "🟦",
    desc: "Repeat the tile sequence perfectly.",
    unit: "level",
    lowerIsBetter: false,
    domain: "memory",
  },
  visualMemory: {
    key: "visualMemory",
    title: "Visual Memory",
    path: "/tests/visual-memory",
    icon: "👁️",
    desc: "Recall highlighted blocks in the grid.",
    unit: "level",
    lowerIsBetter: false,
    domain: "memory",
  },
  chimpTest: {
    key: "chimpTest",
    title: "Chimp Test",
    path: "/tests/chimp-test",
    icon: "🐵",
    desc: "Tap numbers in order after hiding.",
    unit: "level",
    lowerIsBetter: false,
    domain: "spatial",
  },
  memoryTiles: {
    key: "memoryTiles",
    title: "Memory Tiles",
    path: "/tests/memory-tiles",
    icon: "🧠",
    desc: "Find matching pairs under pressure.",
    unit: "level",
    lowerIsBetter: false,
    domain: "spatial",
  },
  mathSpeed: {
    key: "mathSpeed",
    title: "Math Speed",
    path: "/tests/math-speed",
    icon: "➗",
    desc: "Solve equations as fast as possible.",
    unit: "pts",
    lowerIsBetter: false,
    domain: "speed",
  },
};

export const TESTS_LIST = Object.values(GAMES);

export const formatBestScore = (gameKey, value) => {
  if (value == null) return null;
  const game = GAMES[gameKey];
  if (!game) return String(value);
  if (gameKey === "reactionTime") return `${value} ms`;
  if (gameKey === "typingWpm") return `${value} WPM`;
  return String(value);
};
