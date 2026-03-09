import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Html, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Activity, Info, Pause, Play, X, Zap } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";

// ─────────────────────────────────────────────
// Helix path generator (rectangular, not circular)
// ─────────────────────────────────────────────
function buildRectangularHelix(
  cx: number,
  cy: number,
  cz: number,
  width: number,
  height: number,
  depth: number,
  turns: number,
  segments = 200,
): THREE.CatmullRomCurve3 {
  const points: THREE.Vector3[] = [];
  const totalSteps = segments;
  const hw = width / 2;
  const hh = height / 2;

  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = t * turns * Math.PI * 2;
    const normalised = angle % (Math.PI * 2);
    const zOff = (t - 0.5) * depth;

    let x: number;
    let y: number;
    const seg = Math.floor((normalised / (Math.PI * 2)) * 4);
    const local = ((normalised / (Math.PI * 2)) * 4) % 1;

    switch (seg % 4) {
      case 0:
        x = -hw + local * width;
        y = -hh;
        break;
      case 1:
        x = hw;
        y = -hh + local * height;
        break;
      case 2:
        x = hw - local * width;
        y = hh;
        break;
      default:
        x = -hw;
        y = hh - local * height;
        break;
    }

    points.push(new THREE.Vector3(cx + x, cy + y, cz + zOff));
  }

  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
}

// ─────────────────────────────────────────────
// Core E-I shape
// ─────────────────────────────────────────────
function TransformerCore() {
  const coreMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x2a2e35,
        metalness: 0.85,
        roughness: 0.35,
        envMapIntensity: 1.2,
      }),
    [],
  );

  // E-I core: outer rectangle minus two window cutouts
  // Built from individual box segments
  const segments = useMemo(
    () => [
      // Top horizontal bar
      {
        id: "top",
        pos: [0, 1.5, 0] as [number, number, number],
        size: [4.2, 0.4, 1.2] as [number, number, number],
      },
      // Bottom horizontal bar
      {
        id: "bottom",
        pos: [0, -1.5, 0] as [number, number, number],
        size: [4.2, 0.4, 1.2] as [number, number, number],
      },
      // Left vertical post
      {
        id: "left",
        pos: [-1.8, 0, 0] as [number, number, number],
        size: [0.5, 2.6, 1.2] as [number, number, number],
      },
      // Center post
      {
        id: "center",
        pos: [0, 0, 0] as [number, number, number],
        size: [0.5, 2.6, 1.2] as [number, number, number],
      },
      // Right vertical post
      {
        id: "right",
        pos: [1.8, 0, 0] as [number, number, number],
        size: [0.5, 2.6, 1.2] as [number, number, number],
      },
    ],
    [],
  );

  return (
    <group>
      {segments.map((seg) => (
        <mesh
          key={seg.id}
          position={seg.pos}
          castShadow
          receiveShadow
          material={coreMat}
        >
          <boxGeometry args={seg.size} />
        </mesh>
      ))}
    </group>
  );
}

// ─────────────────────────────────────────────
// Winding coil tube
// ─────────────────────────────────────────────
function WindingCoil({
  cx,
  color,
  emissive,
}: { cx: number; color: number; emissive: number }) {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive,
        emissiveIntensity: 0.4,
        metalness: 0.7,
        roughness: 0.2,
      }),
    [color, emissive],
  );

  const curve = useMemo(
    () => buildRectangularHelix(cx, 0, 0, 0.7, 2.4, 0.9, 8, 300),
    [cx],
  );

  return (
    <mesh castShadow material={mat}>
      <tubeGeometry args={[curve, 300, 0.04, 8, false]} />
    </mesh>
  );
}

// ─────────────────────────────────────────────
// Animated current particles on a winding
// ─────────────────────────────────────────────
function CurrentParticles({
  cx,
  color,
  speed,
  count = 16,
  isPlaying,
}: {
  cx: number;
  color: string;
  speed: number;
  count?: number;
  isPlaying: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const offsets = useMemo(
    () => Array.from({ length: count }, (_, i) => i / count),
    [count],
  );

  const curve = useMemo(
    () => buildRectangularHelix(cx, 0, 0, 0.7, 2.4, 0.9, 8, 300),
    [cx],
  );

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.2,
        roughness: 0.1,
        metalness: 0.3,
      }),
    [color],
  );

  const progressRef = useRef(0);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (isPlaying)
      progressRef.current = (progressRef.current + delta * speed * 0.08) % 1;

    offsets.forEach((offset, i) => {
      const t = (progressRef.current + offset) % 1;
      const pt = curve.getPoint(t);
      dummy.position.copy(pt);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.055, 8, 8]} />
      <primitive object={mat} attach="material" />
    </instancedMesh>
  );
}

