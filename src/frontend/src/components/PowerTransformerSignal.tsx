import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Html, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Activity, Radio, Zap } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AdditiveBlending } from "three";

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────
const COPPER_COLOR = 0xcd7f32;
const COPPER_EMISSIVE = 0xf97316;
const GOLD_COLOR = 0xd4af37;
const GOLD_EMISSIVE = 0xfbbf24;
const STEEL_COLOR = 0x2a3040;
const SIGNAL_RING_COLOR = 0x00d4ff;

// ─────────────────────────────────────────────
// Helix path generator
// ─────────────────────────────────────────────
function buildHelix(cx: number, turns: number): THREE.CatmullRomCurve3 {
  const points: THREE.Vector3[] = [];
  const segments = 300;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = t * turns * Math.PI * 2;
    const hw = 0.35;
    const hh = 1.2;
    const normalised = angle % (Math.PI * 2);
    const zOff = (t - 0.5) * 1.0;
    const seg = Math.floor((normalised / (Math.PI * 2)) * 4);
    const local = ((normalised / (Math.PI * 2)) * 4) % 1;
    let x: number;
    let y: number;
    switch (seg % 4) {
      case 0:
        x = -hw + local * hw * 2;
        y = -hh;
        break;
      case 1:
        x = hw;
        y = -hh + local * hh * 2;
        break;
      case 2:
        x = hw - local * hw * 2;
        y = hh;
        break;
      default:
        x = -hw;
        y = hh - local * hh * 2;
        break;
    }
    points.push(new THREE.Vector3(cx + x, y, zOff));
  }
  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
}

// ─────────────────────────────────────────────
// Iron Core — tall vertical E-I shape
// ─────────────────────────────────────────────
function IronCore() {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: STEEL_COLOR,
        metalness: 0.9,
        roughness: 0.3,
        emissive: new THREE.Color(0x1a2030),
        emissiveIntensity: 0.5,
      }),
    [],
  );

  const segs = useMemo(
    () => [
      {
        id: "top",
        pos: [0, 1.7, 0] as [number, number, number],
        size: [3.0, 0.35, 1.0] as [number, number, number],
      },
      {
        id: "bottom",
        pos: [0, -1.7, 0] as [number, number, number],
        size: [3.0, 0.35, 1.0] as [number, number, number],
      },
      {
        id: "left",
        pos: [-1.25, 0, 0] as [number, number, number],
        size: [0.45, 3.0, 1.0] as [number, number, number],
      },
      {
        id: "center",
        pos: [0, 0, 0] as [number, number, number],
        size: [0.45, 3.0, 1.0] as [number, number, number],
      },
      {
        id: "right",
        pos: [1.25, 0, 0] as [number, number, number],
        size: [0.45, 3.0, 1.0] as [number, number, number],
      },
    ],
    [],
  );

  return (
    <group>
      {segs.map((s) => (
        <mesh
          key={s.id}
          position={s.pos}
          castShadow
          receiveShadow
          material={mat}
        >
          <boxGeometry args={s.size} />
        </mesh>
      ))}
    </group>
  );
}

// ─────────────────────────────────────────────
// Winding coil
// ─────────────────────────────────────────────
function WindingCoil({
  cx,
  color,
  emissive,
  turns,
}: {
  cx: number;
  color: number;
  emissive: number;
  turns: number;
}) {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive,
        emissiveIntensity: 0.6,
        metalness: 0.8,
        roughness: 0.15,
      }),
    [color, emissive],
  );

  const curve = useMemo(() => buildHelix(cx, turns), [cx, turns]);

  return (
    <mesh castShadow material={mat}>
      <tubeGeometry args={[curve, 300, 0.038, 10, false]} />
    </mesh>
  );
}

