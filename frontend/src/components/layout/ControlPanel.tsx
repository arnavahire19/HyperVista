import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { ChevronDown, SlidersHorizontal, Waves, Sigma, Orbit } from "lucide-react";

import type { HyperTab } from "../../store/useHyperVistaStore";

type TabItem = { id: HyperTab; label: string };

const tabs: TabItem[] = [
  { id: "surface", label: "Surface" },
  { id: "gradient", label: "Gradient" },
  { id: "vector", label: "Vector" },
  { id: "coordinates", label: "Coordinates" },
  { id: "integrals", label: "Integrals" },
  { id: "formula", label: "Formula" }
];

type Props = {
  activeTab: HyperTab;
  onTabChange: (tab: HyperTab) => void;
  expression: string;
  density: number;
  wireframe: boolean;
  opacity: number;
  xRange: { min: number; max: number };
  yRange: { min: number; max: number };
  parameters: Record<string, number>;
  vectorFx: string;
  vectorFy: string;
  coordMode: string;
  coordValues: number[];
  integralExpression: string;
  tripleExpression: string;
  setExpression: (value: string) => void;
  setDensity: (value: number) => void;
  setWireframe: (value: boolean) => void;
  setOpacity: (value: number) => void;
  setRange: (axis: "x" | "y", side: "min" | "max", value: number) => void;
  setParameter: (name: string, value: number) => void;
  setVectorExpression: (axis: "x" | "y", expression: string) => void;
  setCoordMode: (mode: string) => void;
  setCoordValue: (index: number, value: number) => void;
  setIntegralExpression: (value: string) => void;
  setTripleExpression: (value: string) => void;
  refreshPrimary: () => void;
  runGradient: () => void;
  runVector: () => void;
  runCoord: () => void;
  runIntegrals: () => void;
  runFormula: () => void;
};

