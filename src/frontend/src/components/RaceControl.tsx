import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Flag, Play, Save, Settings, Square } from "lucide-react";
import React, { useState } from "react";
import {
  type BikeClass,
  type DifficultyLevel,
  type TrackName,
  type WeatherCondition,
  useRaceSettings,
} from "../hooks/useRaceSettings";
import { RaceDashboard } from "./RaceDashboard";
import { SaveLoadPanel } from "./SaveLoadPanel";

const TRACKS: TrackName[] = [
  "Monza",
  "Suzuka",
  "Mugello",
  "Sepang",
  "Silverstone",
  "COTA",
];
const DIFFICULTIES: { value: DifficultyLevel; label: string }[] = [
  { value: "rookie", label: "ROOKIE" },
  { value: "amateur", label: "AMATEUR" },
  { value: "pro", label: "PRO" },
  { value: "legend", label: "LEGEND" },
];
const BIKE_CLASSES: BikeClass[] = ["MotoGP", "Moto2", "Moto3", "Superbike"];
const WEATHER_CONDITIONS: { value: WeatherCondition; label: string }[] = [
  { value: "sunny", label: "☀ SUNNY" },
  { value: "cloudy", label: "☁ CLOUDY" },
  { value: "wet", label: "🌧 WET" },
  { value: "mixed", label: "⛅ MIXED" },
];