// ─────────────────────────────────────────────
// Current flow particles
// ─────────────────────────────────────────────
function CurrentParticles({
  cx,
  color,
  speed,
  turns,
  count = 18,
}: {
  cx: number;
  color: string;
  speed: number;
  turns: number;
  count?: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const offsets = useMemo(
    () => Array.from({ length: count }, (_, i) => i / count),
    [count],
  );
  const curve = useMemo(() => buildHelix(cx, turns), [cx, turns]);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 2.0,
        roughness: 0.1,
        metalness: 0.2,
      }),
    [color],
  );
  const progressRef = useRef(0);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    progressRef.current = (progressRef.current + delta * speed * 0.07) % 1;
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
      <sphereGeometry args={[0.06, 8, 8]} />
      <primitive object={mat} attach="material" />
    </instancedMesh>
  );
}

// ─────────────────────────────────────────────
// EM Signal Ring — phone tower style arc
// ─────────────────────────────────────────────
function SignalRing({
  index,
  totalRings,
  frequency,
  signalStrength,
}: {
  index: number;
  totalRings: number;
  frequency: number;
  signalStrength: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  // Each ring starts with an offset phase
  const phaseOffset = index / totalRings;
  const maxRadius = 2.0 + index * 0.7;
  const baseSpeed = frequency / 50; // normalized frequency

  useFrame(({ clock }) => {
    if (!meshRef.current || !matRef.current) return;

    // Each ring cycles through its expansion independently
    const t = (clock.elapsedTime * baseSpeed * 0.5 + phaseOffset) % 1;

    // Scale from small to maxRadius
    const scale = 0.3 + t * maxRadius * (signalStrength / 100);
    meshRef.current.scale.setScalar(scale);

    // Opacity fades out as ring expands
    const opacity = Math.max(0, (1 - t) * 0.75 * (signalStrength / 100));
    matRef.current.opacity = opacity;
  });

  return (
    <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <torusGeometry args={[1, 0.018, 16, 80]} />
      <meshBasicMaterial
        ref={matRef}
        color={SIGNAL_RING_COLOR}
        transparent
        opacity={0.6}
        side={THREE.DoubleSide}
        blending={AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────
// EM Field glow sphere
// ─────────────────────────────────────────────
function EMFieldGlow({ signalStrength }: { signalStrength: number }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.elapsedTime;
    const pulse = 0.8 + Math.sin(t * 2.5) * 0.15;
    const strength = signalStrength / 100;
    meshRef.current.scale.setScalar(pulse * strength);
  });

  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: 0x0044ff,
        transparent: true,
        opacity: 0.04,
        side: THREE.BackSide,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[3.5, 32, 32]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

// ─────────────────────────────────────────────
// Signal Tower Antenna on top of core
// ─────────────────────────────────────────────
function SignalTower() {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x8090a0,
        metalness: 0.9,
        roughness: 0.2,
        emissive: new THREE.Color(0x00d4ff),
        emissiveIntensity: 0.2,
      }),
    [],
  );

  const tipMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0xff2222,
        emissive: new THREE.Color(0xff0000),
        emissiveIntensity: 2.0,
        metalness: 0.3,
        roughness: 0.2,
      }),
    [],
  );

  return (
    <group position={[0, 2.5, 0]}>
      {/* Main vertical mast */}
      <mesh material={mat} castShadow>
        <cylinderGeometry args={[0.04, 0.08, 1.8, 12]} />
      </mesh>
      {/* Cross arms */}
      <mesh
        material={mat}
        position={[0, 0.2, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.02, 0.02, 0.8, 8]} />
      </mesh>
      <mesh
        material={mat}
        position={[0, -0.1, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.02, 0.02, 1.1, 8]} />
      </mesh>
      <mesh
        material={mat}
        position={[0, -0.4, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.02, 0.02, 1.4, 8]} />
      </mesh>
      {/* Blinking tip */}
      <mesh material={tipMat} position={[0, 0.95, 0]}>
        <sphereGeometry args={[0.05, 8, 8]} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────
// Blinking antenna light
// ─────────────────────────────────────────────
function AntennaLight({ frequency }: { frequency: number }) {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (!lightRef.current) return;
    const blinkRate = frequency / 10;
    const on = Math.sin(clock.elapsedTime * blinkRate) > 0.7;
    lightRef.current.intensity = on ? 3.0 : 0.1;
  });

  return (
    <pointLight
      ref={lightRef}
      position={[0, 4.4, 0]}
      color="#ff2020"
      intensity={2.0}
      distance={3}
    />
  );
}

