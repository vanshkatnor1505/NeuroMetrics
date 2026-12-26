import {
  Books,
  Brain,
  Crosshair,
  Divide,
  Eye,
  GridFour,
  Hash,
  HandTap,
  Keyboard,
  Lightning,
} from "@phosphor-icons/react";

export const GAMES = {
  reactionTime: {
    key: "reactionTime",
    title: "Reaction Time",
    path: "/tests/reaction-time",
    icon: Lightning,
    desc: "Measure your response speed.",
    unit: "ms",
    lowerIsBetter: true,
    domain: "reaction",
  },
  typingWpm: {
    key: "typingWpm",
    title: "Typing Test",
    path: "/tests/typing-test",
    icon: Keyboard,
    desc: "Check WPM and typing accuracy.",
    unit: "WPM",
    lowerIsBetter: false,
    domain: "speed",
  },
  aimTrainer: {
    key: "aimTrainer",
    title: "Aim Trainer",
    path: "/tests/aim-trainer",
    icon: Crosshair,
    desc: "Improve click precision and speed.",
    unit: "pts",
    lowerIsBetter: false,
    domain: "precision",
  },
  numberMemory: {
    key: "numberMemory",
    title: "Number Memory",
    path: "/tests/number-memory",
    icon: Hash,
    desc: "Memorize numbers that grow longer each round.",
    unit: "digits",
    lowerIsBetter: false,
    domain: "memory",
  },
  verbalMemory: {
    key: "verbalMemory",
    title: "Verbal Memory",
    path: "/tests/verbal-memory",
    icon: Books,
    desc: "Remember words and detect repeats.",
    unit: "words",
    lowerIsBetter: false,
    domain: "verbal",
  },
  sequenceMemory: {
    key: "sequenceMemory",
    title: "Sequence Memory",
    path: "/tests/sequence-memory",
    icon: GridFour,
    desc: "Repeat the tile sequence perfectly.",
    unit: "level",
    lowerIsBetter: false,
    domain: "memory",
  },
  visualMemory: {
    key: "visualMemory",
    title: "Visual Memory",
    path: "/tests/visual-memory",
    icon: Eye,
    desc: "Recall highlighted blocks in the grid.",
    unit: "level",
    lowerIsBetter: false,
    domain: "memory",
  },
  chimpTest: {
    key: "chimpTest",
    title: "Chimp Test",
    path: "/tests/chimp-test",
    icon: HandTap,
    desc: "Tap numbers in order after hiding.",
    unit: "level",
    lowerIsBetter: false,
    domain: "spatial",
  },
  memoryTiles: {
    key: "memoryTiles",
    title: "Memory Tiles",
    path: "/tests/memory-tiles",
    icon: Brain,
    desc: "Find matching pairs under pressure.",
    unit: "level",
    lowerIsBetter: false,
    domain: "spatial",
  },
  mathSpeed: {
    key: "mathSpeed",
    title: "Math Speed",
    path: "/tests/math-speed",
    icon: Divide,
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
