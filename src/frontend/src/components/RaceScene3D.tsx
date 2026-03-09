import { Sky, Stars, useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

interface RaceScene3DProps {
  speed: number; // 0.0 to 1.0
}

// Scrolling road — always calls useTexture unconditionally
function Road({ speed }: { speed: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const offsetRef = useRef(0);

  // Always call useTexture unconditionally (Rules of Hooks)
  const texture = useTexture("/assets/generated/road-texture.dim_512x512.png");

  // Configure texture wrapping
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 8);

  useFrame((_, delta) => {
    offsetRef.current += delta * speed * 4;
    texture.offset.y = offsetRef.current;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
      <planeGeometry args={[8, 80]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}

// Fallback road when texture fails to load
function RoadFallback({ speed }: { speed: number }) {
  const offsetRef = useRef(0);

  useFrame((_, delta) => {
    offsetRef.current += delta * speed * 4;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
      <planeGeometry args={[8, 80]} />
      <meshStandardMaterial color="#1a1a2e" />
    </mesh>
  );
}

// Road wrapper with error boundary via Suspense fallback
function RoadWithTexture({ speed }: { speed: number }) {
  return <Road speed={speed} />;
}

// Road side lines
function RoadMarkings({ speed }: { speed: number }) {
  const linesRef = useRef<THREE.Group>(null);
  const offsetRef = useRef(0);

  useFrame((_, delta) => {
    offsetRef.current += delta * speed * 20;
    if (linesRef.current) {
      linesRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        mesh.position.z = ((offsetRef.current + i * 6) % 60) - 30;
      });
    }
  });

  const lines = useMemo(() => Array.from({ length: 10 }, (_, i) => i), []);

  return (
    <group ref={linesRef}>
      {lines.map((i) => (
        <mesh key={i} position={[0, -0.48, i * 6 - 30]}>
          <boxGeometry args={[0.15, 0.02, 2.5]} />
          <meshStandardMaterial
            color="#ffff00"
            emissive="#ffff00"
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

// Side barriers
function Barriers({ speed }: { speed: number }) {
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const offsetRef = useRef(0);

  useFrame((_, delta) => {
    offsetRef.current += delta * speed * 20;
    for (const ref of [leftRef, rightRef]) {
      if (ref.current) {
        for (let i = 0; i < ref.current.children.length; i++) {
          const mesh = ref.current.children[i] as THREE.Mesh;
          mesh.position.z = ((offsetRef.current + i * 4) % 80) - 40;
        }
      }
    }
  });

  const posts = useMemo(() => Array.from({ length: 20 }, (_, i) => i), []);

  return (
    <>
      <group ref={leftRef}>
        {posts.map((i) => (
          <mesh key={i} position={[-4.5, 0, i * 4 - 40]}>
            <boxGeometry args={[0.15, 1, 0.15]} />
            <meshStandardMaterial
              color="#ff3300"
              emissive="#ff1100"
              emissiveIntensity={0.6}
            />
          </mesh>
        ))}
      </group>
      <group ref={rightRef}>
        {posts.map((i) => (
          <mesh key={i} position={[4.5, 0, i * 4 - 40]}>
            <boxGeometry args={[0.15, 1, 0.15]} />
            <meshStandardMaterial
              color="#ff3300"
              emissive="#ff1100"
              emissiveIntensity={0.6}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

// Motorcycle model built from primitives
function Motorcycle({ speed }: { speed: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const wheelFrontRef = useRef<THREE.Mesh>(null);
  const wheelRearRef = useRef<THREE.Mesh>(null);
  const exhaustRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    // Subtle lean/wobble at speed
    const wobble = Math.sin(Date.now() * 0.003) * 0.02 * speed;
    groupRef.current.rotation.z = wobble;

    // Wheel spin
    const spinSpeed = speed * 15;
    if (wheelFrontRef.current)
      wheelFrontRef.current.rotation.x += delta * spinSpeed;
    if (wheelRearRef.current)
      wheelRearRef.current.rotation.x += delta * spinSpeed;

    // Exhaust glow intensity
    if (exhaustRef.current) {
      exhaustRef.current.intensity = speed * 3 + Math.random() * 0.5 * speed;
    }
  });

  const bodyColor = "#cc2200";
  const metalColor = "#888888";
  const darkColor = "#111111";

  return (
    <group ref={groupRef} position={[0, 0.2, 0]}>
      {/* Main body / fairing */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.6, 0.5, 1.8]} />
        <meshStandardMaterial
          color={bodyColor}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Front fairing */}
      <mesh position={[0, 0.55, -0.7]}>
        <boxGeometry args={[0.55, 0.35, 0.5]} />
        <meshStandardMaterial
          color={bodyColor}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>

      {/* Windscreen */}
      <mesh position={[0, 0.8, -0.65]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.45, 0.3, 0.05]} />
        <meshStandardMaterial
          color="#00ccff"
          transparent
          opacity={0.4}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Seat */}
      <mesh position={[0, 0.6, 0.4]}>
        <boxGeometry args={[0.4, 0.12, 0.7]} />
        <meshStandardMaterial color={darkColor} roughness={0.9} />
      </mesh>

      {/* Engine block */}
      <mesh position={[0, -0.05, 0.1]}>
        <boxGeometry args={[0.5, 0.4, 0.6]} />
        <meshStandardMaterial
          color={metalColor}
          metalness={0.9}
          roughness={0.3}
        />
      </mesh>

      {/* Frame */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.12, 0.6, 1.6]} />
        <meshStandardMaterial
          color={darkColor}
          metalness={0.8}
          roughness={0.4}
        />
      </mesh>

      {/* Front wheel */}
      <mesh
        ref={wheelFrontRef}
        position={[0, -0.35, -0.85]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <torusGeometry args={[0.35, 0.1, 8, 24]} />
        <meshStandardMaterial color={darkColor} roughness={0.8} />
      </mesh>

      {/* Front wheel hub */}
      <mesh position={[0, -0.35, -0.85]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 0.12, 12]} />
        <meshStandardMaterial
          color={metalColor}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Rear wheel */}
      <mesh
        ref={wheelRearRef}
        position={[0, -0.35, 0.85]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <torusGeometry args={[0.38, 0.12, 8, 24]} />
        <meshStandardMaterial color={darkColor} roughness={0.8} />
      </mesh>

      {/* Rear wheel hub */}
      <mesh position={[0, -0.35, 0.85]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.14, 0.14, 0.14, 12]} />
        <meshStandardMaterial
          color={metalColor}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Front fork */}
      <mesh position={[0, 0, -0.7]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.08, 0.7, 0.08]} />
        <meshStandardMaterial
          color={metalColor}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Handlebar */}
      <mesh position={[0, 0.55, -0.55]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.7, 8]} />
        <meshStandardMaterial
          color={darkColor}
          metalness={0.8}
          roughness={0.3}
        />
      </mesh>

      {/* Exhaust pipe */}
      <mesh position={[0.3, -0.1, 0.7]} rotation={[0.1, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.6, 8]} />
        <meshStandardMaterial
          color={metalColor}
          metalness={0.95}
          roughness={0.1}
        />
      </mesh>

      {/* Exhaust glow */}
      <pointLight
        ref={exhaustRef}
        position={[0.3, -0.1, 1.1]}
        color="#ff6600"
        intensity={speed * 2}
        distance={3}
      />

      {/* Headlight */}
      <pointLight
        position={[0, 0.5, -1.2]}
        color="#ffffff"
        intensity={speed * 1.5 + 0.5}
        distance={8}
      />
    </group>
  );
}

// Speed lines / motion blur streaks
function SpeedLines({ speed }: { speed: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const offsetRef = useRef(0);

  useFrame((_, delta) => {
    offsetRef.current += delta * speed * 30;
    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        mesh.position.z = ((offsetRef.current + i * 3) % 60) - 30;
        // Fade in/out based on speed
        const mat = (mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (mat) mat.opacity = speed * 0.4;
      });
    }
  });

  const lines = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        x: (Math.random() - 0.5) * 7,
        y: (Math.random() - 0.5) * 2 + 0.5,
        i,
      })),
    [],
  );

  return (
    <group ref={groupRef}>
      {lines.map(({ x, y, i }) => (
        <mesh key={i} position={[x, y, i * 3 - 30]}>
          <boxGeometry args={[0.02, 0.02, 1.5 + Math.random()]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0} />
        </mesh>
      ))}
    </group>
  );
}