// ─────────────────────────────────────────────
// Flux particles through core
// ─────────────────────────────────────────────
function FluxParticles({ speed }: { speed: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = 14;
  const progressRef = useRef(0);

  const fluxPath = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++)
      pts.push(new THREE.Vector3(-1.25, -1.4 + (i / 20) * 2.8, 0));
    for (let i = 0; i <= 20; i++)
      pts.push(new THREE.Vector3(-1.25 + (i / 20) * 2.5, 1.4, 0));
    for (let i = 0; i <= 20; i++)
      pts.push(new THREE.Vector3(1.25, 1.4 - (i / 20) * 2.8, 0));
    for (let i = 0; i <= 20; i++)
      pts.push(new THREE.Vector3(1.25 - (i / 20) * 2.5, -1.4, 0));
    return new THREE.CatmullRomCurve3(pts, true);
  }, []);

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f59e0b",
        emissive: "#f59e0b",
        emissiveIntensity: 2.5,
        roughness: 0.1,
        metalness: 0.1,
      }),
    [],
  );

  const offsets = useMemo(
    () => Array.from({ length: count }, (_, i) => i / count),
    [],
  );

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    progressRef.current = (progressRef.current + delta * speed * 0.15) % 1;
    offsets.forEach((offset, i) => {
      const t = (progressRef.current + offset) % 1;
      const pt = fluxPath.getPoint(t);
      dummy.position.copy(pt);
      dummy.scale.setScalar(0.065);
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
// Floating HTML labels
// ─────────────────────────────────────────────
function SceneLabels({ outputV }: { outputV: number }) {
  const labelStyle = (borderColor: string, color: string) => ({
    background: "rgba(5,8,20,0.90)",
    border: `1px solid ${borderColor}`,
    borderRadius: "6px",
    padding: "5px 9px",
    color,
    fontSize: "10px",
    fontFamily: "Sora, sans-serif",
    fontWeight: 600 as const,
    whiteSpace: "nowrap" as const,
    boxShadow: `0 0 10px ${borderColor}60`,
    pointerEvents: "none" as const,
  });

  return (
    <>
      <Html position={[-1.8, 0, 1.2]} center>
        <div style={labelStyle("rgba(249,115,22,0.8)", "#fb923c")}>
          Primary Coil
          <br />
          <span style={{ color: "#fbbf24", fontSize: "12px" }}>AC Input</span>
        </div>
      </Html>
      <Html position={[1.8, 0, 1.2]} center>
        <div style={labelStyle("rgba(0,212,255,0.8)", "#00d4ff")}>
          Secondary Coil
          <br />
          <span style={{ color: "#a5f3fc", fontSize: "12px" }}>
            {outputV}V Out
          </span>
        </div>
      </Html>
      <Html position={[0, -2.4, 0.7]} center>
        <div style={labelStyle("rgba(100,116,139,0.5)", "#94a3b8")}>
          ⬆ Iron Core
        </div>
      </Html>
      <Html position={[2.5, 3.8, 0]} center>
        <div style={labelStyle("rgba(0,212,255,0.6)", "#67e8f9")}>
          Signal Output
          <br />
          <span style={{ fontSize: "9px", color: "#94a3b8" }}>EM Field</span>
        </div>
      </Html>
      <Html position={[-2.8, 1.5, 0]} center>
        <div style={labelStyle("rgba(99,102,241,0.6)", "#a5b4fc")}>
          EM Field
        </div>
      </Html>
    </>
  );
}

// ─────────────────────────────────────────────
// Full 3D Scene
// ─────────────────────────────────────────────
function TransformerSignalScene({
  voltage,
  frequency,
  turnsRatio,
  signalStrength,
}: {
  voltage: 110 | 220;
  frequency: number;
  turnsRatio: number;
  signalStrength: number;
}) {
  const primaryTurns = 8;
  const secondaryTurns = Math.max(
    2,
    Math.round((primaryTurns * turnsRatio) / 2),
  );
  const outputV = Math.round(voltage * turnsRatio);
  const particleSpeed = frequency / 50;

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.2} color="#c8d4f0" />
      <directionalLight
        position={[6, 10, 5]}
        intensity={1.0}
        castShadow
        color="#ffffff"
      />
      <pointLight
        position={[-2.0, 0, 2]}
        intensity={4}
        distance={7}
        color="#f97316"
      />
      <pointLight
        position={[2.0, 0, 2]}
        intensity={4}
        distance={7}
        color="#00d4ff"
      />
      <pointLight
        position={[0, 3, 0]}
        intensity={2}
        distance={8}
        color="#fbbf24"
      />
      <AntennaLight frequency={frequency} />

      {/* Core structure */}
      <IronCore />

      {/* Windings */}
      <WindingCoil
        cx={-0.88}
        color={COPPER_COLOR}
        emissive={COPPER_EMISSIVE}
        turns={primaryTurns}
      />
      <WindingCoil
        cx={0.88}
        color={GOLD_COLOR}
        emissive={GOLD_EMISSIVE}
        turns={secondaryTurns}
      />

      {/* Particles */}
      <FluxParticles speed={particleSpeed} />
      <CurrentParticles
        cx={-0.88}
        color="#ff8c42"
        speed={particleSpeed}
        turns={primaryTurns}
        count={18}
      />
      <CurrentParticles
        cx={0.88}
        color="#00d4ff"
        speed={particleSpeed / turnsRatio}
        turns={secondaryTurns}
        count={14}
      />

      {/* Signal tower on top */}
      <SignalTower />

      {/* EM Signal rings — phone tower style */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <SignalRing
          key={`ring-${i}`}
          index={i}
          totalRings={7}
          frequency={frequency}
          signalStrength={signalStrength}
        />
      ))}

      {/* EM field glow */}
      <EMFieldGlow signalStrength={signalStrength} />

      {/* Labels */}
      <SceneLabels outputV={outputV} />

      {/* Ground grid */}
      <gridHelper
        args={[16, 20, "#0f1a2e", "#060c18"]}
        position={[0, -2.8, 0]}
      />
    </>
  );
}

