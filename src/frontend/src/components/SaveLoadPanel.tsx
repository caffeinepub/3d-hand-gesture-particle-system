import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle, FolderOpen, Loader2, Save, Trash2 } from "lucide-react";
import React, { useState } from "react";
import type {
  FullRaceConfiguration,
  RaceParams,
  RaceSettings,
  Track,
} from "../backend";
import { useActor } from "../hooks/useActor";
import type { BikeCustomization } from "../hooks/useBikeCustomization";
import {
  useDeleteRaceSettings,
  useListSavedRaceSettings,
  useSaveRaceSettings,
} from "../hooks/useQueries";
import type { RaceConfig } from "../hooks/useRaceSettings";

interface SaveLoadPanelProps {
  type: "bike" | "race";
  currentData: BikeCustomization | RaceConfig;
  onLoad: (data: any) => void;
}

function buildFullRaceConfig(
  data: BikeCustomization | RaceConfig,
  _name: string,
): FullRaceConfiguration {
  const raceSettings: RaceSettings = {
    raceId: BigInt(Date.now()),
    userId: BigInt(1),
    trackId: BigInt(1),
    length: BigInt(5000),
    laps: BigInt("laps" in data ? (data as RaceConfig).laps : 5),
    raceType: "laps" in data ? (data as RaceConfig).difficulty : "standard",
    vehicleClass:
      "laps" in data ? (data as RaceConfig).rider.bikeClass : "MotoGP",
    weatherConditions: "laps" in data ? (data as RaceConfig).weather : "sunny",
    temperature: BigInt(25),
    windSpeed: BigInt(10),
    humidity: BigInt(60),
    surfaceFriction: BigInt(80),
    elevationChanges: [],
    obstacleTypes: [],
    tirePreferences: "slick",
    safetyRequirements: [],
    lightingConditions: "laps" in data ? (data as RaceConfig).timeOfDay : "day",
    rewardStructure: "standard",
    timeOfDay: "laps" in data ? (data as RaceConfig).timeOfDay : "day",
    trackWidth: BigInt(12),
    turnRadius: BigInt(50),
    startGridPositions: BigInt(12),
    elevationLimits: [BigInt(0), BigInt(100)],
  };

  const track: Track = {
    trackId: BigInt(1),
    name: "laps" in data ? (data as RaceConfig).track : "Mugello",
    defaultWeather: "sunny",
    standardLapCount: BigInt("laps" in data ? (data as RaceConfig).laps : 5),
    typicalWindSpeed: BigInt(10),
    averageSurfaceFriction: BigInt(80),
    defaultRaceTypes: ["sprint", "endurance"],
    surfaceMaterial: "asphalt",
    defaultTrackWidth: BigInt(12),
    elevationRange: [BigInt(0), BigInt(100)],
    standardObstacleTypes: [],
    optimalTireTypes: ["slick", "intermediate"],
    recommendedMaintainanceSchedule: "weekly",
  };

  const raceParams: RaceParams = {
    defaultWindSpeed: BigInt(10),
    defaultTemperature: BigInt(25),
    defaultHumidity: BigInt(60),
    minRaceLength: BigInt(1000),
    maxRaceLength: BigInt(100000),
    standardRaceType: "sprint",
    trackWidth: BigInt(12),
    turnRadius: BigInt(50),
    maxElevation: BigInt(200),
    minElevation: BigInt(0),
    startGridPositions: BigInt(12),
    defaultLighting: "day",
    safetyRegulations: [],
    checkpointCount: BigInt(10),
    defaultSurfaceMaterial: "asphalt",
  };

  return { raceSettings, track, raceParams };
}

