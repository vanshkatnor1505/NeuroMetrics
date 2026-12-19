export const getRank = (scores = {}) => {
  const {
    reactionTime,
    typingWpm,
    aimTrainer,
    sequenceMemory,
    visualMemory,
    verbalMemory,
    numberMemory,
    mathSpeed,
    chimpTest,
    memoryTiles,
  } = scores;

  let points = 0;

  /* ---------------------------
     NORMALIZED SCORING SYSTEM
  ----------------------------*/

  const clamp = (val, min, max) =>
    Math.min(Math.max(val, min), max);

  /* Reaction (lower = better) */
  if (reactionTime) {
    const score = clamp(600 - reactionTime, 0, 500);
    points += score * 1.6;
  }

  /* Typing (higher = better) */
  if (typingWpm) {
    const score = clamp(typingWpm, 0, 160);
    points += score * 6;
  }

  /* Aim Trainer */
  if (aimTrainer) {
    const score = clamp(aimTrainer, 0, 60);
    points += score * 18;
  }

  /* Sequence Memory */
  if (sequenceMemory) {
    points += clamp(sequenceMemory, 0, 50) * 20;
  }

  /* Visual Memory */
  if (visualMemory) {
    points += clamp(visualMemory, 0, 50) * 18;
  }

  /* Verbal Memory */
  if (verbalMemory) {
    points += clamp(verbalMemory, 0, 100) * 8;
  }

  /* Number Memory */
  if (numberMemory) {
    points += clamp(numberMemory, 0, 20) * 35;
  }

  /* Math Speed */
  if (mathSpeed) {
    points += clamp(mathSpeed, 0, 100) * 10;
  }

  /* Chimp Test */
  if (chimpTest) {
    points += clamp(chimpTest, 0, 20) * 30;
  }

  /* Memory Tiles */
  if (memoryTiles) {
    points += clamp(memoryTiles, 0, 30) * 28;
  }

  /* ---------------------------
     RANK TIERS (REBALANCED)
  ----------------------------*/

  if (points >= 8000)
    return { name: "Apex", className: "apex", points };

  if (points >= 6500)
    return { name: "Mythic", className: "mythic", points };

  if (points >= 5200)
    return { name: "Legend", className: "legend", points };

  if (points >= 4000)
    return { name: "Grandmaster", className: "grandmaster", points };

  if (points >= 3000)
    return { name: "Master", className: "master", points };

  if (points >= 2200)
    return { name: "Diamond", className: "diamond", points };

  if (points >= 1500)
    return { name: "Platinum", className: "platinum", points };

  if (points >= 900)
    return { name: "Gold", className: "gold", points };

  if (points >= 450)
    return { name: "Silver", className: "silver", points };

  return { name: "Bronze", className: "bronze", points };
};