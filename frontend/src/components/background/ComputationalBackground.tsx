import { motion } from "framer-motion";
import { useMemo } from "react";

type Props = {
  density?: number;
};

export function ComputationalBackground({ density = 24 }: Props) {
  const particles = useMemo(
    () =>
      Array.from({ length: density }, (_, idx) => ({
        id: idx,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 1 + Math.random() * 2.8,
        delay: Math.random() * 6,
        duration: 6 + Math.random() * 8
      })),
    [density]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="floating-grid" />
      <div className="ambient-orb cyan left-[-12%] top-[-8%] h-[32rem] w-[32rem]" />
      <div className="ambient-orb violet right-[-10%] top-[5%] h-[26rem] w-[26rem]" />
      <div className="ambient-orb magenta bottom-[-16%] left-[26%] h-[30rem] w-[30rem]" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(130,199,255,0.12),transparent_40%),radial-gradient(circle_at_90%_20%,rgba(177,130,255,0.1),transparent_45%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(2,6,14,0.1),rgba(2,6,14,0.75))]" />

      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className="absolute rounded-full bg-cyan-200/45"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.left}%`,
            top: `${particle.top}%`,
            boxShadow: "0 0 16px rgba(122, 229, 255, 0.45)"
          }}
          animate={{
            y: [-12, 18, -10],
            opacity: [0.12, 0.8, 0.16],
            scale: [0.9, 1.3, 0.85]
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
}
