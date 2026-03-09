import { ArrowLeft, Gauge } from "lucide-react";
import { Suspense, lazy } from "react";
import { useSpeedHandTracking } from "../hooks/useSpeedHandTracking";
import HandTrackingOverlay from "./HandTrackingOverlay";
import SpeedHUD from "./SpeedHUD";

const RaceScene3D = lazy(() => import("./RaceScene3D"));

interface SpeedControl3DProps {
  onBack: () => void;
}

export default function SpeedControl3D({ onBack }: SpeedControl3DProps) {
  const {
    speed,
    speedKmh,
    isTracking,
    isEnabled,
    isLoading,
    isReady,
    error,
    toggleTracking,
    videoRef,
    canvasRef: _canvasRef,
    landmarkCanvasRef,
    gesture,
  } = useSpeedHandTracking();

  const speedGear =
    speedKmh < 60
      ? "1"
      : speedKmh < 120
        ? "2"
        : speedKmh < 180
          ? "3"
          : speedKmh < 240
            ? "4"
            : "5";

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        background: "#050510",
        overflow: "hidden",
      }}
    >
      {/* 3D Scene */}
      <Suspense
        fallback={
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#050510",
              fontFamily: "'Orbitron', sans-serif",
              color: "#00e5ff",
              fontSize: "1rem",
              letterSpacing: "0.2em",
            }}
          >
            LOADING 3D ENGINE...
          </div>
        }
      >
        <RaceScene3D speed={speed} />
      </Suspense>

      {/* Top bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1rem 1.5rem",
          background:
            "linear-gradient(to bottom, rgba(5,5,20,0.9) 0%, transparent 100%)",
          zIndex: 10,
          pointerEvents: "none",
        }}
      >
        {/* Back button */}
        <button
          type="button"
          onClick={onBack}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.75rem",
            color: "#00e5ff",
            background: "rgba(0, 229, 255, 0.08)",
            border: "1px solid rgba(0, 229, 255, 0.3)",
            borderRadius: "4px",
            padding: "6px 12px",
            cursor: "pointer",
            letterSpacing: "0.1em",
            pointerEvents: "all",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              "rgba(0, 229, 255, 0.15)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              "rgba(0, 229, 255, 0.08)";
          }}
        >
          <ArrowLeft size={14} />
          BACK
        </button>

        {/* Title */}
        <div
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "1rem",
            fontWeight: "700",
            color: "#ffffff",
            letterSpacing: "0.2em",
            textShadow: "0 0 20px rgba(0, 229, 255, 0.5)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Gauge size={18} color="#00e5ff" />
          SPEED CONTROL 3D
        </div>

        {/* Gear indicator */}
        <div
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "0.75rem",
            color: "rgba(0, 229, 255, 0.7)",
            letterSpacing: "0.15em",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "0.5rem", opacity: 0.6 }}>GEAR</span>
          <span
            style={{ fontSize: "1.2rem", fontWeight: "800", color: "#00e5ff" }}
          >
            {speedGear}
          </span>
        </div>
      </div>

      {/* Speed HUD (bottom right) */}
      <SpeedHUD speed={speed} speedKmh={speedKmh} isTracking={isTracking} />

      {/* Hand Tracking Overlay (bottom left) */}
      <HandTrackingOverlay
        videoRef={videoRef}
        landmarkCanvasRef={landmarkCanvasRef}
        isEnabled={isEnabled}
        isLoading={isLoading}
        isReady={isReady}
        isTracking={isTracking}
        error={error}
        gesture={gesture}
        speedKmh={speedKmh}
        onToggle={toggleTracking}
      />

      {/* Center instruction (when not tracking) */}
      {!isEnabled && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            pointerEvents: "none",
            zIndex: 5,
          }}
        >
          <div
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontSize: "1.1rem",
              fontWeight: "600",
              color: "rgba(0, 229, 255, 0.6)",
              letterSpacing: "0.15em",
              marginBottom: "0.5rem",
              textShadow: "0 0 20px rgba(0, 229, 255, 0.3)",
            }}
          >
            HAND TRACKING DISABLED
          </div>
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "0.75rem",
              color: "rgba(255,255,255,0.35)",
              letterSpacing: "0.1em",
            }}
          >
            Enable hand tracking to control speed
          </div>
        </div>
      )}

      {/* Speed bar at bottom center */}
      <div
        style={{
          position: "absolute",
          bottom: "1.5rem",
          left: "50%",
          transform: "translateX(-50%)",
          width: "200px",
          pointerEvents: "none",
          zIndex: 5,
        }}
      >
        <div
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.55rem",
            color: "rgba(0, 229, 255, 0.5)",
            letterSpacing: "0.12em",
            textAlign: "center",
            marginBottom: "4px",
          }}
        >
          THROTTLE
        </div>
        <div
          style={{
            height: "4px",
            background: "rgba(0, 229, 255, 0.1)",
            borderRadius: "2px",
            overflow: "hidden",
            border: "1px solid rgba(0, 229, 255, 0.2)",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${speed * 100}%`,
              background:
                speed > 0.8
                  ? "linear-gradient(90deg, #00e5ff, #ffcc00, #ff3300)"
                  : speed > 0.5
                    ? "linear-gradient(90deg, #00e5ff, #ffcc00)"
                    : "#00e5ff",
              boxShadow: `0 0 8px ${speed > 0.8 ? "#ff3300" : "#00e5ff"}`,
              transition: "width 0.05s linear",
              borderRadius: "2px",
            }}
          />
        </div>
      </div>
    </div>
  );
}
