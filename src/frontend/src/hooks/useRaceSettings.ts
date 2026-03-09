import { useCallback, useEffect, useRef, useState } from "react";

export type TrackName =
  | "Monza"
  | "Suzuka"
  | "Mugello"
  | "Sepang"
  | "Silverstone"
  | "COTA";
export type DifficultyLevel = "rookie" | "amateur" | "pro" | "legend";
export type BikeClass = "MotoGP" | "Moto2" | "Moto3" | "Superbike";
export type WeatherCondition = "sunny" | "cloudy" | "wet" | "mixed";

export interface RiderProfile {
  name: string;
  team: string;
  bikeClass: BikeClass;
  nationality: string;
}

export interface RaceConfig {
  track: TrackName;
  laps: number;
  difficulty: DifficultyLevel;
  weather: WeatherCondition;
  timeOfDay: "day" | "dusk" | "night";
  rider: RiderProfile;
}

export interface TelemetryData {
  speed: number;
  gear: number;
  rpm: number;
  lapTime: string;
  bestLap: string;
  position: number;
  totalRacers: number;
  currentLap: number;
  throttle: number;
  braking: number;
  leanAngle: number;
  tireTemp: number;
  fuelLevel: number;
}

const DEFAULT_RACE_CONFIG: RaceConfig = {
  track: "Mugello",
  laps: 5,
  difficulty: "pro",
  weather: "sunny",
  timeOfDay: "day",
  rider: {
    name: "RIDER 46",
    team: "FACTORY RACING",
    bikeClass: "MotoGP",
    nationality: "ITA",
  },
};

const SESSION_KEY = "race_settings";

function formatLapTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis = ms % 1000;
  return `${minutes}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
}

export function useRaceSettings() {
  const [raceConfig, setRaceConfig] = useState<RaceConfig>(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      if (stored) return { ...DEFAULT_RACE_CONFIG, ...JSON.parse(stored) };
    } catch {}
    return DEFAULT_RACE_CONFIG;
  });

  const [isRacing, setIsRacing] = useState(false);
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    speed: 0,
    gear: 1,
    rpm: 0,
    lapTime: "0:00.000",
    bestLap: "--:--.---",
    position: 1,
    totalRacers: 12,
    currentLap: 1,
    throttle: 0,
    braking: 0,
    leanAngle: 0,
    tireTemp: 65,
    fuelLevel: 100,
  });

  const telemetryRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeRef = useRef(0);
  const bestLapRef = useRef(Number.POSITIVE_INFINITY);
  const lapStartRef = useRef(Date.now());

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(raceConfig));
    } catch {}
  }, [raceConfig]);

  const startRace = useCallback(() => {
    setIsRacing(true);
    lapStartRef.current = Date.now();
    timeRef.current = 0;

    telemetryRef.current = setInterval(() => {
      const t = Date.now();
      const elapsed = t - lapStartRef.current;
      const lapMs = elapsed % 95000;

      const phase = (elapsed / 1000) % 30;
      const speedBase =
        phase < 10
          ? phase * 28
          : phase < 20
            ? 280 - (phase - 10) * 5
            : 230 + (phase - 20) * 10;
      const speed = Math.min(
        340,
        Math.max(0, speedBase + Math.sin(elapsed / 500) * 15),
      );
      const gear = Math.min(6, Math.max(1, Math.floor(speed / 55) + 1));
      const rpm = 4000 + (speed / 340) * 12000 + Math.sin(elapsed / 200) * 500;
      const throttle =
        speed > 200 ? 85 + Math.random() * 15 : (speed / 340) * 100;
      const braking =
        speed < 100 && phase > 8 && phase < 12 ? 60 + Math.random() * 40 : 0;
      const leanAngle = Math.sin(elapsed / 3000) * 45;
      const tireTemp = 65 + (speed / 340) * 55 + Math.random() * 5;
      const fuelLevel = Math.max(0, 100 - (elapsed / 1000) * 0.5);

      if (lapMs < 100 && elapsed > 1000) {
        if (elapsed < bestLapRef.current) bestLapRef.current = elapsed;
      }

      setTelemetry({
        speed: Math.round(speed),
        gear,
        rpm: Math.round(rpm),
        lapTime: formatLapTime(lapMs),
        bestLap:
          bestLapRef.current === Number.POSITIVE_INFINITY
            ? "--:--.---"
            : formatLapTime(bestLapRef.current % 95000),
        position: Math.max(1, Math.round(1 + Math.random() * 2)),
        totalRacers: 12,
        currentLap: Math.min(raceConfig.laps, Math.floor(elapsed / 95000) + 1),
        throttle: Math.round(throttle),
        braking: Math.round(braking),
        leanAngle: Math.round(leanAngle),
        tireTemp: Math.round(tireTemp),
        fuelLevel: Math.round(fuelLevel),
      });
    }, 100);
  }, [raceConfig.laps]);

  const stopRace = useCallback(() => {
    setIsRacing(false);
    if (telemetryRef.current) clearInterval(telemetryRef.current);
    setTelemetry((prev) => ({
      ...prev,
      speed: 0,
      gear: 1,
      rpm: 0,
      throttle: 0,
      braking: 0,
    }));
  }, []);

  useEffect(() => {
    return () => {
      if (telemetryRef.current) clearInterval(telemetryRef.current);
    };
  }, []);

  const updateRaceConfig = (updates: Partial<RaceConfig>) => {
    setRaceConfig((prev) => ({ ...prev, ...updates }));
  };

  const updateRider = (updates: Partial<RiderProfile>) => {
    setRaceConfig((prev) => ({
      ...prev,
      rider: { ...prev.rider, ...updates },
    }));
  };

  return {
    raceConfig,
    updateRaceConfig,
    updateRider,
    isRacing,
    startRace,
    stopRace,
    telemetry,
  };
}