// ─────────────────────────────────────────────
// Magnetic flux particles through core
// ─────────────────────────────────────────────
function FluxParticles({ isPlaying }: { isPlaying: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = 12;
  const progressRef = useRef(0);

  // Flux path loops through the core: left window up, top bar, right window down, bottom bar
  const fluxPath = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    // Left limb (up)
    for (let i = 0; i <= 20; i++)
      pts.push(new THREE.Vector3(-1.8, -1.2 + (i / 20) * 2.4, 0));
    // Top bar (right)
    for (let i = 0; i <= 20; i++)
      pts.push(new THREE.Vector3(-1.8 + (i / 20) * 3.6, 1.2, 0));
    // Right limb (down)
    for (let i = 0; i <= 20; i++)
      pts.push(new THREE.Vector3(1.8, 1.2 - (i / 20) * 2.4, 0));
    // Bottom bar (left)
    for (let i = 0; i <= 20; i++)
      pts.push(new THREE.Vector3(1.8 - (i / 20) * 3.6, -1.2, 0));
    return new THREE.CatmullRomCurve3(pts, true);
  }, []);

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f59e0b",
        emissive: "#f59e0b",
        emissiveIntensity: 2.0,
        roughness: 0.1,
        metalness: 0.2,
      }),
    [],
  );

  const offsets = useMemo(
    () => Array.from({ length: count }, (_, i) => i / count),
    [],
  );

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (isPlaying)
      progressRef.current = (progressRef.current + delta * 0.18) % 1;

    offsets.forEach((offset, i) => {
      const t = (progressRef.current + offset) % 1;
      const pt = fluxPath.getPoint(t);
      dummy.position.copy(pt);
      dummy.scale.setScalar(0.06);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <primitive object={mat} attach="material" />
    </instancedMesh>
  );
}

