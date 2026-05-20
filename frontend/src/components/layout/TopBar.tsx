import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Expand,
  Camera,
  Save,
  FolderOpen,
  Focus,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Download
} from "lucide-react";

type WorkspacePreset = "analysis" | "immersive";

type Props = {
  onFullscreen: () => void;
  onExportScreenshot: () => void;
  onExportData: () => void;
  onSaveScene: () => void;
  onLoadScene: () => void;
  loading: boolean;
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  focusMode: boolean;
  onToggleLeft: () => void;
  onToggleRight: () => void;
  onToggleFocusMode: () => void;
  preset: WorkspacePreset;
  onPresetChange: (preset: WorkspacePreset) => void;
};

function IconAction({
  onClick,
  children,
  title
}: {
  onClick: () => void;
  children: ReactNode;
  title: string;
}) {
  return (
    <motion.button
      title={title}
      onClick={onClick}
      whileHover={{ y: -1.5, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className="icon-btn ripple"
    >
      {children}
    </motion.button>
  );
}

export function TopBar({
  onFullscreen,
  onExportScreenshot,
  onExportData,
  onSaveScene,
  onLoadScene,
  loading,
  leftCollapsed,
  rightCollapsed,
  focusMode,
  onToggleLeft,
  onToggleRight,
  onToggleFocusMode,
  preset,
  onPresetChange
}: Props) {
  return (
    <header className="glass-panel-premium relative z-20 flex h-16 items-center justify-between rounded-2xl px-4 md:px-5">
      <div className="flex items-center gap-4">
        <motion.div
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-200/30 bg-gradient-to-br from-cyan-300/35 to-violet-300/35 shadow-glow"
          animate={{ boxShadow: ["0 0 14px rgba(111,228,255,0.2)", "0 0 22px rgba(159,138,255,0.25)", "0 0 14px rgba(111,228,255,0.2)"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="status-dot" />
        </motion.div>
        <div>
          <p className="font-display text-sm tracking-[0.11em] text-slate-100">HYPERVISTA SCIENTIFIC STUDIO</p>
          <p className="text-[11px] text-slate-400">Multivariable Calculus Research Platform</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <select
          value={preset}
          onChange={(event) => onPresetChange(event.target.value as WorkspacePreset)}
          className="field-input hidden px-2 py-1 text-xs md:block"
        >
          <option value="analysis">Analysis Workspace</option>
          <option value="immersive">Immersive Viewport</option>
        </select>

        <IconAction onClick={onToggleLeft} title={leftCollapsed ? "Show controls" : "Hide controls"}>
          {leftCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
        </IconAction>
        <IconAction onClick={onToggleRight} title={rightCollapsed ? "Show inspector" : "Hide inspector"}>
          {rightCollapsed ? <PanelRightOpen size={15} /> : <PanelRightClose size={15} />}
        </IconAction>
        <IconAction onClick={onToggleFocusMode} title={focusMode ? "Exit focus mode" : "Enable focus mode"}>
          <Focus size={15} />
        </IconAction>

        <IconAction onClick={onLoadScene} title="Load scene">
          <FolderOpen size={15} />
        </IconAction>
        <IconAction onClick={onSaveScene} title="Save scene">
          <Save size={15} />
        </IconAction>
        <IconAction onClick={onExportData} title="Export data">
          <Download size={15} />
        </IconAction>
        <IconAction onClick={onExportScreenshot} title="Export screenshot">
          <Camera size={15} />
        </IconAction>
        <IconAction onClick={onFullscreen} title="Fullscreen">
          <Expand size={15} />
        </IconAction>

        <motion.div
          className={`ml-1 rounded-full border px-2 py-1 text-[11px] ${loading ? "border-cyan-300/35 bg-cyan-300/15 text-cyan-100" : "border-white/10 bg-white/5 text-slate-300"}`}
          animate={loading ? { opacity: [0.6, 1, 0.6] } : { opacity: 0.85 }}
          transition={{ duration: 1.3, repeat: loading ? Infinity : 0 }}
        >
          {loading ? "Computing" : "Idle"}
        </motion.div>
      </div>
    </header>
  );
}
