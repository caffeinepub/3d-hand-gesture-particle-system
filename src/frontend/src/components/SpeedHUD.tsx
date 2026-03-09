import { useEffect, useRef } from "react";

interface SpeedHUDProps {
  speed: number; // 0.0 to 1.0
  speedKmh: number; // 0 to 300
  isTracking: boolean;
}

const MAX_SPEED = 300;
const ARC_START = Math.PI * 0.75; // 135 degrees
const ARC_END = Math.PI * 2.25; // 405 degrees (270 degree sweep)

export default function SpeedHUD({
  speed,
  speedKmh,
  isTracking,
}: SpeedHUDProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const radius = Math.min(W, H) * 0.42;

    ctx.clearRect(0, 0, W, H);

    // Background arc (track)
    ctx.beginPath();
    ctx.arc(cx, cy, radius, ARC_START, ARC_END);
    ctx.strokeStyle = "rgba(0, 229, 255, 0.12)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.stroke();

    // Speed arc (filled)
    const arcProgress = ARC_START + (ARC_END - ARC_START) * speed;
    if (speed > 0.001) {
      // Gradient from cyan to red based on speed
      const gradient = ctx.createLinearGradient(0, 0, W, H);
      gradient.addColorStop(0, "#00e5ff");
      gradient.addColorStop(0.5, "#ffcc00");
      gradient.addColorStop(1, "#ff3300");

      ctx.beginPath();
      ctx.arc(cx, cy, radius, ARC_START, arcProgress);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.stroke();

      // Glow effect
      ctx.beginPath();
      ctx.arc(cx, cy, radius, ARC_START, arcProgress);
      ctx.strokeStyle =
        speed > 0.7 ? "rgba(255, 51, 0, 0.3)" : "rgba(0, 229, 255, 0.3)";
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    // Tick marks
    const tickCount = 12;
    for (let i = 0; i <= tickCount; i++) {
      const angle = ARC_START + (ARC_END - ARC_START) * (i / tickCount);
      const isMajor = i % 3 === 0;
      const innerR = radius - (isMajor ? 20 : 12);
      const outerR = radius + 2;

      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
      ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
      ctx.strokeStyle = isMajor
        ? "rgba(0, 229, 255, 0.8)"
        : "rgba(0, 229, 255, 0.3)";
      ctx.lineWidth = isMajor ? 2.5 : 1.5;
      ctx.stroke();

      // Speed labels at major ticks
      if (isMajor) {
        const labelR = radius - 32;
        const labelSpeed = Math.round((i / tickCount) * MAX_SPEED);
        ctx.fillStyle = "rgba(0, 229, 255, 0.6)";
        ctx.font = '10px "Share Tech Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          String(labelSpeed),
          cx + Math.cos(angle) * labelR,
          cy + Math.sin(angle) * labelR,
        );
      }
    }

    // Needle
    const needleAngle = ARC_START + (ARC_END - ARC_START) * speed;
    const needleLen = radius - 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(
      cx + Math.cos(needleAngle) * needleLen,
      cy + Math.sin(needleAngle) * needleLen,
    );
    ctx.strokeStyle = speed > 0.7 ? "#ff3300" : "#00e5ff";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.shadowColor = speed > 0.7 ? "#ff3300" : "#00e5ff";
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#00e5ff";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }, [speed]);

  const speedColor =
    speed > 0.8 ? "#ff3300" : speed > 0.5 ? "#ffcc00" : "#00e5ff";
  const glowColor =
    speed > 0.8
      ? "rgba(255,51,0,0.6)"
      : speed > 0.5
        ? "rgba(255,204,0,0.6)"
        : "rgba(0,229,255,0.6)";

  return (
    <div
      style={{
        position: "absolute",
        bottom: "1.5rem",
        right: "1.5rem",
        width: "200px",
        height: "200px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      {/* Speedometer canvas */}
      <canvas
        ref={canvasRef}
        width={200}
        height={200}
        style={{ position: "absolute", top: 0, left: 0 }}
      />

      {/* Digital speed readout */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          textAlign: "center",
          marginTop: "20px",
        }}
      >
        <div
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "2.2rem",
            fontWeight: "800",
            color: speedColor,
            textShadow: `0 0 20px ${glowColor}, 0 0 40px ${glowColor}`,
            lineHeight: 1,
            letterSpacing: "-0.02em",
            transition: "color 0.3s, text-shadow 0.3s",
          }}
        >
          {speedKmh}
        </div>
        <div
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.65rem",
            color: "rgba(0, 229, 255, 0.7)",
            letterSpacing: "0.15em",
            marginTop: "2px",
          }}
        >
          KM/H
        </div>
      </div>

      {/* Tracking indicator */}
      <div
        style={{
          position: "absolute",
          bottom: "18px",
          left: "50%",
          transform: "translateX(-50%)",
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "0.55rem",
          color: isTracking ? "#00ff88" : "rgba(255,255,255,0.3)",
          letterSpacing: "0.1em",
          display: "flex",
          alignItems: "center",
          gap: "4px",
        }}
      >
        <span
          style={{
            width: "5px",
            height: "5px",
            borderRadius: "50%",
            background: isTracking ? "#00ff88" : "rgba(255,255,255,0.3)",
            boxShadow: isTracking ? "0 0 6px #00ff88" : "none",
            display: "inline-block",
          }}
        />
        {isTracking ? "TRACKING" : "NO HAND"}
      </div>
    </div>
  );
}
