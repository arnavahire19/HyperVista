import { Canvas, useFrame } from "@react-three/fiber";
import { Line, MeshReflectorMaterial, OrbitControls, Sparkles } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import type { CriticalPointResponse, GradientFlowResponse, SurfaceMeshResponse, TangentPlaneResponse } from "../../types/math";

type Props = {
  meshData: SurfaceMeshResponse | null;
  tangentPlane: TangentPlaneResponse | null;
  criticalPoints: CriticalPointResponse | null;
  gradientFlow: GradientFlowResponse | null;
  wireframe: boolean;
  opacity: number;
  onSelectPoint: (x: number, y: number) => void;
};

function buildGeometry(meshData: SurfaceMeshResponse): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const rows = meshData.y_values.length;
  const cols = meshData.x_values.length;
  const positions = new Float32Array(rows * cols * 3);
  let ptr = 0;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const z = meshData.z_values[row][col];
      positions[ptr++] = meshData.x_values[col];
      positions[ptr++] = Number.isFinite(z) ? z : 0;
      positions[ptr++] = meshData.y_values[row];
    }
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(meshData.faces.flat());
  geometry.computeVertexNormals();
  return geometry;
}

function buildPlaneGeometry(payload: TangentPlaneResponse): THREE.BufferGeometry {
  const rows = payload.y_values.length;
  const cols = payload.x_values.length;
  const positions = new Float32Array(rows * cols * 3);
  let ptr = 0;
  const indices: number[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      positions[ptr++] = payload.x_values[col];
      positions[ptr++] = payload.z_values[row][col];
      positions[ptr++] = payload.y_values[row];
    }
  }
  for (let row = 0; row < rows - 1; row += 1) {
    for (let col = 0; col < cols - 1; col += 1) {
      const p1 = row * cols + col;
      const p2 = p1 + 1;
      const p3 = p1 + cols;
      const p4 = p3 + 1;
      indices.push(p1, p2, p3, p2, p4, p3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function CinematicLights() {
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const rimLight = useRef<THREE.DirectionalLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (keyLight.current) {
      keyLight.current.position.x = 10 + Math.sin(t * 0.35) * 2.2;
      keyLight.current.position.z = 8 + Math.cos(t * 0.34) * 2.2;
    }
    if (rimLight.current) {
      rimLight.current.position.x = -9 + Math.cos(t * 0.28) * 1.8;
      rimLight.current.position.z = -8 + Math.sin(t * 0.3) * 1.8;
    }
  });

  return (
    <>
      <ambientLight intensity={0.27} />
      <directionalLight ref={keyLight} position={[10, 16, 8]} intensity={1.1} color="#8fb5ff" />
      <directionalLight ref={rimLight} position={[-9, 12, -8]} intensity={0.8} color="#62ebff" />
      <pointLight position={[0, 6, 0]} color="#b88fff" intensity={0.32} />
    </>
  );
}

export function SurfaceCanvas({
  meshData,
  tangentPlane,
  criticalPoints,
  gradientFlow,
  wireframe,
  opacity,
  onSelectPoint
}: Props) {
  const meshGeometry = useMemo(() => (meshData ? buildGeometry(meshData) : null), [meshData]);
  const tangentGeometry = useMemo(() => (tangentPlane ? buildPlaneGeometry(tangentPlane) : null), [tangentPlane]);

  return (
    <div className="h-full w-full">
      <Canvas camera={{ position: [8.5, 6.4, 8.4], fov: 46 }} dpr={[1, 1.8]} gl={{ antialias: true, alpha: false }}>
        <color attach="background" args={["#050914"]} />
        <fog attach="fog" args={["#050914", 10, 46]} />
        <CinematicLights />
        <Sparkles count={120} scale={18} size={2.4} speed={0.22} color="#81ecff" />

        {meshGeometry ? (
          <mesh
            geometry={meshGeometry}
            onClick={(event) => {
              event.stopPropagation();
              onSelectPoint(event.point.x, event.point.z);
            }}
          >
            <meshStandardMaterial
              color="#61dcff"
              roughness={0.19}
              metalness={0.15}
              emissive="#1ebeff"
              emissiveIntensity={0.24}
              transparent
              opacity={opacity}
              wireframe={wireframe}
            />
          </mesh>
        ) : null}

        {tangentGeometry ? (
          <mesh geometry={tangentGeometry}>
            <meshStandardMaterial
              color="#cb97ff"
              transparent
              opacity={0.45}
              roughness={0.3}
              emissive="#9f8aff"
              emissiveIntensity={0.24}
            />
          </mesh>
        ) : null}

        {criticalPoints?.points.map((point, idx) => (
          <mesh key={`${point.x}-${point.y}-${idx}`} position={[point.x, point.z, point.y]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial
              color={
                point.type === "local_minimum"
                  ? "#45ffbe"
                  : point.type === "local_maximum"
                    ? "#ff82cc"
                    : point.type === "saddle_point"
                      ? "#ffd370"
                      : "#d4d4d4"
              }
              emissive="#ffffff"
              emissiveIntensity={0.3}
            />
          </mesh>
        ))}

        {gradientFlow?.trails.slice(0, 100).map((trail, idx) => (
          <Line
            key={idx}
            points={trail.map((p) => [p[0], p[2], p[1]])}
            color={gradientFlow.mode === "ascent" ? "#69e7ff" : "#ff8cd2"}
            lineWidth={0.9}
            transparent
            opacity={0.84}
          />
        ))}

        <mesh position={[0, -2.7, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[36, 36]} />
          <MeshReflectorMaterial
            color="#0a1120"
            blur={[420, 120]}
            mixBlur={1}
            mixStrength={0.45}
            mirror={0.2}
            depthScale={0.35}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.35}
            metalness={0.35}
            roughness={0.7}
          />
        </mesh>
        <gridHelper args={[18, 24, "#2a4a7f", "#1a2d4d"]} position={[0, -2.68, 0]} />

        <OrbitControls
          makeDefault
          enablePan
          enableRotate
          enableZoom
          dampingFactor={0.08}
          enableDamping
          rotateSpeed={0.62}
          panSpeed={0.74}
          zoomSpeed={0.8}
        />
      </Canvas>
    </div>
  );
}

