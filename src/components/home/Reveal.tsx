"use client";

import { MotionConfig, motion, type Variants } from "motion/react";

// Honours the visitor's "reduce motion" setting for everything inside.
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

// Fades a block up the first time it scrolls into view.
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      variants={rise}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

// A list whose items rise one after another when it scrolls into view.
export function RevealList({ children, className, as = "ul" }: { children: React.ReactNode; className?: string; as?: "ul" | "ol" | "div" }) {
  const Tag = as === "ol" ? motion.ol : as === "div" ? motion.div : motion.ul;
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ staggerChildren: 0.08 }}
    >
      {children}
    </Tag>
  );
}

export function RevealItem({ children, className, as = "li" }: { children: React.ReactNode; className?: string; as?: "li" | "div" }) {
  const Tag = as === "div" ? motion.div : motion.li;
  return (
    <Tag className={className} variants={rise}>
      {children}
    </Tag>
  );
}

// The hero's one orchestrated entrance: copy first, then the menu card settles onto the photo.
export function HeroCopy({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial="hidden" animate="shown" transition={{ staggerChildren: 0.1, delayChildren: 0.05 }}>
      {children}
    </motion.div>
  );
}

export function HeroLine({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={rise}>
      {children}
    </motion.div>
  );
}

export function HeroCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate: -2.5 }}
      transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
