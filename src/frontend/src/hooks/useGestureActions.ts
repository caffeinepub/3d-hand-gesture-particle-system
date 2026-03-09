import { useEffect, useRef } from "react";
import type { GestureName } from "./useHandTracking";

interface GestureActionsConfig {
  gesture: { name: GestureName; confidence: number };
  isEnabled: boolean;
  onNavigateLeft?: () => void;
  onNavigateRight?: () => void;
  onConfirm?: () => void;
  onPause?: () => void;
  onPinch?: (direction: "increase" | "decrease") => void;
}

export function useGestureActions({
  gesture,
  isEnabled,
  onNavigateLeft,
  onNavigateRight,
  onConfirm,
  onPause,
  onPinch,
}: GestureActionsConfig) {
  const lastGestureRef = useRef<GestureName>("none");
  const cooldownRef = useRef(false);
  const pinchActiveRef = useRef(false);

  useEffect(() => {
    if (!isEnabled || gesture.confidence < 0.6) return;
    if (cooldownRef.current) return;

    const name: string = gesture.name as string;

    if (name === lastGestureRef.current && name !== "pinch") return;

    lastGestureRef.current = gesture.name;

    if (name !== "pinch") {
      pinchActiveRef.current = false;
    }

    switch (name) {
      case "swipe_left":
        onNavigateLeft?.();
        break;
      case "swipe_right":
        onNavigateRight?.();
        break;
      case "closed_fist":
        onConfirm?.();
        break;
      case "open_palm":
        onPause?.();
        break;
      case "pinch":
        if (!pinchActiveRef.current) {
          pinchActiveRef.current = true;
          onPinch?.("increase");
        }
        return;
      default:
        return;
    }

    // Apply cooldown for all non-pinch, non-none actions
    cooldownRef.current = true;
    setTimeout(() => {
      cooldownRef.current = false;
    }, 800);
  }, [
    gesture,
    isEnabled,
    onNavigateLeft,
    onNavigateRight,
    onConfirm,
    onPause,
    onPinch,
  ]);
}
