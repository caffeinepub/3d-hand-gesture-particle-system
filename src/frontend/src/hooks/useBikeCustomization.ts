import { useEffect, useState } from "react";

export type WheelStyle = "spoke" | "solid" | "mesh" | "carbon";
export type FairingShape = "aggressive" | "standard" | "touring" | "naked";
export type ExhaustStyle = "single" | "dual" | "underbelly" | "high-mount";

export interface BikeCustomization {
  bodyColor: string;
  accentColor: string;
  decalColor: string;
  wheelStyle: WheelStyle;
  wheelColor: string;
  fairingShape: FairingShape;
  exhaustStyle: ExhaustStyle;
  racingNumber: string;
  seatColor: string;
  frameColor: string;
  windshieldTint: string;
  engineAccentColor: string;
  sponsorBadge: boolean;
  carbonFiberAccents: boolean;
  loweredSuspension: boolean;
}

const DEFAULT_CUSTOMIZATION: BikeCustomization = {
  bodyColor: "#e63946",
  accentColor: "#f4d03f",
  decalColor: "#ffffff",
  wheelStyle: "spoke",
  wheelColor: "#2c2c2c",
  fairingShape: "aggressive",
  exhaustStyle: "dual",
  racingNumber: "46",
  seatColor: "#1a1a1a",
  frameColor: "#111111",
  windshieldTint: "#1a3a5c",
  engineAccentColor: "#c0c0c0",
  sponsorBadge: true,
  carbonFiberAccents: true,
  loweredSuspension: false,
};

const SESSION_KEY = "bike_customization";

export function useBikeCustomization() {
  const [customization, setCustomization] = useState<BikeCustomization>(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      if (stored) return { ...DEFAULT_CUSTOMIZATION, ...JSON.parse(stored) };
    } catch {}
    return DEFAULT_CUSTOMIZATION;
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(customization));
    } catch {}
  }, [customization]);

  const updateCustomization = (updates: Partial<BikeCustomization>) => {
    setCustomization((prev) => ({ ...prev, ...updates }));
  };

  const resetCustomization = () => setCustomization(DEFAULT_CUSTOMIZATION);

  const loadCustomization = (data: Partial<BikeCustomization>) => {
    setCustomization({ ...DEFAULT_CUSTOMIZATION, ...data });
  };

  return {
    customization,
    updateCustomization,
    resetCustomization,
    loadCustomization,
  };
}
