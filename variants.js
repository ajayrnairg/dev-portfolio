export const fadeIn = (direction, delay) => {
  const safeDelay = Math.min(Number(delay) || 0, 0.25);
  return {
    hidden: {
      y: direction === "up" ? 28 : direction === "down" ? -28 : 0,
      opacity: 0,
      x: direction === "left" ? 28 : direction === "right" ? -28 : 0,
      transition: {
        type: "tween",
        duration: 0.35,
        delay: safeDelay,
        ease: [0.25, 0.6, 0.3, 0.8],
      },
    },
    show: {
      y: 0,
      x: 0,
      opacity: 1,
      transition: {
        type: "tween",
        duration: 0.45,
        delay: safeDelay,
        ease: [0.25, 0.25, 0.25, 0.75],
      },
    },
  };
};
