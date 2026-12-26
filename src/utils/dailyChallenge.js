import { Crosshair, Keyboard, Lightning } from "@phosphor-icons/react";

const reactionTargets = [300, 270, 250, 230, 210];
const typingTargets = [35, 45, 55, 65, 80];
const aimTargets = [15, 22, 28, 35, 45];

const getDaySeed = () => {
  const today = new Date();
  return Number(
    `${today.getFullYear()}${today.getMonth() + 1}${today.getDate()}`
  );
};

export const getDailyChallenge = () => {
  const seed = getDaySeed();

  const type = seed % 3;

  if (type === 0) {
    const target =
      reactionTargets[seed % reactionTargets.length];

    return {
      game: "reaction",
      title: "Reaction Challenge",
      icon: Lightning,
      description: `Get under ${target} ms`,
      target,
    };
  }

  if (type === 1) {
    const target =
      typingTargets[seed % typingTargets.length];

    return {
      game: "typing",
      title: "Typing Challenge",
      icon: Keyboard,
      description: `Reach ${target} WPM`,
      target,
    };
  }

  const target = aimTargets[seed % aimTargets.length];

  return {
    game: "aim",
    title: "Aim Challenge",
    icon: Crosshair,
    description: `Score ${target}+ hits`,
    target,
  };
};

export const getChallengeKey = () => {
  const today = new Date();

  return `challenge_done_${today.getFullYear()}_${today.getMonth()}_${today.getDate()}`;
};

export const isChallengeDone = () => {
  return localStorage.getItem(getChallengeKey()) === "true";
};

export const completeChallenge = () => {
  localStorage.setItem(getChallengeKey(), "true");
  window.dispatchEvent(new CustomEvent("brainforge:challenge"));
};