function Section({
  id,
  title,
  icon,
  children,
  open,
  onToggle
}: {
  id: string;
  title: string;
  icon: ReactNode;
  children: ReactNode;
  open: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-slate-950/45 p-3 shadow-soft">
      <button
        onClick={() => onToggle(id)}
        className="ripple flex w-full items-center justify-between rounded-lg px-1 py-1 text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-cyan-200">{icon}</span>
          <span className="panel-title">{title}</span>
        </div>
        <motion.span animate={{ rotate: open ? 0 : -90 }} transition={{ type: "spring", stiffness: 180, damping: 16 }}>
          <ChevronDown size={14} className="text-slate-300" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pt-3 text-sm">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export function ControlPanel(props: Props) {
  const dragControls = useDragControls();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    surface: true,
    vector: false,
    coords: false,
    integrals: false,
    hypersurface: false
  });

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const parameterEntries = useMemo(() => Object.entries(props.parameters), [props.parameters]);

  return (
    <motion.aside
      drag
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      dragElastic={0.02}
      whileHover={{ boxShadow: "0 18px 52px rgba(0,0,0,0.45)" }}
      className="glass-panel-premium soft-scrollbar h-full min-h-0 overflow-y-auto overscroll-y-contain rounded-2xl p-3"
    >
      <div
        className="mb-3 flex cursor-grab items-center justify-between px-1 active:cursor-grabbing"
        onPointerDown={(event) => dragControls.start(event)}
      >
        <p className="panel-title">Control Matrix</p>
        <motion.span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-2 py-1 text-[10px] text-cyan-100" animate={{ opacity: [0.55, 1, 0.55] }} transition={{ repeat: Infinity, duration: 2.1 }}>
          LIVE
        </motion.span>
      </div>

      <div className="mb-3 grid grid-cols-4 gap-1.5">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => props.onTabChange(tab.id)}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className={`ripple rounded-lg border px-1.5 py-1.5 text-[11px] transition ${
              props.activeTab === tab.id
                ? "border-cyan-300/45 bg-cyan-300/20 text-cyan-100"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {tab.label}
          </motion.button>
        ))}
      </div>

      <div className="space-y-3">
        <Section id="surface" title="Surface Studio" icon={<SlidersHorizontal size={14} />} open={openSections.surface} onToggle={toggleSection}>
          <label className="mb-2 block text-xs text-slate-300">
            Equation f(x,y)
            <input
              value={props.expression}
              onChange={(event) => props.setExpression(event.target.value)}
              className="field-input mt-1 w-full px-2.5 py-2 font-mono text-xs"
              placeholder="sin(x)*cos(y)"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-slate-300">
              x min
              <input
                type="number"
                value={props.xRange.min}
                step={0.5}
                onChange={(event) => props.setRange("x", "min", Number(event.target.value))}
                className="field-input mt-1 w-full px-2 py-1.5 text-xs"
              />
            </label>
            <label className="text-xs text-slate-300">
              x max
              <input
                type="number"
                value={props.xRange.max}
                step={0.5}
                onChange={(event) => props.setRange("x", "max", Number(event.target.value))}
                className="field-input mt-1 w-full px-2 py-1.5 text-xs"
              />
            </label>
            <label className="text-xs text-slate-300">
              y min
              <input
                type="number"
                value={props.yRange.min}
                step={0.5}
                onChange={(event) => props.setRange("y", "min", Number(event.target.value))}
                className="field-input mt-1 w-full px-2 py-1.5 text-xs"
              />
            </label>
            <label className="text-xs text-slate-300">
              y max
              <input
                type="number"
                value={props.yRange.max}
                step={0.5}
                onChange={(event) => props.setRange("y", "max", Number(event.target.value))}
                className="field-input mt-1 w-full px-2 py-1.5 text-xs"
              />
            </label>
          </div>

          <label className="mt-3 block text-xs text-slate-300">
            Mesh density: {props.density}
            <input
              type="range"
              min={20}
              max={220}
              value={props.density}
              onChange={(event) => props.setDensity(Number(event.target.value))}
              className="mt-1 w-full accent-cyan-300"
            />
          </label>
          <label className="mt-2 block text-xs text-slate-300">
            Surface opacity: {props.opacity.toFixed(2)}
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.01}
              value={props.opacity}
              onChange={(event) => props.setOpacity(Number(event.target.value))}
              className="mt-1 w-full accent-violet-300"
            />
          </label>
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={props.wireframe} onChange={(event) => props.setWireframe(event.target.checked)} />
            Wireframe overlay
          </label>

          {parameterEntries.length > 0 ? (
            <div className="mt-3 rounded-xl border border-cyan-200/12 bg-cyan-900/10 p-2">
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-cyan-100/80">Parameters</p>
              <div className="space-y-2">
                {parameterEntries.map(([name, value]) => (
                  <label key={name} className="block text-xs text-slate-300">
                    {name}: {value.toFixed(2)}
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={0.01}
                      value={value}
                      onChange={(event) => props.setParameter(name, Number(event.target.value))}
                      className="mt-1 w-full accent-cyan-300"
                    />
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          <button onClick={props.refreshPrimary} className="premium-btn mt-3 w-full py-2 text-xs font-medium">
            Refresh Surface Analytics
          </button>
        </Section>

        <Section id="vector" title="Flow and Field Dynamics" icon={<Waves size={14} />} open={openSections.vector} onToggle={toggleSection}>
          <input
            value={props.vectorFx}
            onChange={(event) => props.setVectorExpression("x", event.target.value)}
            className="field-input mb-2 w-full px-2 py-1.5 text-xs font-mono"
            placeholder="Fx(x,y)"
          />
          <input
            value={props.vectorFy}
            onChange={(event) => props.setVectorExpression("y", event.target.value)}
            className="field-input w-full px-2 py-1.5 text-xs font-mono"
            placeholder="Fy(x,y)"
          />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={props.runGradient} className="premium-btn py-2 text-xs">
              Gradient
            </button>
            <button onClick={props.runVector} className="premium-btn py-2 text-xs">
              Vector
            </button>
          </div>
        </Section>

        <Section id="coords" title="Coordinate & Integral Lab" icon={<Sigma size={14} />} open={openSections.coords} onToggle={toggleSection}>
          <label className="mb-1 block text-xs text-slate-300">Coordinate transform</label>
          <select
            value={props.coordMode}
            onChange={(event) => props.setCoordMode(event.target.value)}
            className="field-input mb-2 w-full px-2 py-1.5 text-xs"
          >
            <option value="cartesian_to_polar">Cartesian → Polar</option>
            <option value="polar_to_cartesian">Polar → Cartesian</option>
            <option value="cartesian_to_cylindrical">Cartesian → Cylindrical</option>
            <option value="cylindrical_to_cartesian">Cylindrical → Cartesian</option>
            <option value="cartesian_to_spherical">Cartesian → Spherical</option>
            <option value="spherical_to_cartesian">Spherical → Cartesian</option>
          </select>
          <div className="mb-2 grid grid-cols-3 gap-1.5">
            {props.coordValues.map((value, index) => (
              <input
                key={index}
                type="number"
                step={0.1}
                value={value}
                onChange={(event) => props.setCoordValue(index, Number(event.target.value))}
                className="field-input px-2 py-1.5 text-xs"
              />
            ))}
          </div>
          <button onClick={props.runCoord} className="premium-btn mb-3 w-full py-2 text-xs">
            Transform Coordinates
          </button>

          <input
            value={props.integralExpression}
            onChange={(event) => props.setIntegralExpression(event.target.value)}
            className="field-input mb-2 w-full px-2 py-1.5 text-xs font-mono"
            placeholder="Double integral expression"
          />
          <input
            value={props.tripleExpression}
            onChange={(event) => props.setTripleExpression(event.target.value)}
            className="field-input w-full px-2 py-1.5 text-xs font-mono"
            placeholder="Triple integral expression"
          />
          <button onClick={props.runIntegrals} className="premium-btn mt-3 w-full py-2 text-xs">
            Compute Integrals
          </button>
        </Section>

        <Section id="formula" title="Formula Engine" icon={<Sigma size={14} />} open={openSections.formula} onToggle={toggleSection}>
          <label className="mb-3 block text-xs font-medium text-slate-200">
            Expression
            <textarea
              value={props.expression}
              onChange={(event) => props.setExpression(event.target.value)}
              placeholder="e.g., sin(x) * cos(y)"
              className="field-input mt-2 min-h-20 w-full font-mono text-xs"
            />
          </label>
          <button onClick={props.runFormula} className="premium-btn w-full py-2 text-xs">
            Analyze Formula
          </button>
        </Section>
      </div>
    </motion.aside>
  );
}
