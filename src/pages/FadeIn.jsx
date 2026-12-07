import { motion } from "framer-motion";

const OFFSETS = {
  up: { x: 0, y: 24 },
  down: { x: 0, y: -24 },
  left: { x: -24, y: 0 },
  right: { x: 24, y: 0 },
};

/**
 * Reveals its children the first time they scroll into view.
 * (The previous version animated on mount, so every below-the-fold section
 * animated at once during the initial load, while the 3D scene was booting.)
 */
export default function FadeIn({ children, delay = 0, direction = "up", className }) {
  const offset = OFFSETS[direction] ?? OFFSETS.up;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
