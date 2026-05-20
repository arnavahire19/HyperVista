import { motion } from "framer-motion";

type Props = {
  onEnter: () => void;
};

export function LandingPage({ onEnter }: Props) {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(111,228,255,0.13),transparent_18%),radial-gradient(circle_at_25%_25%,rgba(159,138,255,0.18),transparent_22%),radial-gradient(circle_at_75%_70%,rgba(111,228,255,0.1),transparent_20%)]" />
        <motion.div
          className="absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-200/15"
          animate={{ rotate: 360, scale: [1, 1.04, 1] }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-200/15"
          animate={{ rotate: -360, scale: [1, 0.96, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(transparent_49%,rgba(110,230,255,0.04)_50%,transparent_51%),linear-gradient(90deg,transparent_49%,rgba(167,130,255,0.04)_50%,transparent_51%)] bg-[size:3rem_3rem] [mask-image:radial-gradient(circle_at_center,black,transparent_82%)]" />
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/55 to-black/80" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(111,228,255,0.2),transparent_45%),radial-gradient(circle_at_24%_74%,rgba(167,130,255,0.22),transparent_45%)]" />

      <div className="relative z-10 flex h-full items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.2, 0.85, 0.2, 1] }}
          className="glass-panel-premium rounded-3xl border px-10 py-12 text-center md:px-14"
        >
          <motion.p
            className="mb-3 text-xs uppercase tracking-[0.36em] text-cyan-200/80"
            animate={{ letterSpacing: ["0.32em", "0.36em", "0.32em"] }}
            transition={{ duration: 5, repeat: Infinity }}
          >
            HyperVista Computational Suite
          </motion.p>
          <h1 className="font-display mb-4 bg-gradient-to-r from-cyan-200 via-blue-300 to-violet-300 bg-clip-text text-6xl font-semibold tracking-[0.06em] text-transparent md:text-7xl">
            HyperVista
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-slate-200/90">
            Premium interactive mathematics workstation for higher-dimensional multivariable calculus and symbolic-numerical research visualization.
          </p>
          <motion.button
            whileHover={{ scale: 1.04, y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 280, damping: 16 }}
            onClick={onEnter}
            className="premium-btn rounded-full px-10 py-3 text-sm font-medium tracking-[0.18em]"
          >
            ENTER HYPERVISTA
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