export function RaceControl() {
  const {
    raceConfig,
    updateRaceConfig,
    updateRider,
    isRacing,
    startRace,
    stopRace,
    telemetry,
  } = useRaceSettings();
  const [activeTab, setActiveTab] = useState("settings");

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-racing text-lg text-primary tracking-widest">
            RACE CONTROL
          </h2>
          <p className="text-xs text-muted-foreground font-rajdhani uppercase tracking-wider">
            CONFIGURE YOUR RACE SESSION
          </p>
        </div>
        <div className="flex gap-2">
          {!isRacing ? (
            <Button
              onClick={startRace}
              className="bg-neon-green text-black font-racing text-xs tracking-wider hover:opacity-90"
              style={{ backgroundColor: "oklch(0.70 0.22 145)", color: "#000" }}
            >
              <Play className="w-3 h-3 mr-1" />
              START RACE
            </Button>
          ) : (
            <Button
              onClick={stopRace}
              variant="destructive"
              className="font-racing text-xs tracking-wider"
            >
              <Square className="w-3 h-3 mr-1" />
              STOP RACE
            </Button>
          )}
        </div>
      </div>

      {/* Track Preview */}
      <div
        className="hud-panel relative overflow-hidden"
        style={{ height: "140px" }}
      >
        <div className="absolute top-2 left-3 section-label z-10">
          TRACK PREVIEW — {raceConfig.track.toUpperCase()}
        </div>
        <img
          src="/assets/generated/track-map.dim_600x400.png"
          alt="Track Map"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-background/80" />
        <div className="absolute bottom-2 right-3 flex gap-3">
          <span className="font-mono-tech text-xs text-accent">
            {raceConfig.laps} LAPS
          </span>
          <span className="font-mono-tech text-xs text-neon-cyan">
            {raceConfig.difficulty.toUpperCase()}
          </span>
          <span className="font-mono-tech text-xs text-muted-foreground">
            {raceConfig.weather.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex-1 flex flex-col min-h-0"
      >
        <TabsList className="grid grid-cols-3 bg-muted border border-border h-9">
          <TabsTrigger
            value="settings"
            className="font-racing text-xs tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Settings className="w-3 h-3 mr-1" />
            SETTINGS
          </TabsTrigger>
          <TabsTrigger
            value="dashboard"
            className="font-racing text-xs tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <BarChart3 className="w-3 h-3 mr-1" />
            TELEMETRY
          </TabsTrigger>
          <TabsTrigger
            value="save"
            className="font-racing text-xs tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Save className="w-3 h-3 mr-1" />
            SAVE / LOAD
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="flex-1 min-h-0 mt-2">
          <div className="hud-panel h-full" style={{ minHeight: "300px" }}>
            <ScrollArea className="h-full">
              <div className="p-4 space-y-5">
                {/* Race Settings */}
                <section>
                  <div className="section-label mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary" />
                    RACE SETTINGS
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground mb-1 block">
                        Track
                      </Label>
                      <Select
                        value={raceConfig.track}
                        onValueChange={(v) =>
                          updateRaceConfig({ track: v as TrackName })
                        }
                      >
                        <SelectTrigger className="bg-muted border-border font-racing text-xs h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {TRACKS.map((t) => (
                            <SelectItem
                              key={t}
                              value={t}
                              className="font-racing text-xs"
                            >
                              {t.toUpperCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground mb-1 block">
                        Laps
                      </Label>
                      <Input
                        type="number"
                        min={1}
                        max={30}
                        value={raceConfig.laps}
                        onChange={(e) =>
                          updateRaceConfig({
                            laps: Number.parseInt(e.target.value) || 1,
                          })
                        }
                        className="bg-muted border-border font-mono-tech text-center h-9"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground mb-1 block">
                        Difficulty
                      </Label>
                      <Select
                        value={raceConfig.difficulty}
                        onValueChange={(v) =>
                          updateRaceConfig({ difficulty: v as DifficultyLevel })
                        }
                      >
                        <SelectTrigger className="bg-muted border-border font-racing text-xs h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {DIFFICULTIES.map((d) => (
                            <SelectItem
                              key={d.value}
                              value={d.value}
                              className="font-racing text-xs"
                            >
                              {d.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground mb-1 block">
                        Weather
                      </Label>
                      <Select
                        value={raceConfig.weather}
                        onValueChange={(v) =>
                          updateRaceConfig({ weather: v as WeatherCondition })
                        }
                      >
                        <SelectTrigger className="bg-muted border-border font-racing text-xs h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {WEATHER_CONDITIONS.map((w) => (
                            <SelectItem
                              key={w.value}
                              value={w.value}
                              className="font-racing text-xs"
                            >
                              {w.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground mb-1 block">
                        Time of Day
                      </Label>
                      <Select
                        value={raceConfig.timeOfDay}
                        onValueChange={(v) =>
                          updateRaceConfig({
                            timeOfDay: v as "day" | "dusk" | "night",
                          })
                        }
                      >
                        <SelectTrigger className="bg-muted border-border font-racing text-xs h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          <SelectItem
                            value="day"
                            className="font-racing text-xs"
                          >
                            DAY
                          </SelectItem>
                          <SelectItem
                            value="dusk"
                            className="font-racing text-xs"
                          >
                            DUSK
                          </SelectItem>
                          <SelectItem
                            value="night"
                            className="font-racing text-xs"
                          >
                            NIGHT
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </section>

                <div className="border-t border-border" />

                {/* Rider Profile */}
                <section>
                  <div className="section-label mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-neon-cyan" />
                    RIDER PROFILE
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground mb-1 block">
                        Rider Name
                      </Label>
                      <Input
                        value={raceConfig.rider.name}
                        onChange={(e) => updateRider({ name: e.target.value })}
                        className="bg-muted border-border font-racing text-xs h-9 tracking-wider"
                        placeholder="RIDER NAME"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground mb-1 block">
                        Team
                      </Label>
                      <Input
                        value={raceConfig.rider.team}
                        onChange={(e) => updateRider({ team: e.target.value })}
                        className="bg-muted border-border font-racing text-xs h-9 tracking-wider"
                        placeholder="TEAM NAME"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground mb-1 block">
                        Nationality
                      </Label>
                      <Input
                        value={raceConfig.rider.nationality}
                        onChange={(e) =>
                          updateRider({
                            nationality: e.target.value
                              .slice(0, 3)
                              .toUpperCase(),
                          })
                        }
                        className="bg-muted border-border font-mono-tech text-xs h-9 tracking-wider"
                        placeholder="ITA"
                        maxLength={3}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label className="text-xs font-rajdhani uppercase tracking-wider text-muted-foreground mb-1 block">
                        Bike Class
                      </Label>
                      <Select
                        value={raceConfig.rider.bikeClass}
                        onValueChange={(v) =>
                          updateRider({ bikeClass: v as BikeClass })
                        }
                      >
                        <SelectTrigger className="bg-muted border-border font-racing text-xs h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {BIKE_CLASSES.map((c) => (
                            <SelectItem
                              key={c}
                              value={c}
                              className="font-racing text-xs"
                            >
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </section>
              </div>
            </ScrollArea>
          </div>
        </TabsContent>

        <TabsContent value="dashboard" className="flex-1 min-h-0 mt-2">
          <div
            className="hud-panel h-full overflow-auto"
            style={{ minHeight: "300px" }}
          >
            <ScrollArea className="h-full">
              <div className="p-4">
                <RaceDashboard
                  telemetry={telemetry}
                  isRacing={isRacing}
                  riderName={raceConfig.rider.name}
                  trackName={raceConfig.track}
                  currentLap={telemetry.currentLap}
                  totalLaps={raceConfig.laps}
                />
              </div>
            </ScrollArea>
          </div>
        </TabsContent>

        <TabsContent value="save" className="flex-1 min-h-0 mt-2">
          <div className="hud-panel h-full p-4" style={{ minHeight: "300px" }}>
            <SaveLoadPanel
              type="race"
              currentData={raceConfig}
              onLoad={(data) => {
                updateRaceConfig(data);
              }}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
