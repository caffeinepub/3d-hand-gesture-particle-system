import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Track {
    defaultWeather: string;
    averageSurfaceFriction: bigint;
    name: string;
    recommendedMaintainanceSchedule: string;
    surfaceMaterial: string;
    defaultRaceTypes: Array<string>;
    trackId: bigint;
    optimalTireTypes: Array<string>;
    standardLapCount: bigint;
    defaultTrackWidth: bigint;
    standardObstacleTypes: Array<string>;
    typicalWindSpeed: bigint;
    elevationRange: [bigint, bigint];
}
export interface RaceParams {
    minElevation: bigint;
    defaultWindSpeed: bigint;
    standardRaceType: string;
    defaultSurfaceMaterial: string;
    startGridPositions: bigint;
    checkpointCount: bigint;
    maxElevation: bigint;
    safetyRegulations: Array<string>;
    defaultHumidity: bigint;
    defaultLighting: string;
    turnRadius: bigint;
    maxRaceLength: bigint;
    minRaceLength: bigint;
    trackWidth: bigint;
    defaultTemperature: bigint;
}
export interface FullRaceConfiguration {
    track: Track;
    raceSettings: RaceSettings;
    raceParams: RaceParams;
}
export interface RaceSettings {
    elevationLimits: [bigint, bigint];
    surfaceFriction: bigint;
    obstacleTypes: Array<string>;
    raceType: string;
    elevationChanges: Array<[bigint, bigint]>;
    temperature: bigint;
    userId: bigint;
    laps: bigint;
    weatherConditions: string;
    windSpeed: bigint;
    trackId: bigint;
    humidity: bigint;
    length: bigint;
    startGridPositions: bigint;
    raceId: bigint;
    vehicleClass: string;
    tirePreferences: string;
    lightingConditions: string;
    turnRadius: bigint;
    safetyRequirements: Array<string>;
    timeOfDay: string;
    rewardStructure: string;
    trackWidth: bigint;
}
export interface backendInterface {
    deleteRaceSettings(name: string): Promise<boolean>;
    listSavedRaceSettings(): Promise<Array<[string, bigint]>>;
    loadRaceSettings(name: string): Promise<FullRaceConfiguration | null>;
    saveRaceSettings(name: string, config: FullRaceConfiguration): Promise<void>;
}