// Ground plane extending to horizon
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.51, 0]}>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#0a0a14" />
    </mesh>
  );
}

// Camera shake at high speed
function CameraRig({ speed }: { speed: number }) {
  useFrame(({ camera }) => {
    const shake = speed * 0.015;
    camera.position.y = 1.8 + Math.sin(Date.now() * 0.01) * shake;
    camera.position.x = Math.sin(Date.now() * 0.007) * shake * 0.5;
  });
  return null;
}

// Scene content separated so Suspense can wrap texture loading
function SceneContent({ speed }: { speed: number }) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} color="#ffffff" />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#4444ff" />

      {/* Sky */}
      <Sky
        distance={450000}
        sunPosition={[0, -1, 0]}
        inclination={0}
        azimuth={0.25}
        rayleigh={0.5}
        turbidity={10}
      />
      <Stars
        radius={100}
        depth={50}
        count={3000}
        factor={4}
        saturation={0}
        fade
        speed={speed * 2 + 0.5}
      />

      {/* Road with texture (Suspense handles loading) */}
      <RoadWithTexture speed={speed} />
      <RoadMarkings speed={speed} />
      <Barriers speed={speed} />
      <Ground />
      <Motorcycle speed={speed} />
      <SpeedLines speed={speed} />
      <CameraRig speed={speed} />

      {/* Fog for depth */}
      <fog attach="fog" args={["#050510", 20, 80]} />
    </>
  );
}

// Suspense fallback scene (no texture)
function SceneFallback({ speed }: { speed: number }) {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} color="#ffffff" />
      <Sky
        distance={450000}
        sunPosition={[0, -1, 0]}
        inclination={0}
        azimuth={0.25}
        rayleigh={0.5}
        turbidity={10}
      />
      <Stars
        radius={100}
        depth={50}
        count={3000}
        factor={4}
        saturation={0}
        fade
        speed={speed * 2 + 0.5}
      />
      <RoadFallback speed={speed} />
      <RoadMarkings speed={speed} />
      <Barriers speed={speed} />
      <Ground />
      <Motorcycle speed={speed} />
      <SpeedLines speed={speed} />
      <CameraRig speed={speed} />
      <fog attach="fog" args={["#050510", 20, 80]} />
    </>
  );
}

import { Suspense } from "react";

export default function RaceScene3D({ speed }: RaceScene3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 1.8, 3.5], fov: 65, near: 0.1, far: 200 }}
      style={{ width: "100%", height: "100%" }}
      gl={{ antialias: true }}
    >
      <Suspense fallback={<SceneFallback speed={speed} />}>
        <SceneContent speed={speed} />
      </Suspense>
    </Canvas>
  );
}
