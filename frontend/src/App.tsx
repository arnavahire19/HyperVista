import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { useHyperVistaStore } from "./store/useHyperVistaStore";
import { LandingPage } from "./components/landing/LandingPage";
import { TopBar } from "./components/layout/TopBar";
import { ControlPanel } from "./components/layout/ControlPanel";
import { InfoPanel } from "./components/layout/InfoPanel";
import { SurfaceCanvas } from "./components/visuals/SurfaceCanvas";
import { ComputationalBackground } from "./components/background/ComputationalBackground";
import { CinematicLoader } from "./components/loading/CinematicLoader";

const VectorFieldPanel = lazy(() => import("./components/visuals/VectorFieldPanel").then((module) => ({ default: module.VectorFieldPanel })));
const CoordinateLabPanel = lazy(() => import("./components/visuals/CoordinateLabPanel").then((module) => ({ default: module.CoordinateLabPanel })));
const IntegralPanel = lazy(() => import("./components/visuals/IntegralPanel").then((module) => ({ default: module.IntegralPanel })));
const FormulaPanel = lazy(() => import("./components/visuals/FormulaPanel").then((module) => ({ default: module.FormulaPanel })));

type WorkspacePreset = "analysis" | "immersive";

function exportJson(filename: string, payload: object) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [booting, setBooting] = useState(false);
  const [sceneName, setSceneName] = useState("scene-1");
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [preset, setPreset] = useState<WorkspacePreset>("analysis");

  const {
    activeTab,
    expression,
    density,
    wireframe,
    opacity,
    xRange,
    yRange,
    parameters,
    vectorFx,
    vectorFy,
    coordMode,
    coordValues,
    integralExpression,
    tripleExpression,
    loading,
    error,
    surfaceMesh,
    tangentPlane,
    criticalPoints,
    gradientFlow,
    vectorField,
    coordinateTransform,
    doubleIntegral,
    tripleIntegral,
    formula,
    scenes,
    setActiveTab,
    setExpression,
    setDensity,
    setWireframe,
    setOpacity,
    setRange,
    setParameter,
    setSelectedPoint,
    setVectorExpression,
    setCoordMode,
    setCoordValue,
    setIntegralExpression,
    setTripleExpression,
    fetchPresets,
    fetchSurface,
    fetchFormula,
    fetchTangentPlane,
    fetchCriticalPoints,
    fetchGradientFlow,
    fetchVectorField,
    fetchCoordinateTransform,
    fetchDoubleIntegral,
    fetchTripleIntegral,
    saveScene,
    listScenes,
    loadScene
  } = useHyperVistaStore();

  useEffect(() => {
    if (!entered) {
      return;
    }
    const timer = window.setTimeout(() => setBooting(false), 1700);
    return () => window.clearTimeout(timer);
  }, [entered]);

  useEffect(() => {
    if (!entered) {
      return;
    }
    void fetchPresets();
    void fetchSurface();
    void fetchFormula();
    void fetchCriticalPoints();
    void listScenes();
  }, [entered]);

  useEffect(() => {
    if (!entered) {
      return;
    }
    if (!["surface", "gradient", "formula"].includes(activeTab)) {
      return;
    }
    const id = window.setTimeout(() => {
      if (activeTab === "formula") {
        void fetchFormula();
        return;
      }

      void fetchSurface();
      void fetchCriticalPoints();
      if (activeTab === "surface") {
        void fetchFormula();
      }
      if (activeTab === "surface" && tangentPlane) {
        void fetchTangentPlane();
      }
    }, 350);
    return () => window.clearTimeout(id);
  }, [entered, activeTab, expression, density, xRange.min, xRange.max, yRange.min, yRange.max, JSON.stringify(parameters)]);

  useEffect(() => {
    if (!entered) {
      return;
    }
    if (activeTab === "gradient" && !gradientFlow) {
      void fetchGradientFlow("descent");
    } else if (activeTab === "vector" && !vectorField) {
      void fetchVectorField();
    } else if (activeTab === "coordinates" && !coordinateTransform) {
      void fetchCoordinateTransform();
    } else if (activeTab === "integrals" && (!doubleIntegral || !tripleIntegral)) {
      void fetchDoubleIntegral();
      void fetchTripleIntegral();
    }
  }, [
    entered,
    activeTab,
    gradientFlow,
    vectorField,
    coordinateTransform,
    doubleIntegral,
    tripleIntegral,
  ]);

  useEffect(() => {
    if (preset === "analysis") {
      setFocusMode(false);
      setLeftCollapsed(false);
      setRightCollapsed(false);
      setActiveTab("surface");
    } else if (preset === "immersive") {
      setFocusMode(true);
      setActiveTab("surface");
    }
  }, [preset]);

  const mainPanel = useMemo(() => {
    switch (activeTab) {
      case "surface":
      case "gradient":
        return (
          <SurfaceCanvas
            meshData={surfaceMesh}
            tangentPlane={tangentPlane}
            criticalPoints={criticalPoints}
            gradientFlow={activeTab === "gradient" ? gradientFlow : null}
            wireframe={wireframe}
            opacity={opacity}
            onSelectPoint={(x, y) => {
              setSelectedPoint({ x, y });
              void fetchTangentPlane();
            }}
          />
        );
      case "vector":
        return <VectorFieldPanel data={vectorField} />;
      case "coordinates":
        return <CoordinateLabPanel data={coordinateTransform} />;
      case "integrals":
        return <IntegralPanel doubleIntegral={doubleIntegral} tripleIntegral={tripleIntegral} />;
      case "formula":
        return <FormulaPanel formula={formula} />;
      default:
        return null;
    }
  }, [
    activeTab,
    surfaceMesh,
    tangentPlane,
    criticalPoints,
    gradientFlow,
    wireframe,
    opacity,
    vectorField,
    coordinateTransform,
    doubleIntegral,
    tripleIntegral,
    formula
  ]);

  if (!entered) {
    return (
      <LandingPage
        onEnter={() => {
          setEntered(true);
          setBooting(true);
        }}
      />
    );
  }

  const leftHidden = leftCollapsed || focusMode;
  const rightHidden = rightCollapsed || focusMode;

  return (
    <div className="relative h-full w-full overflow-hidden p-3 md:p-4">
      <ComputationalBackground />
      <CinematicLoader visible={booting} />

      <div className="relative z-10 grid h-full min-h-0 grid-rows-[64px_minmax(0,1fr)] gap-3">
        <TopBar
          loading={loading}
          leftCollapsed={leftCollapsed}
          rightCollapsed={rightCollapsed}
          focusMode={focusMode}
          preset={preset}
          onPresetChange={setPreset}
          onToggleLeft={() => setLeftCollapsed((prev) => !prev)}
          onToggleRight={() => setRightCollapsed((prev) => !prev)}
          onToggleFocusMode={() => setFocusMode((prev) => !prev)}
          onFullscreen={() => {
            if (!document.fullscreenElement) {
              void document.documentElement.requestFullscreen();
            } else {
              void document.exitFullscreen();
            }
          }}
          onExportScreenshot={() => {
            const canvas = document.querySelector("canvas");
            if (!canvas) {
              return;
            }
            const link = document.createElement("a");
            link.download = "hypervista-screenshot.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
          }}
          onExportData={() => {
            exportJson("hypervista-data.json", {
              preset,
              expression,
              parameters,
              surfaceMesh,
              tangentPlane,
              criticalPoints,
              gradientFlow,
              vectorField,
              coordinateTransform,
              doubleIntegral,
              tripleIntegral,
              formula,
            });
          }}
          onSaveScene={() => {
            const nextName = window.prompt("Scene name:", sceneName) ?? sceneName;
            setSceneName(nextName);
            void saveScene(nextName);
          }}
          onLoadScene={() => {
            const chosen = window.prompt(`Scene to load (${scenes.join(", ")})`, scenes[0] ?? "");
            if (!chosen) {
              return;
            }
            void loadScene(chosen).then(() => {
              void fetchSurface();
              void fetchFormula();
              void fetchCriticalPoints();
              void fetchVectorField();
              void fetchCoordinateTransform();
              void fetchDoubleIntegral();
              void fetchTripleIntegral();
            });
          }}
        />

        <div
          className="grid h-full min-h-0 gap-3"
          style={{
            gridTemplateColumns: `${leftHidden ? "0px" : "minmax(320px, 360px)"} minmax(0, 1fr) ${rightHidden ? "0px" : "minmax(320px, 380px)"}`
          }}
        >
          <AnimatePresence initial={false}>
            {!leftHidden ? (
              <motion.div
                key="left-panel"
                initial={{ opacity: 0, x: -22 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -22 }}
                transition={{ duration: 0.24 }}
                className="h-full min-h-0 min-w-0"
              >
                <ControlPanel
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  expression={expression}
                  density={density}
                  wireframe={wireframe}
                  opacity={opacity}
                  xRange={xRange}
                  yRange={yRange}
                  parameters={parameters}
                  vectorFx={vectorFx}
                  vectorFy={vectorFy}
                  coordMode={coordMode}
                  coordValues={coordValues}
                  integralExpression={integralExpression}
                  tripleExpression={tripleExpression}
                  setExpression={setExpression}
                  setDensity={setDensity}
                  setWireframe={setWireframe}
                  setOpacity={setOpacity}
                  setRange={setRange}
                  setParameter={setParameter}
                  setVectorExpression={setVectorExpression}
                  setCoordMode={setCoordMode}
                  setCoordValue={setCoordValue}
                  setIntegralExpression={setIntegralExpression}
                  setTripleExpression={setTripleExpression}
                  refreshPrimary={() => {
                    void fetchSurface();
                    void fetchFormula();
                    void fetchCriticalPoints();
                  }}
                  runGradient={() => {
                    void fetchGradientFlow("descent");
                    setActiveTab("gradient");
                  }}
                  runVector={() => {
                    void fetchVectorField();
                    setActiveTab("vector");
                  }}
                  runCoord={() => {
                    void fetchCoordinateTransform();
                    setActiveTab("coordinates");
                  }}
                  runIntegrals={() => {
                    void fetchDoubleIntegral();
                    void fetchTripleIntegral();
                    setActiveTab("integrals");
                  }}
                  runFormula={() => {
                    void fetchFormula();
                    setActiveTab("formula");
                  }}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="h-full min-h-0 min-w-0 overflow-hidden rounded-2xl">
            <Suspense fallback={<div className="h-full w-full bg-slate-950" />}>
              {mainPanel}
            </Suspense>
          </div>

          <AnimatePresence initial={false}>
            {!rightHidden ? (
              <motion.div
                key="right-panel"
                initial={{ opacity: 0, x: 22 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 22 }}
                transition={{ duration: 0.24 }}
                className="h-full min-h-0 min-w-0"
              >
                <InfoPanel
                  mesh={surfaceMesh}
                  tangentPlane={tangentPlane}
                  criticalPoints={criticalPoints}
                  formula={formula}
                  error={error}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
