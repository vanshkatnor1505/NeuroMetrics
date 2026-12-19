export const computeGameScore = (game, result) => {
  switch (game) {
    case "reaction":
      return Math.max(1, 600 - result); // lower is better

    case "typing":
      return result.wpm;

    case "aim":
      return result.score;

    case "memory":
      return result.level;

    default:
      return 0;
  }
};