// ─────────────────────────────────────────────
// Labels
// ─────────────────────────────────────────────
function Labels({
  ratio,
  primaryV,
  secondaryV,
}: { ratio: number; primaryV: number; secondaryV: number }) {
  return (
    <>
      <Html position={[-1.8, 1.2, 1.4]} center>
        <div
          style={{
            background: "rgba(10,14,26,0.88)",
            border: "1px solid rgba(234,88,12,0.7)",
            borderRadius: "6px",
            padding: "6px 10px",
            color: "#fb923c",
            fontSize: "11px",
            fontFamily: "Sora, sans-serif",
            fontWeight: 600,
            whiteSpace: "nowrap",
            boxShadow: "0 0 12px rgba(234,88,12,0.4)",
            pointerEvents: "none",
          }}
        >
          Primary Winding
          <br />
          <span style={{ color: "#fbbf24", fontSize: "13px" }}>
            V₁ = {primaryV}V
          </span>
        </div>
      </Html>

      <Html position={[1.8, 1.2, 1.4]} center>
        <div
          style={{
            background: "rgba(10,14,26,0.88)",
            border: "1px solid rgba(59,130,246,0.7)",
            borderRadius: "6px",
            padding: "6px 10px",
            color: "#60a5fa",
            fontSize: "11px",
            fontFamily: "Sora, sans-serif",
            fontWeight: 600,
            whiteSpace: "nowrap",
            boxShadow: "0 0 12px rgba(59,130,246,0.4)",
            pointerEvents: "none",
          }}
        >
          Secondary Winding
          <br />
          <span style={{ color: "#a78bfa", fontSize: "13px" }}>
            V₂ = {secondaryV}V
          </span>
        </div>
      </Html>

      <Html position={[0, -2.1, 0.8]} center>
        <div
          style={{
            background: "rgba(10,14,26,0.85)",
            border: "1px solid rgba(100,116,139,0.6)",
            borderRadius: "6px",
            padding: "5px 10px",
            color: "#94a3b8",
            fontSize: "10px",
            fontFamily: "Sora, sans-serif",
            fontWeight: 500,
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          ⬆ Iron Core (Silicon Steel)
        </div>
      </Html>

      <Html position={[0, 2.3, 0]} center>
        <div
          style={{
            background: "rgba(10,14,26,0.85)",
            border: "1px solid rgba(245,158,11,0.5)",
            borderRadius: "6px",
            padding: "5px 10px",
            color: "#fbbf24",
            fontSize: "10px",
            fontFamily: "Sora, sans-serif",
            fontWeight: 500,
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          ⚡ Magnetic Flux → N₁:{Math.round(10)} / N₂:{Math.round(10 * ratio)}
        </div>
      </Html>
    </>
  );
}

// ─────────────────────────────────────────────
// Full 3D scene
// ─────────────────────────────────────────────
function TransformerScene({
  ratio,
  isPlaying,
  primaryV,
  secondaryV,
}: {
  ratio: number;
  isPlaying: boolean;
  primaryV: number;
  secondaryV: number;
}) {
  const primarySpeed = 1.0;
  const secondarySpeed = 1.0 / ratio; // more turns → slower particle movement (higher voltage)

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.35} color="#c8d4f0" />
      <directionalLight
        position={[5, 8, 4]}
        intensity={1.2}
        castShadow
        color="#ffffff"
      />
      <pointLight
        position={[-2.5, 0.5, 2]}
        intensity={3}
        distance={6}
        color="#f97316"
      />
      <pointLight
        position={[2.5, 0.5, 2]}
        intensity={3}
        distance={6}
        color="#3b82f6"
      />
      <pointLight
        position={[0, 3, 2]}
        intensity={1.5}
        distance={8}
        color="#f59e0b"
      />

      {/* Core */}
      <TransformerCore />

      {/* Windings */}
      <WindingCoil cx={-0.9} color={0xcd7f32} emissive={0xf97316} />
      <WindingCoil cx={0.9} color={0x8ab4d0} emissive={0x3b82f6} />

      {/* Flux */}
      <FluxParticles isPlaying={isPlaying} />

      {/* Primary particles */}
      <CurrentParticles
        cx={-0.9}
        color="#ff8c42"
        speed={primarySpeed}
        count={16}
        isPlaying={isPlaying}
      />

      {/* Secondary particles */}
      <CurrentParticles
        cx={0.9}
        color="#60a5fa"
        speed={secondarySpeed}
        count={16}
        isPlaying={isPlaying}
      />

      {/* HTML Labels */}
      <Labels ratio={ratio} primaryV={primaryV} secondaryV={secondaryV} />

      {/* Ground grid */}
      <gridHelper
        args={[14, 14, "#1e293b", "#0f172a"]}
        position={[0, -2.5, 0]}
      />
    </>
  );
}

// ─────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────
export default function TransformerViz() {
  const [ratio, setRatio] = useState(2);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showInfo, setShowInfo] = useState(false);

  const primaryV = 230;
  const secondaryV = Math.round(primaryV * ratio);
  const n1 = 10;
  const n2 = Math.round(n1 * ratio);

  const handleRatioChange = useCallback((vals: number[]) => {
    setRatio(vals[0]);
  }, []);

  return (
    <div
      className="relative w-screen h-screen overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #050a14 0%, #0a0f1e 60%, #050a14 100%)",
        fontFamily: "Sora, sans-serif",
      }}
    >
      {/* Header */}
      <div
        className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3"
        style={{
          background: "rgba(5,10,20,0.9)",
          borderBottom: "1px solid rgba(59,130,246,0.2)",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Zap size={18} className="text-amber-400" />
            <span
              style={{
                fontFamily: "Bricolage Grotesque, sans-serif",
                fontSize: "1rem",
                fontWeight: 700,
                color: "#f8fafc",
                letterSpacing: "0.02em",
              }}
            >
              Electrical Current Transformer
            </span>
          </div>
          <Badge
            variant="outline"
            style={{
              borderColor: "rgba(59,130,246,0.4)",
              color: "#60a5fa",
              fontSize: "10px",
              padding: "1px 6px",
            }}
          >
            3D Interactive
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span style={{ fontSize: "11px", color: "#64748b" }}>
            Drag to orbit • Scroll to zoom
          </span>
          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all"
            style={{
              background: showInfo
                ? "rgba(59,130,246,0.2)"
                : "rgba(30,41,59,0.8)",
              border: "1px solid rgba(59,130,246,0.3)",
              color: "#93c5fd",
            }}
          >
            <Info size={13} />
            How It Works
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div data-ocid="transformer.canvas_target" className="w-full h-full">
        <Canvas
          camera={{ position: [4, 3, 6], fov: 50 }}
          shadows
          gl={{ antialias: true, alpha: false }}
          style={{ background: "transparent" }}
        >
          <TransformerScene
            ratio={ratio}
            isPlaying={isPlaying}
            primaryV={primaryV}
            secondaryV={secondaryV}
          />
          <OrbitControls
            enableDamping
            dampingFactor={0.08}
            minDistance={3}
            maxDistance={14}
            target={[0, 0, 0]}
          />
        </Canvas>
      </div>

      {/* Controls Panel */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-full max-w-xl px-4">
        <div
          style={{
            background: "rgba(5,10,22,0.92)",
            border: "1px solid rgba(59,130,246,0.25)",
            borderRadius: "12px",
            padding: "16px 20px",
            boxShadow:
              "0 8px 32px rgba(0,0,0,0.5), 0 0 20px rgba(59,130,246,0.08)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Stats row */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            {[
              { label: "N₁ (Primary)", value: `${n1}`, color: "#f97316" },
              { label: "N₂ (Secondary)", value: `${n2}`, color: "#60a5fa" },
              { label: "V₁ Input", value: `${primaryV}V`, color: "#fbbf24" },
              { label: "V₂ Output", value: `${secondaryV}V`, color: "#a78bfa" },
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center">
                <div
                  style={{
                    fontSize: "9px",
                    color: "#475569",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    marginBottom: "2px",
                  }}
                >
                  {label}
                </div>
                <div
                  style={{
                    fontSize: "18px",
                    fontWeight: 700,
                    color,
                    fontFamily: "Geist Mono, monospace",
                    lineHeight: 1,
                  }}
                >
                  {value}
                </div>
              </div>
            ))}
          </div>

          {/* Slider + Play/Pause */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between items-center mb-2">
                <span
                  style={{
                    fontSize: "10px",
                    color: "#64748b",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  Turns Ratio (1:{ratio.toFixed(1)})
                </span>
                <span style={{ fontSize: "10px", color: "#475569" }}>
                  1:1 → 1:10
                </span>
              </div>
              <Slider
                data-ocid="transformer.turns_ratio.input"
                min={1}
                max={10}
                step={0.5}
                value={[ratio]}
                onValueChange={handleRatioChange}
                className="w-full"
              />
            </div>

            <button
              type="button"
              data-ocid="transformer.play_pause.toggle"
              onClick={() => setIsPlaying((v) => !v)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all"
              style={{
                background: isPlaying
                  ? "rgba(251,191,36,0.15)"
                  : "rgba(34,197,94,0.15)",
                border: isPlaying
                  ? "1px solid rgba(251,191,36,0.4)"
                  : "1px solid rgba(34,197,94,0.4)",
                color: isPlaying ? "#fbbf24" : "#4ade80",
                minWidth: "90px",
              }}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {isPlaying ? "Pause" : "Play"}
            </button>
          </div>
        </div>
      </div>

      {/* Info Panel */}
      {showInfo && (
        <div
          data-ocid="transformer.info.panel"
          className="absolute top-16 right-4 z-30 w-80"
          style={{
            background: "rgba(5,10,22,0.95)",
            border: "1px solid rgba(59,130,246,0.25)",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
            backdropFilter: "blur(16px)",
          }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity size={15} style={{ color: "#60a5fa" }} />
              <span
                style={{
                  fontWeight: 700,
                  fontSize: "13px",
                  color: "#f1f5f9",
                  fontFamily: "Bricolage Grotesque, sans-serif",
                }}
              >
                How Transformers Work
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowInfo(false)}
              style={{
                color: "#475569",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "2px",
              }}
            >
              <X size={14} />
            </button>
          </div>

          <p
            style={{
              fontSize: "12px",
              color: "#94a3b8",
              lineHeight: 1.6,
              marginBottom: "12px",
            }}
          >
            A transformer transfers electrical energy between circuits using{" "}
            <span style={{ color: "#fbbf24" }}>electromagnetic induction</span>.
            Alternating current in the primary winding creates a changing
            magnetic flux through the iron core.
          </p>
          <p
            style={{
              fontSize: "12px",
              color: "#94a3b8",
              lineHeight: 1.6,
              marginBottom: "12px",
            }}
          >
            This flux induces a voltage in the secondary winding proportional to
            the turns ratio:
          </p>

          <div
            style={{
              background: "rgba(59,130,246,0.08)",
              border: "1px solid rgba(59,130,246,0.2)",
              borderRadius: "8px",
              padding: "10px 14px",
              marginBottom: "12px",
              textAlign: "center",
            }}
          >
            <span
              style={{
                fontFamily: "Geist Mono, monospace",
                fontSize: "14px",
                color: "#a78bfa",
              }}
            >
              V₂ / V₁ = N₂ / N₁
            </span>
            <div
              style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}
            >
              {secondaryV}V / {primaryV}V = {n2} / {n1}
            </div>
          </div>

          <div className="space-y-2">
            {[
              {
                dot: "#f97316",
                text: "Orange particles = primary current flow",
              },
              {
                dot: "#60a5fa",
                text: "Blue particles = induced secondary current",
              },
              { dot: "#f59e0b", text: "Yellow dots = magnetic flux in core" },
            ].map(({ dot, text }) => (
              <div key={text} className="flex items-center gap-2">
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: dot,
                    flexShrink: 0,
                    boxShadow: `0 0 6px ${dot}`,
                  }}
                />
                <span style={{ fontSize: "11px", color: "#64748b" }}>
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="absolute bottom-0 right-4 z-10 pb-2">
        <span style={{ fontSize: "10px", color: "rgba(100,116,139,0.5)" }}>
          © {new Date().getFullYear()} Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#60a5fa", textDecoration: "none" }}
          >
            caffeine.ai
          </a>
        </span>
      </div>
    </div>
  );
}