export function SaveLoadPanel({
  type,
  currentData,
  onLoad,
}: SaveLoadPanelProps) {
  const [saveName, setSaveName] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [loadingName, setLoadingName] = useState<string | null>(null);

  const { data: savedList, isLoading: listLoading } =
    useListSavedRaceSettings();
  const saveMutation = useSaveRaceSettings();
  const deleteMutation = useDeleteRaceSettings();
  const { actor } = useActor();

  const handleSave = async () => {
    if (!saveName.trim()) return;
    const fullName = `${type}:${saveName.trim()}`;
    const config = buildFullRaceConfig(currentData, fullName);
    await saveMutation.mutateAsync({ name: fullName, config });
    setSavedMessage("Saved!");
    setTimeout(() => setSavedMessage(""), 2000);
  };

  const handleLoad = async (name: string) => {
    if (!actor) return;
    setLoadingName(name);
    try {
      const config = await actor.loadRaceSettings(name);
      if (config) {
        if (type === "race") {
          const raceConfig: Partial<RaceConfig> = {
            track: config.track.name as any,
            laps: Number(config.raceSettings.laps),
            difficulty: config.raceSettings.raceType as any,
            weather: config.raceSettings.weatherConditions as any,
            timeOfDay: config.raceSettings.timeOfDay as any,
            rider: {
              name: "RIDER",
              team: "FACTORY RACING",
              bikeClass: config.raceSettings.vehicleClass as any,
              nationality: "ITA",
            },
          };
          onLoad(raceConfig);
        } else {
          onLoad({});
        }
      }
    } finally {
      setLoadingName(null);
    }
  };

  const handleDelete = async (name: string) => {
    await deleteMutation.mutateAsync(name);
  };

  const filteredList = (savedList || []).filter(([name]) =>
    name.startsWith(`${type}:`),
  );

  return (
    <div className="space-y-4">
      <div className="section-label flex items-center gap-2">
        <div className="w-2 h-2 bg-primary" />
        {type === "bike"
          ? "SAVE / LOAD BIKE DESIGN"
          : "SAVE / LOAD RACE CONFIG"}
      </div>

      {/* Save */}
      <div className="flex gap-2">
        <Input
          value={saveName}
          onChange={(e) => setSaveName(e.target.value)}
          placeholder="DESIGN NAME..."
          className="bg-muted border-border font-racing text-xs h-9 tracking-wider flex-1"
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
        />
        <Button
          onClick={handleSave}
          disabled={!saveName.trim() || saveMutation.isPending}
          className="font-racing text-xs tracking-wider h-9 px-3"
        >
          {saveMutation.isPending ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : savedMessage ? (
            <CheckCircle className="w-3 h-3 text-neon-green" />
          ) : (
            <Save className="w-3 h-3" />
          )}
        </Button>
      </div>

      {savedMessage && (
        <p className="font-mono-tech text-xs text-neon-green">{savedMessage}</p>
      )}

      {/* Saved list */}
      <div>
        <div className="section-label mb-2">SAVED DESIGNS</div>
        {listLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span className="font-rajdhani text-xs">Loading...</span>
          </div>
        ) : filteredList.length === 0 ? (
          <p className="font-rajdhani text-xs text-muted-foreground italic">
            No saved designs yet.
          </p>
        ) : (
          <ScrollArea className="max-h-48">
            <div className="space-y-1">
              {filteredList.map(([name, timestamp]) => {
                const displayName = name.replace(`${type}:`, "");
                const date = new Date(Number(timestamp) / 1_000_000);
                return (
                  <div
                    key={name}
                    className="flex items-center gap-2 p-2 bg-muted hover:bg-secondary transition-colors group"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-racing text-xs text-foreground truncate">
                        {displayName}
                      </div>
                      <div className="font-mono-tech text-xs text-muted-foreground">
                        {date.toLocaleDateString()} {date.toLocaleTimeString()}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleLoad(name)}
                      disabled={loadingName === name}
                      className="h-7 px-2 font-racing text-xs text-neon-cyan hover:text-neon-cyan"
                    >
                      {loadingName === name ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <FolderOpen className="w-3 h-3" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(name)}
                      disabled={deleteMutation.isPending}
                      className="h-7 px-2 font-racing text-xs text-primary hover:text-primary"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
