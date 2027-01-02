import type { MotionProps, Transition } from "motion/react";

// Presets to spread onto a MotionBox. Delays and durations are in seconds.

export const bob = (delay = 0): MotionProps => ({
  animate: { y: ["0%", "-22%", "0%"], rotate: [0, -7, 0] },
  transition: {
    duration: 1.1,
    delay,
    repeat: Infinity,
    times: [0, 0.45, 1],
    ease: "easeInOut",
  },
});

export const hop = (duration = 3.2): MotionProps => ({
  animate: {
    y: ["0%", "0%", "0%", "-22%", "0%", "0%"],
    rotate: [0, 0, 0, 6, 0, 0],
    scaleX: [1, 1, 1.08, 1, 1.06, 1],
    scaleY: [1, 1, 0.88, 1, 0.92, 1],
  },
  transition: {
    duration,
    repeat: Infinity,
    times: [0, 0.6, 0.7, 0.82, 0.92, 1],
    ease: "easeInOut",
  },
});

export const popTransition: Transition = {
  duration: 0.4,
  ease: [0.3, 1.9, 0.5, 1],
};

export const pop: MotionProps = {
  initial: { scale: 0.6, rotate: -3 },
  animate: { scale: 1, rotate: 0 },
  transition: popTransition,
};
