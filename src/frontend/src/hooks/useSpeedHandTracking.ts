import { useCallback, useEffect, useRef, useState } from "react";
import { type HandLandmark, useHandTracking } from "./useHandTracking";

export interface UseSpeedHandTrackingReturn {
  speed: number; // 0.0 to 1.0
  speedKmh: number; // 0 to 300
  isTracking: boolean;
  isEnabled: boolean;
  isLoading: boolean;
  isReady: boolean;
  error: string | null;
  toggleTracking: () => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  landmarkCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  gesture: { name: string; confidence: number; landmarks: HandLandmark[] };
}

const MAX_SPEED_KMH = 300;
const SMOOTHING = 0.12; // exponential moving average factor

function computeRawSpeed(
  landmarks: HandLandmark[],
  gestureName: string,
): number {
  if (!landmarks || landmarks.length < 21) return 0;

  // Gesture override: closed fist = 0 speed, open palm = full speed
  if (gestureName === "closed_fist") return 0;
  if (gestureName === "open_palm") return 1;

  // Use wrist Y position: higher hand (lower Y value) = higher speed
  // Y is normalized 0 (top) to 1 (bottom)
  const wristY = landmarks[0].y;

  // Map: wristY 0.2 (top) → speed 1.0, wristY 0.8 (bottom) → speed 0.0
  const rawSpeed = 1 - Math.max(0, Math.min(1, (wristY - 0.2) / 0.6));
  return rawSpeed;
}

export function useSpeedHandTracking(): UseSpeedHandTrackingReturn {
  const handTracking = useHandTracking();
  const [smoothedSpeed, setSmoothedSpeed] = useState(0);
  const smoothedSpeedRef = useRef(0);

  useEffect(() => {
    const { gesture, isReady, isEnabled } = handTracking;

    if (!isReady || !isEnabled || gesture.landmarks.length === 0) {
      // Smoothly decay to 0 when no hand detected
      const decayInterval = setInterval(() => {
        smoothedSpeedRef.current = smoothedSpeedRef.current * 0.92;
        setSmoothedSpeed(smoothedSpeedRef.current);
        if (smoothedSpeedRef.current < 0.005) {
          smoothedSpeedRef.current = 0;
          setSmoothedSpeed(0);
          clearInterval(decayInterval);
        }
      }, 50);
      return () => clearInterval(decayInterval);
    }

    const rawSpeed = computeRawSpeed(gesture.landmarks, gesture.name as string);

    // Exponential moving average for smooth transitions
    smoothedSpeedRef.current =
      smoothedSpeedRef.current +
      SMOOTHING * (rawSpeed - smoothedSpeedRef.current);
    setSmoothedSpeed(smoothedSpeedRef.current);
  }, [handTracking]);

  const isTracking =
    handTracking.isReady &&
    handTracking.isEnabled &&
    handTracking.gesture.landmarks.length > 0;

  return {
    speed: smoothedSpeed,
    speedKmh: Math.round(smoothedSpeed * MAX_SPEED_KMH),
    isTracking,
    isEnabled: handTracking.isEnabled,
    isLoading: handTracking.isLoading,
    isReady: handTracking.isReady,
    error: handTracking.error,
    toggleTracking: handTracking.toggleTracking,
    videoRef: handTracking.videoRef,
    canvasRef: handTracking.canvasRef,
    landmarkCanvasRef: handTracking.landmarkCanvasRef,
    gesture: handTracking.gesture,
  };
}
