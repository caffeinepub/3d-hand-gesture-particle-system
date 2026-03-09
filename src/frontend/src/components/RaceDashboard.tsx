import { Progress } from "@/components/ui/progress";
import {
  Flag,
  Fuel,
  Gauge,
  Thermometer,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import React, { useEffect, useRef } from "react";
import type { TelemetryData } from "../hooks/useRaceSettings";

interface RaceDashboardProps {
  telemetry: TelemetryData;
  isRacing: boolean;
  riderName: string;
  trackName: string;
  currentLap: number;
  totalLaps: number;
}

function TelemetryBox({
  label,
  value,
  unit,
  color = "yellow",
}: {
  label: string;
  value: string | number;
  unit?: string;
  color?: "red" | "yellow" | "cyan" | "green";
}) {
  const colorMap = {
    red: "text-primary border-primary/40",
    yellow: "text-accent border-accent/40",
    cyan: "text-neon-cyan border-neon-cyan/40",
    green: "text-neon-green border-neon-green/40",
  };
  return (
    <div className={`hud-panel p-3 border ${colorMap[color]}`}>
      <div className="section-label mb-1" style={{ color: "inherit" }}>
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span
          className="font-mono-tech text-2xl font-bold"
          style={{ color: "inherit" }}
        >
          {value}
        </span>
        {unit && (
          <span className="font-rajdhani text-xs text-muted-foreground uppercase">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

function GearDisplay({ gear }: { gear: number }) {
  return (
    <div className="hud-panel p-4 flex flex-col items-center justify-center border border-primary/40">
      <div className="section-label mb-1">GEAR</div>
      <div
        className="font-racing text-6xl text-primary"
        style={{ textShadow: "0 0 20px oklch(0.65 0.28 25 / 0.8)" }}
      >
        {gear}
      </div>
    </div>
  );
}

function SpeedArc({ speed }: { speed: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maxSpeed = 340;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H * 0.75;
    const r = Math.min(W, H) * 0.42;
    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;
    const progress = Math.min(1, speed / maxSpeed);
    const currentAngle = startAngle + (endAngle - startAngle) * progress;

    // Background arc
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.stroke();

    // Speed arc gradient
    const grad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
    grad.addColorStop(0, "#22c55e");
    grad.addColorStop(0.5, "#f4d03f");
    grad.addColorStop(1, "#e63946");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAngle, currentAngle);
    ctx.stroke();

    // Tick marks
    for (let i = 0; i <= 10; i++) {
      const angle = startAngle + (endAngle - startAngle) * (i / 10);
      const inner = r - 18;
      const outer = r - 8;
      ctx.strokeStyle =
        i % 2 === 0 ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.2)";
      ctx.lineWidth = i % 2 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      ctx.stroke();
    }

    // Speed text
    ctx.fillStyle = "#f4d03f";
    ctx.font = `bold 36px "Share Tech Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "#f4d03f";
    ctx.shadowBlur = 10;
    ctx.fillText(String(speed), cx, cy - 10);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = `12px "Rajdhani", sans-serif`;
    ctx.fillText("KM/H", cx, cy + 18);
  }, [speed]);

  return (
    <canvas
      ref={canvasRef}
      width={200}
      height={140}
      className="w-full h-full"
    />
  );
}

export function RaceDashboard({
  telemetry,
  isRacing,
  riderName,
  trackName,
  currentLap,
  totalLaps,
}: RaceDashboardProps) {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="hud-panel p-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/assets/generated/race-flag-icon.dim_128x128.png"
            alt="Race"
            className="w-8 h-8 opacity-80"
          />
          <div>
            <div className="font-racing text-sm text-primary tracking-widest">
              {trackName}
            </div>
            <div className="font-rajdhani text-xs text-muted-foreground uppercase">
              {riderName}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono-tech text-xs text-muted-foreground">
            LAP
          </div>
          <div className="font-racing text-xl text-accent">
            {currentLap}
            <span className="text-muted-foreground text-sm">/{totalLaps}</span>
          </div>
        </div>
        {isRacing && (
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="font-racing text-xs text-primary">LIVE</span>
          </div>
        )}
      </div>

      {/* Main telemetry grid */}
      <div className="grid grid-cols-3 gap-3">
        {/* Speed gauge */}
        <div
          className="col-span-1 hud-panel-yellow p-2"
          style={{ minHeight: "140px" }}
        >
          <SpeedArc speed={telemetry.speed} />
        </div>

        {/* Gear + Position */}
        <div className="col-span-1 space-y-3">
          <GearDisplay gear={telemetry.gear} />
          <TelemetryBox
            label="POSITION"
            value={`P${telemetry.position}`}
            color="cyan"
          />
        </div>

        {/* Lap times */}
        <div className="col-span-1 space-y-3">
          <TelemetryBox
            label="LAP TIME"
            value={telemetry.lapTime}
            color="yellow"
          />
          <TelemetryBox
            label="BEST LAP"
            value={telemetry.bestLap}
            color="green"
          />
        </div>
      </div>

      {/* RPM Bar */}
      <div className="hud-panel p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="section-label">RPM</div>
          <span className="font-mono-tech text-sm text-primary">
            {telemetry.rpm.toLocaleString()}
          </span>
        </div>
        <div className="relative h-3 bg-muted rounded-none overflow-hidden">
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${(telemetry.rpm / 16000) * 100}%`,
              background: `linear-gradient(90deg, #22c55e, #f4d03f ${(telemetry.rpm / 16000) * 60}%, #e63946)`,
              boxShadow: "0 0 8px currentColor",
            }}
          />
          {/* Redline marker */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-primary"
            style={{ left: "87.5%" }}
          />
        </div>
      </div>

      {/* Secondary telemetry */}
      <div className="grid grid-cols-2 gap-3">
        <div className="hud-panel p-3">
          <div className="section-label mb-2">THROTTLE</div>
          <div className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-neon-green" />
            <Progress value={telemetry.throttle} className="flex-1 h-2" />
            <span className="font-mono-tech text-xs text-neon-green w-8">
              {telemetry.throttle}%
            </span>
          </div>
        </div>
        <div className="hud-panel p-3">
          <div className="section-label mb-2">BRAKING</div>
          <div className="flex items-center gap-2">
            <Gauge className="w-3 h-3 text-primary" />
            <Progress value={telemetry.braking} className="flex-1 h-2" />
            <span className="font-mono-tech text-xs text-primary w-8">
              {telemetry.braking}%
            </span>
          </div>
        </div>
        <div className="hud-panel p-3">
          <div className="section-label mb-2">TIRE TEMP</div>
          <div className="flex items-center gap-2">
            <Thermometer className="w-3 h-3 text-accent" />
            <Progress
              value={(telemetry.tireTemp / 120) * 100}
              className="flex-1 h-2"
            />
            <span className="font-mono-tech text-xs text-accent w-12">
              {telemetry.tireTemp}°C
            </span>
          </div>
        </div>
        <div className="hud-panel p-3">
          <div className="section-label mb-2">FUEL</div>
          <div className="flex items-center gap-2">
            <Fuel className="w-3 h-3 text-neon-cyan" />
            <Progress value={telemetry.fuelLevel} className="flex-1 h-2" />
            <span className="font-mono-tech text-xs text-neon-cyan w-8">
              {telemetry.fuelLevel}%
            </span>
          </div>
        </div>
      </div>

      {/* Lean angle */}
      <div className="hud-panel p-3">
        <div className="flex items-center justify-between">
          <div className="section-label">LEAN ANGLE</div>
          <span className="font-mono-tech text-sm text-neon-cyan">
            {Math.abs(telemetry.leanAngle)}°
          </span>
        </div>
        <div className="relative h-2 bg-muted mt-2">
          <div
            className="absolute top-0 h-full w-1 bg-neon-cyan transition-all duration-100"
            style={{
              left: `${50 + (telemetry.leanAngle / 90) * 50}%`,
              boxShadow: "0 0 6px oklch(0.75 0.18 195)",
            }}
          />
          <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-border" />
        </div>
        <div className="flex justify-between mt-1">
          <span className="font-mono-tech text-xs text-muted-foreground">
            L
          </span>
          <span className="font-mono-tech text-xs text-muted-foreground">
            R
          </span>
        </div>
      </div>
    </div>
  );
}