// ─────────────────────────────────────────────
// Signal strength indicator bars
// ─────────────────────────────────────────────
function SignalBars({ strength }: { strength: number }) {
  const active = Math.ceil((strength / 100) * 5);
  return (
    <div className="flex items-end gap-0.5 h-5">
      {[1, 2, 3, 4, 5].map((bar) => (
        <div
          key={bar}
          style={{
            width: 4,
            height: `${bar * 20}%`,
            borderRadius: 2,
            background:
              bar <= active
                ? `oklch(0.7 0.2 ${195 + bar * 4})`
                : "rgba(255,255,255,0.1)",
            transition: "background 0.2s",
          }}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// Main exported component
// ─────────────────────────────────────────────
export default function PowerTransformerSignal() {
  const [voltage, setVoltage] = useState<110 | 220>(220);
  const [frequency, setFrequency] = useState(50);
  const [turnsRatio, setTurnsRatio] = useState(2);
  const [signalStrength, setSignalStrength] = useState(75);

  const outputV = Math.round(voltage * turnsRatio);

  return (
    <div
      className="relative w-screen h-screen overflow-hidden"
      style={{
        background: "#050510",
        fontFamily: "Sora, sans-serif",
      }}
    >
      {/* Deep space starfield bg */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(0,80,180,0.12) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(0,180,255,0.05) 0%, transparent 50%)",
        }}
      />

      {/* ── Header ── */}
      <header
        className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-5 py-3"
        style={{
          background: "rgba(5,5,16,0.88)",
          borderBottom: "1px solid rgba(0,212,255,0.18)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Radio size={17} className="text-cyan-400 animate-pulse" />
            <span
              style={{
                fontFamily: "Bricolage Grotesque, sans-serif",
                fontSize: "1rem",
                fontWeight: 700,
                color: "#e2f0ff",
                letterSpacing: "0.03em",
              }}
            >
              Power Supply Transformer
            </span>
          </div>
          <span
            style={{
              fontSize: "10px",
              color: "#00d4ff",
              border: "1px solid rgba(0,212,255,0.35)",
              borderRadius: "4px",
              padding: "1px 7px",
              letterSpacing: "0.1em",
              fontFamily: "Geist Mono, monospace",
            }}
          >
            3D SIGNAL
          </span>
        </div>
        <div className="flex items-center gap-3">
          <SignalBars strength={signalStrength} />
          <div className="flex items-center gap-1.5">
            <Activity size={13} style={{ color: "#4ade80" }} />
            <span style={{ fontSize: "10px", color: "#64748b" }}>
              {frequency} Hz · {voltage}V
            </span>
          </div>
          <span style={{ fontSize: "10px", color: "#334155" }}>
            Drag to orbit · Scroll to zoom
          </span>
        </div>
      </header>

      {/* ── 3D Canvas ── */}
      <div data-ocid="transformer.canvas_target" className="w-full h-full">
        <Canvas
          camera={{ position: [0, 3, 8], fov: 52 }}
          shadows
          gl={{ antialias: true, alpha: false }}
          style={{ background: "transparent" }}
        >
          <TransformerSignalScene
            voltage={voltage}
            frequency={frequency}
            turnsRatio={turnsRatio}
            signalStrength={signalStrength}
          />
          <OrbitControls
            enableDamping
            dampingFactor={0.07}
            minDistance={3}
            maxDistance={18}
            target={[0, 1, 0]}
          />
        </Canvas>
      </div>

      {/* ── Controls Panel (right side) ── */}
      <aside
        className="absolute top-16 right-4 bottom-12 z-20 flex flex-col gap-4"
        style={{ width: 220 }}
      >
        {/* Output voltage display — hero card */}
        <div
          data-ocid="transformer.output_display"
          style={{
            background: "rgba(0,10,30,0.88)",
            border: "1px solid rgba(0,212,255,0.3)",
            borderRadius: "12px",
            padding: "14px 16px",
            backdropFilter: "blur(14px)",
            boxShadow:
              "0 0 30px rgba(0,212,255,0.12), 0 4px 24px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              fontSize: "9px",
              color: "#475569",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              marginBottom: "4px",
              fontFamily: "Geist Mono, monospace",
            }}
          >
            Output Voltage
          </div>
          <div
            style={{
              fontSize: "40px",
              fontWeight: 800,
              fontFamily: "Geist Mono, monospace",
              color: "#00d4ff",
              lineHeight: 1,
              textShadow: "0 0 20px rgba(0,212,255,0.6)",
            }}
          >
            {outputV}
            <span
              style={{
                fontSize: "16px",
                fontWeight: 400,
                color: "#64748b",
                marginLeft: 3,
              }}
            >
              V
            </span>
          </div>
          <div style={{ fontSize: "10px", color: "#334155", marginTop: 4 }}>
            {voltage}V × {turnsRatio}:1 ratio
          </div>
        </div>

        {/* Controls card */}
        <div
          style={{
            background: "rgba(5,8,20,0.85)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "12px",
            padding: "16px",
            backdropFilter: "blur(14px)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {/* Voltage toggle */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label
                style={{
                  fontSize: "10px",
                  color: "#94a3b8",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  display: "block",
                  marginBottom: 2,
                  fontFamily: "Geist Mono, monospace",
                }}
              >
                Input Voltage
              </Label>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#f97316",
                  fontFamily: "Geist Mono, monospace",
                }}
              >
                {voltage}V
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ fontSize: "10px", color: "#475569" }}>110</span>
              <Switch
                data-ocid="transformer.voltage_toggle"
                checked={voltage === 220}
                onCheckedChange={(v) => setVoltage(v ? 220 : 110)}
              />
              <span style={{ fontSize: "10px", color: "#475569" }}>220</span>
            </div>
          </div>

          {/* Turns ratio */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <Label
                style={{
                  fontSize: "10px",
                  color: "#94a3b8",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontFamily: "Geist Mono, monospace",
                }}
              >
                Turns Ratio
              </Label>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#00d4ff",
                  fontFamily: "Geist Mono, monospace",
                }}
              >
                1:{turnsRatio}
              </span>
            </div>
            <Slider
              data-ocid="transformer.turns_ratio"
              min={1}
              max={10}
              step={0.5}
              value={[turnsRatio]}
              onValueChange={(v) => setTurnsRatio(v[0])}
            />
            <div className="flex justify-between mt-1">
              <span style={{ fontSize: "9px", color: "#334155" }}>1:1</span>
              <span style={{ fontSize: "9px", color: "#334155" }}>1:10</span>
            </div>
          </div>

          {/* Frequency */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <Label
                style={{
                  fontSize: "10px",
                  color: "#94a3b8",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontFamily: "Geist Mono, monospace",
                }}
              >
                Frequency
              </Label>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#fbbf24",
                  fontFamily: "Geist Mono, monospace",
                }}
              >
                {frequency} Hz
              </span>
            </div>
            <Slider
              data-ocid="transformer.frequency"
              min={50}
              max={60}
              step={1}
              value={[frequency]}
              onValueChange={(v) => setFrequency(v[0])}
            />
            <div className="flex justify-between mt-1">
              <span style={{ fontSize: "9px", color: "#334155" }}>50 Hz</span>
              <span style={{ fontSize: "9px", color: "#334155" }}>60 Hz</span>
            </div>
          </div>

          {/* Signal strength */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <Label
                style={{
                  fontSize: "10px",
                  color: "#94a3b8",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontFamily: "Geist Mono, monospace",
                }}
              >
                Signal Strength
              </Label>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#a78bfa",
                  fontFamily: "Geist Mono, monospace",
                }}
              >
                {signalStrength}%
              </span>
            </div>
            <Slider
              data-ocid="transformer.signal_strength"
              min={0}
              max={100}
              step={1}
              value={[signalStrength]}
              onValueChange={(v) => setSignalStrength(v[0])}
            />
            <div className="flex justify-between mt-1">
              <span style={{ fontSize: "9px", color: "#334155" }}>0%</span>
              <span style={{ fontSize: "9px", color: "#334155" }}>100%</span>
            </div>
          </div>
        </div>

        {/* Legend card */}
        <div
          style={{
            background: "rgba(5,8,20,0.75)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: "10px",
            padding: "12px 14px",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            style={{
              fontSize: "9px",
              color: "#334155",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: 8,
              fontFamily: "Geist Mono, monospace",
            }}
          >
            Legend
          </div>
          {[
            { dot: "#f97316", label: "Primary current" },
            { dot: "#00d4ff", label: "Secondary induced" },
            { dot: "#f59e0b", label: "Magnetic flux" },
            { dot: "#00d4ff80", label: "EM signal rings" },
          ].map(({ dot, label }) => (
            <div key={label} className="flex items-center gap-2 mb-1.5">
              <div
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: dot,
                  flexShrink: 0,
                  boxShadow: `0 0 5px ${dot}`,
                }}
              />
              <span style={{ fontSize: "10px", color: "#475569" }}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </aside>

      {/* ── Voltage formula bar ── */}
      <div
        className="absolute bottom-4 left-4 z-20"
        style={{
          background: "rgba(5,8,20,0.85)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: "8px",
          padding: "8px 14px",
          backdropFilter: "blur(10px)",
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <Zap size={13} color="#fbbf24" />
        <span
          style={{
            fontFamily: "Geist Mono, monospace",
            fontSize: "11px",
            color: "#64748b",
          }}
        >
          V₂/V₁ = N₂/N₁
        </span>
        <span
          style={{
            fontFamily: "Geist Mono, monospace",
            fontSize: "11px",
            color: "#a78bfa",
          }}
        >
          {outputV}V / {voltage}V = 1:{turnsRatio}
        </span>
      </div>

      {/* Footer */}
      <footer className="absolute bottom-0 right-4 z-10 pb-2">
        <span style={{ fontSize: "9px", color: "rgba(100,116,139,0.4)" }}>
          © {new Date().getFullYear()} Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#00d4ff", textDecoration: "none" }}
          >
            caffeine.ai
          </a>
        </span>
      </footer>
    </div>
  );
}
