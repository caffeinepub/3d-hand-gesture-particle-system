import type { RefObject } from "react";

interface HandTrackingOverlayProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  landmarkCanvasRef: RefObject<HTMLCanvasElement | null>;
  isEnabled: boolean;
  isLoading: boolean;
  isReady: boolean;
  isTracking: boolean;
  error: string | null;
  gesture: { name: string; confidence: number };
  speedKmh?: number;
  onToggle: () => void;
}

export default function HandTrackingOverlay({
  videoRef,
  landmarkCanvasRef,
  isEnabled,
  isLoading,
  isReady: _isReady,
  isTracking,
  error,
  gesture,
  speedKmh,
  onToggle,
}: HandTrackingOverlayProps) {
  const gestureLabel: Record<string, string> = {
    open_palm: "✋ OPEN PALM → MAX SPEED",
    closed_fist: "✊ FIST → BRAKE",
    pinch: "🤏 PINCH",
    pointing: "☝️ POINTING",
    swipe_left: "← SWIPE LEFT",
    swipe_right: "→ SWIPE RIGHT",
    none: "— NO GESTURE",
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: "1.5rem",
        left: "1.5rem",
        width: "220px",
        background: "rgba(5, 5, 20, 0.85)",
        border: "1px solid rgba(0, 229, 255, 0.25)",
        borderRadius: "8px",
        overflow: "hidden",
        backdropFilter: "blur(8px)",
        boxShadow: "0 0 20px rgba(0, 229, 255, 0.1)",
        zIndex: 10,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 10px",
          borderBottom: "1px solid rgba(0, 229, 255, 0.15)",
          background: "rgba(0, 229, 255, 0.05)",
        }}
      >
        <span
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.65rem",
            color: "#00e5ff",
            letterSpacing: "0.12em",
          }}
        >
          HAND TRACKING
        </span>
        <button
          type="button"
          onClick={onToggle}
          disabled={isLoading}
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "0.6rem",
            padding: "3px 8px",
            borderRadius: "3px",
            border: `1px solid ${isEnabled ? "rgba(255,51,0,0.5)" : "rgba(0,229,255,0.5)"}`,
            background: isEnabled
              ? "rgba(255,51,0,0.15)"
              : "rgba(0,229,255,0.1)",
            color: isEnabled ? "#ff5533" : "#00e5ff",
            cursor: isLoading ? "not-allowed" : "pointer",
            letterSpacing: "0.08em",
            transition: "all 0.2s",
          }}
        >
          {isLoading ? "LOADING..." : isEnabled ? "DISABLE" : "ENABLE"}
        </button>
      </div>

      {/* Camera preview */}
      {isEnabled && (
        <div
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "4/3",
            background: "#000",
          }}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: "scaleX(-1)",
              display: "block",
            }}
          />
          <canvas
            ref={landmarkCanvasRef}
            width={320}
            height={240}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              transform: "scaleX(-1)",
            }}
          />
          {/* Loading overlay */}
          {isLoading && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.7)",
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: "0.65rem",
                color: "#00e5ff",
                letterSpacing: "0.1em",
              }}
            >
              INITIALIZING...
            </div>
          )}
        </div>
      )}

      {/* Status / gesture info */}
      <div style={{ padding: "8px 10px" }}>
        {error ? (
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "0.6rem",
              color: "#ff5533",
              letterSpacing: "0.05em",
            }}
          >
            ⚠ {error}
          </div>
        ) : !isEnabled ? (
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "0.6rem",
              color: "rgba(255,255,255,0.4)",
              letterSpacing: "0.05em",
              textAlign: "center",
              padding: "4px 0",
            }}
          >
            Enable to control speed with hand
          </div>
        ) : (
          <>
            {/* Gesture label */}
            <div
              style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: "0.6rem",
                color: isTracking ? "#00ff88" : "rgba(255,255,255,0.4)",
                letterSpacing: "0.05em",
                marginBottom: "6px",
              }}
            >
              {gestureLabel[gesture.name] ?? gesture.name}
            </div>

            {/* Speed display */}
            {speedKmh !== undefined && (
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "4px",
                }}
              >
                <span
                  style={{
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: "1.4rem",
                    fontWeight: "700",
                    color:
                      speedKmh > 200
                        ? "#ff3300"
                        : speedKmh > 100
                          ? "#ffcc00"
                          : "#00e5ff",
                    textShadow: `0 0 10px ${speedKmh > 200 ? "rgba(255,51,0,0.8)" : speedKmh > 100 ? "rgba(255,204,0,0.8)" : "rgba(0,229,255,0.8)"}`,
                  }}
                >
                  {speedKmh}
                </span>
                <span
                  style={{
                    fontFamily: "'Share Tech Mono', monospace",
                    fontSize: "0.6rem",
                    color: "rgba(0,229,255,0.6)",
                    letterSpacing: "0.1em",
                  }}
                >
                  KM/H
                </span>
              </div>
            )}

            {/* Hand position hint */}
            <div
              style={{
                marginTop: "6px",
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: "0.55rem",
                color: "rgba(255,255,255,0.3)",
                letterSpacing: "0.05em",
              }}
            >
              ↑ RAISE HAND = ACCELERATE
            </div>
          </>
        )}
      </div>
    </div>
  );
}
