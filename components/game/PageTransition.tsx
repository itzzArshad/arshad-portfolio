import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';

interface PageTransitionProps {
  children: React.ReactNode;
}

const pageVariants = {
  initial: {
    opacity: 0,
    scale: 0.97,
    filter: 'blur(8px)',
  },
  enter: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    scale: 1.02,
    filter: 'blur(4px)',
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        className="page-transition"
        variants={pageVariants}
        initial="initial"
        animate="enter"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

// Wipe transition for dramatic effect (e.g., entering portfolio)
const wipeVariants = {
  initial: {
    clipPath: 'circle(0% at 50% 50%)',
    opacity: 0.8,
  },
  enter: {
    clipPath: 'circle(150% at 50% 50%)',
    opacity: 1,
    transition: {
      clipPath: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] },
      opacity: { duration: 0.3 },
    },
  },
  exit: {
    clipPath: 'circle(0% at 50% 50%)',
    opacity: 0.8,
    transition: {
      clipPath: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
      opacity: { duration: 0.5 },
    },
  },
};

export function WipeTransition({ children }: PageTransitionProps) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        className="page-transition"
        variants={wipeVariants}
        initial="initial"
        animate="enter"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export default PageTransition;
