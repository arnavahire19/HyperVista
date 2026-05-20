import { motion, AnimatePresence } from "framer-motion";

type Props = {
  visible: boolean;
};

const equations = [
  "f_t(x,y) = (1-t)f_1(x,y) + tf_2(x,y)",
  "\\nabla f = [f_x, f_y]",
  "H_f = \\begin{bmatrix} f_{xx} & f_{xy} \\\\ f_{yx} & f_{yy} \\end{bmatrix}",
  "K = \\frac{f_{xx}f_{yy}-f_{xy}^2}{(1+f_x^2+f_y^2)^2}"
];

export function CinematicLoader({ visible }: Props) {
  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0 z-[70] flex items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(21,36,65,0.9),rgba(4,7,15,0.98))]"
        >
          <div className="relative flex w-[38rem] max-w-[92vw] flex-col items-center rounded-3xl border border-cyan-200/20 bg-slate-950/70 px-8 py-10 shadow-neon backdrop-blur-xl">
            <motion.div
              className="mb-5 h-28 w-28 rounded-full border border-cyan-200/30"
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              <div className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-300/45" />
              <motion.div
                className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-200"
                animate={{ scale: [1, 1.8, 1] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              />
            </motion.div>

            <motion.h2
              className="mb-1 font-display text-2xl tracking-[0.08em] text-cyan-100"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              Initializing HyperVista Workspace
            </motion.h2>
            <p className="mb-6 text-sm text-slate-300/90">Compiling symbolic kernels and preparing cinematic viewport.</p>

            <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-blue-300 to-violet-300"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }}
              />
            </div>

            <div className="mt-5 grid w-full gap-1 text-[11px] text-slate-300">
              {equations.map((eq, idx) => (
                <motion.div
                  key={eq}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: [0.2, 0.85, 0.5], x: 0 }}
                  transition={{ delay: idx * 0.16, duration: 1.4, repeat: Infinity, repeatType: "reverse" }}
                  className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono"
                >
                  {eq}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

