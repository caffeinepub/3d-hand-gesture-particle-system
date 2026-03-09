import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { useCamera } from "../camera/useCamera";

export type GestureName =
  | "open_palm"
  | "closed_fist"
  | "pinch"
  | "swipe_left"
  | "swipe_right"
  | "pointing"
  | "none";

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface DetectedGesture {
  name: GestureName;
  confidence: number;
  landmarks: HandLandmark[];
}

export interface UseHandTrackingReturn {
  isEnabled: boolean;
  isLoading: boolean;
  isReady: boolean;
  gesture: DetectedGesture;
  error: string | null;
  toggleTracking: () => void;
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  landmarkCanvasRef: RefObject<HTMLCanvasElement | null>;
}

declare global {
  interface Window {
    Hands: any;
    drawConnectors: any;
    drawLandmarks: any;
    HAND_CONNECTIONS: any;
  }
}

function classifyGesture(
  landmarks: HandLandmark[],
  prevX: number | null,
): { name: GestureName; confidence: number } {
  if (!landmarks || landmarks.length < 21)
    return { name: "none", confidence: 0 };

  const wrist = landmarks[0];
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const ringMcp = landmarks[13];
  const pinkyMcp = landmarks[17];
  const thumbMcp = landmarks[2];

  const fingerExtended = (tip: HandLandmark, mcp: HandLandmark) =>
    tip.y < mcp.y - 0.04;

  const indexExt = fingerExtended(indexTip, indexMcp);
  const middleExt = fingerExtended(middleTip, middleMcp);
  const ringExt = fingerExtended(ringTip, ringMcp);
  const pinkyExt = fingerExtended(pinkyTip, pinkyMcp);
  const thumbExt =
    thumbTip.x < thumbMcp.x - 0.04 || thumbTip.x > thumbMcp.x + 0.04;

  const extCount = [indexExt, middleExt, ringExt, pinkyExt].filter(
    Boolean,
  ).length;

  // Pinch: thumb and index close together
  const pinchDist = Math.hypot(
    thumbTip.x - indexTip.x,
    thumbTip.y - indexTip.y,
  );
  if (pinchDist < 0.06 && !middleExt && !ringExt && !pinkyExt) {
    return { name: "pinch", confidence: Math.min(1, (0.1 - pinchDist) / 0.1) };
  }

  // Open palm: all fingers extended
  if (extCount >= 4 && thumbExt) {
    return { name: "open_palm", confidence: 0.85 + extCount * 0.03 };
  }

  // Closed fist: no fingers extended
  if (extCount === 0 && !thumbExt) {
    return { name: "closed_fist", confidence: 0.9 };
  }

  // Pointing: only index extended
  if (indexExt && !middleExt && !ringExt && !pinkyExt) {
    return { name: "pointing", confidence: 0.85 };
  }

  // Swipe detection based on wrist position change
  if (prevX !== null) {
    const dx = wrist.x - prevX;
    if (dx > 0.08)
      return { name: "swipe_right", confidence: Math.min(1, dx * 5) };
    if (dx < -0.08)
      return { name: "swipe_left", confidence: Math.min(1, -dx * 5) };
  }

  return { name: "none", confidence: 0 };
}

export function useHandTracking(): UseHandTrackingReturn {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gesture, setGesture] = useState<DetectedGesture>({
    name: "none",
    confidence: 0,
    landmarks: [],
  });

  const handsRef = useRef<any>(null);
  const animFrameRef = useRef<number | null>(null);
  const prevWristXRef = useRef<number | null>(null);
  const landmarkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const processingRef = useRef(false);

  const camera = useCamera({ facingMode: "user", width: 320, height: 240 });

  const processFrame = useCallback(() => {
    if (
      !handsRef.current ||
      !camera.videoRef.current ||
      processingRef.current
    ) {
      animFrameRef.current = requestAnimationFrame(processFrame);
      return;
    }
    const video = camera.videoRef.current;
    if (video.readyState < 2) {
      animFrameRef.current = requestAnimationFrame(processFrame);
      return;
    }
    processingRef.current = true;
    handsRef.current
      .send({ image: video })
      .then(() => {
        processingRef.current = false;
        animFrameRef.current = requestAnimationFrame(processFrame);
      })
      .catch(() => {
        processingRef.current = false;
        animFrameRef.current = requestAnimationFrame(processFrame);
      });
  }, [camera.videoRef]);

  const initMediaPipe = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!window.Hands) {
        throw new Error(
          "MediaPipe Hands not loaded. Please check your internet connection.",
        );
      }

      const hands = new window.Hands({
        locateFile: (file: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.5,
      });

      hands.onResults((results: any) => {
        const lc = landmarkCanvasRef.current;
        if (lc) {
          const ctx = lc.getContext("2d");
          if (ctx) {
            ctx.clearRect(0, 0, lc.width, lc.height);
            if (
              results.multiHandLandmarks &&
              results.multiHandLandmarks.length > 0
            ) {
              const landmarks = results.multiHandLandmarks[0];
              if (window.drawConnectors && window.HAND_CONNECTIONS) {
                window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS, {
                  color: "#00ffff",
                  lineWidth: 2,
                });
              }
              if (window.drawLandmarks) {
                window.drawLandmarks(ctx, landmarks, {
                  color: "#ff4444",
                  lineWidth: 1,
                  radius: 3,
                });
              }
              const mappedLandmarks: HandLandmark[] = landmarks.map(
                (l: any) => ({ x: l.x, y: l.y, z: l.z }),
              );
              const detected = classifyGesture(
                mappedLandmarks,
                prevWristXRef.current,
              );
              prevWristXRef.current = mappedLandmarks[0]?.x ?? null;
              setGesture({ ...detected, landmarks: mappedLandmarks });
            } else {
              prevWristXRef.current = null;
              setGesture({ name: "none", confidence: 0, landmarks: [] });
            }
          }
        }
      });

      await hands.initialize();
      handsRef.current = hands;
      setIsReady(true);
      setIsLoading(false);
    } catch (err: any) {
      setError(err.message || "Failed to initialize hand tracking");
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isEnabled) return;

    const start = async () => {
      const ok = await camera.startCamera();
      if (!ok) {
        setError(camera.error?.message || "Camera access denied");
        setIsEnabled(false);
        return;
      }
      await initMediaPipe();
    };
    start();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      camera.stopCamera();
      if (handsRef.current) {
        handsRef.current.close?.();
        handsRef.current = null;
      }
      setIsReady(false);
    };
  }, [isEnabled, initMediaPipe, camera]);

  useEffect(() => {
    if (isReady && isEnabled && camera.isActive) {
      animFrameRef.current = requestAnimationFrame(processFrame);
    }
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isReady, isEnabled, camera.isActive, processFrame]);

  const toggleTracking = useCallback(() => {
    setIsEnabled((prev) => !prev);
    if (isEnabled) {
      setGesture({ name: "none", confidence: 0, landmarks: [] });
      setError(null);
    }
  }, [isEnabled]);

  return {
    isEnabled,
    isLoading,
    isReady,
    gesture,
    error: error || (camera.error?.message ?? null),
    toggleTracking,
    videoRef: camera.videoRef,
    canvasRef: camera.canvasRef,
    landmarkCanvasRef,
  };
}
